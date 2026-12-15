# Mercado Pago — Checkout y verificación (TEST)

Estas funciones pertenecen únicamente al proyecto Supabase de pruebas.

- `smart-processor`: calcula el precio desde `ajustes.precio_usd` y `ajustes.tipo_dolar`, obtiene cotización de DolarApi, crea el pedido y la preferencia de Checkout Pro.
- `swift-responder`: respaldo de consulta al volver del checkout; busca pagos por `external_reference` y solo aplica un pago aprobado, ARS, `live_mode=false`, e importe exacto.
- `mercadopago-webhook`: receptor de notificaciones firmado y verificador del pago contra la API oficial.

Requisitos:
- `MP_ACCESS_TOKEN` debe ser un token TEST- de Mercado Pago.
- `MP_WEBHOOK_SECRET` debe ser la firma secreta del webhook de prueba.
- La aplicación sigue con el botón de pago deshabilitado en `pago.js`.
- No cargar credenciales productivas ni habilitar cobros reales en este proyecto.
