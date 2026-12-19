-- Harden every SECURITY DEFINER function in public against search_path hijacking.
-- pg_temp is explicitly last so temporary objects cannot shadow application objects.
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as signature
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef
  loop
    execute format(
      'alter function %s set search_path = pg_catalog, public, pg_temp',
      f.signature
    );
  end loop;
end
$$;
