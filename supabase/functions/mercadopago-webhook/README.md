# Mercado Pago webhook — entorno de pruebas

Function: `mercadopago-webhook`
Project: `gasoil-campo-pruebas` (`acicnivniuuroedhrrfb`)
Endpoint: `https://acicnivniuuroedhrrfb.supabase.co/functions/v1/mercadopago-webhook`

## Estado
- El receptor está implementado para pagos de prueba de Checkout Pro (topic `payment`).
- Exige firma HMAC `x-signature` + `x-request-id`.
- Consulta el pago directamente a Mercado Pago; no confía en el body del webhook.
- Solo acepta pagos aprobados en ARS con `live_mode=false`.
- Usa `external_reference` como UUID del pedido y llama `confirmar_pedido`.
- No habilita cobros desde la aplicación ni acepta pagos reales.
- Si faltan secretos, responde 503 y no procesa nada.

## Secretos pendientes (NO pegarlos en GitHub ni en el chat)
Configurar en Supabase Edge Function secrets, únicamente cuando se disponga de credenciales de prueba:
- `MP_ACCESS_TOKEN`: Access Token de prueba de la aplicación de Mercado Pago.
- `MP_WEBHOOK_SECRET`: Firma secreta de Webhooks del entorno de prueba.

No configurar credenciales productivas en este proyecto. No activar cobros reales aquí.

## Prueba segura
- GET al endpoint: informa salud/configuración sin revelar secretos.
- POST sin firma válida: debe rechazar con 401 una vez cargado el secreto.
- Un pago solo se aplica tras verificarlo consultando la API de Mercado Pago.
- La función de creación de preferencias todavía debe enviar `external_reference=<pedido UUID>` y `notification_url=<endpoint>`.
