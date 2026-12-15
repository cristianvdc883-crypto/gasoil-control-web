-- Prevent one Mercado Pago payment from being applied to multiple orders.
create unique index if not exists pedidos_pago_mp_payment_id_unique
on public.pedidos_pago (mp_payment_id)
where mp_payment_id is not null;
