-- Delay consuming activation/invitation codes until the account email is confirmed.
-- Handles both auto-confirm signups (AFTER INSERT) and email-confirmation signups (AFTER UPDATE).

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_code text := upper(trim(coalesce(new.raw_user_meta_data->>'invite_code','')));
  v_act text := upper(trim(coalesce(new.raw_user_meta_data->>'activation_code','')));
  v_admin uuid;
  v_campo uuid;
  v_max int;
  v_n int;
  v_new text;
  v_dias int;
  v_vence date;
  v_activo boolean;
BEGIN
  IF new.email_confirmed_at IS NULL THEN
    RETURN new;
  END IF;

  IF v_code <> '' THEN
    SELECT p.id, p.campo_id, c.max_devices, c.activo, c.vence
      INTO v_admin, v_campo, v_max, v_activo, v_vence
    FROM profiles p
    JOIN campos c ON c.id = p.campo_id
    WHERE p.invite_code = v_code AND p.rol = 'ADMIN';

    IF v_campo IS NULL THEN
      RAISE EXCEPTION 'Código de invitación inválido';
    END IF;
    IF NOT v_activo OR (v_vence IS NOT NULL AND v_vence < current_date) THEN
      RAISE EXCEPTION 'Campo suspendido o vencido';
    END IF;

    SELECT count(*) INTO v_n
    FROM profiles
    WHERE campo_id = v_campo AND NOT baja;

    IF v_n >= v_max THEN
      RAISE EXCEPTION 'Límite de dispositivos alcanzado';
    END IF;

    INSERT INTO profiles(id,email,rol,campo_id,created_by)
    VALUES (new.id,new.email,'MAQUINISTA',v_campo,v_admin);
  ELSE
    SELECT max_devices, dias INTO v_max, v_dias
    FROM activaciones
    WHERE codigo = v_act AND usado_por IS NULL
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Código de activación inválido o ya usado';
    END IF;

    LOOP
      SELECT string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ',1+floor(random()*24)::int,1),'')
        INTO v_new
      FROM generate_series(1,6);
      EXIT WHEN NOT EXISTS (SELECT 1 FROM profiles WHERE invite_code = v_new);
    END LOOP;

    INSERT INTO profiles(id,email,rol,invite_code)
    VALUES (new.id,new.email,'ADMIN',v_new);

    INSERT INTO campos(nombre,owner_id,max_devices,vence)
    VALUES (
      coalesce(nullif(trim(new.raw_user_meta_data->>'campo_nombre'),''),'Mi campo'),
      new.id,
      v_max,
      CASE WHEN v_dias IS NULL THEN NULL ELSE current_date + v_dias END
    )
    RETURNING id INTO v_campo;

    UPDATE profiles SET campo_id = v_campo WHERE id = new.id;
    UPDATE activaciones SET usado_por = new.id, usado_en = now() WHERE codigo = v_act;
  END IF;

  RETURN new;
END;
$function$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'on_auth_user_confirmed'
      AND tgrelid = 'auth.users'::regclass
      AND NOT tgisinternal
  ) THEN
    CREATE TRIGGER on_auth_user_confirmed
    AFTER UPDATE OF email_confirmed_at ON auth.users
    FOR EACH ROW
    WHEN (OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL)
    EXECUTE FUNCTION public.handle_new_user();
  END IF;
END;
$$;
