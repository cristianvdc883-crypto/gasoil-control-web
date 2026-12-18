// Gasoil Campo — Mercado Pago payment webhook (TEST project only).
// No payment is trusted from the browser or from the webhook body.
// Every notification is signature-checked and the payment is re-fetched from Mercado Pago.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

function hex(bytes: ArrayBuffer): string {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function validSignature(req: Request, dataId: string, secret: string): Promise<boolean> {
  const signature = req.headers.get("x-signature") || "";
  const requestId = req.headers.get("x-request-id") || "";
  const parts = Object.fromEntries(signature.split(",").map((p) => {
    const i = p.indexOf("=");
    return i < 0 ? [p.trim(), ""] : [p.slice(0, i).trim(), p.slice(i + 1).trim()];
  }));
  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1 || !requestId || !dataId) return false;

  // Reject stale/future signatures to reduce replay risk. Mercado Pago examples
  // use millisecond timestamps; accept seconds too for compatibility.
  const rawTimestamp = Number(ts);
  if (!Number.isFinite(rawTimestamp) || rawTimestamp <= 0) return false;
  const timestampMs = rawTimestamp > 1e12 ? rawTimestamp : rawTimestamp * 1000;
  const ageMs = Date.now() - timestampMs;
  if (ageMs < -60_000 || ageMs > 5 * 60_000) return false;

  // Mercado Pago manifest format: id:<data.id>;request-id:<x-request-id>;ts:<ts>;
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${ts};`;
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const digest = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest)));
  return safeEqual(digest.toLowerCase(), v1.toLowerCase());
}

Deno.serve(async (req: Request) => {
  if (req.method === "GET") {
    return json({
      ok: true,
      service: "gasoil-campo-mercadopago-webhook",
      mode: "test-only",
      configured: Boolean(Deno.env.get("MP_ACCESS_TOKEN") && Deno.env.get("MP_WEBHOOK_SECRET")),
      payments_enabled: false,
    });
  }
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  const accessToken = Deno.env.get("MP_ACCESS_TOKEN");
  const webhookSecret = Deno.env.get("MP_WEBHOOK_SECRET");
  if (!accessToken || !accessToken.startsWith("APP_USR-") || !webhookSecret) {
    return json({ error: "Webhook todavía no configurado: faltan secretos de prueba." }, 503);
  }

  try {
    const url = new URL(req.url);
    const dataId = url.searchParams.get("data.id") || url.searchParams.get("id") || "";
    const topic = (url.searchParams.get("type") || url.searchParams.get("topic") || "").toLowerCase();

    // Ignore unrelated topics, but acknowledge delivery to avoid pointless retries.
    if (topic && topic !== "payment") return json({ received: true, ignored: true });
    if (!/^\d{1,30}$/.test(dataId)) return json({ error: "Identificador de pago inválido" }, 400);

    if (!(await validSignature(req, dataId, webhookSecret))) {
      return json({ error: "Firma de notificación inválida" }, 401);
    }

    // The webhook payload is only a hint. The authoritative payment is fetched from MP.
    const mp = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(dataId)}`, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
    });
    if (!mp.ok) {
      console.error("MP payment lookup failed", mp.status);
      return json({ received: true, verified: false, reason: "No se pudo verificar el pago en Mercado Pago" }, 202);
    }
    const payment = await mp.json();

    // This endpoint belongs to the TEST Supabase project. Never accept live payments here.
    if (payment.live_mode !== false) {
      return json({ received: true, verified: false, reason: "Este receptor solo admite pagos de prueba" }, 200);
    }
    if (payment.status !== "approved") return json({ received: true, verified: true, processed: false });
    if (payment.currency_id !== "ARS") {
      console.error("Unexpected payment currency", payment.currency_id);
      return json({ received: true, verified: false, reason: "Moneda no admitida" }, 200);
    }

    const orderId = String(payment.external_reference || "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(orderId)) {
      console.error("Payment has no valid order external_reference");
      return json({ received: true, verified: false, reason: "Pedido asociado inválido" }, 200);
    }
    const amount = Number(payment.transaction_amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return json({ received: true, verified: false, reason: "Importe inválido" }, 200);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return json({ error: "Configuración interna incompleta" }, 503);

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await admin.rpc("confirmar_pedido", {
      p_pedido: orderId,
      p_mp_payment: String(payment.id),
      p_monto: amount,
    });
    if (error) {
      console.error("Order confirmation rejected", error.message);
      return json({ received: true, verified: true, processed: false, reason: "El pedido no pudo confirmarse" }, 200);
    }

    return json({ received: true, verified: true, processed: true, order: orderId });
  } catch (error) {
    console.error("Webhook processing error", error);
    return json({ error: "Error interno al procesar la notificación" }, 500);
  }
});
