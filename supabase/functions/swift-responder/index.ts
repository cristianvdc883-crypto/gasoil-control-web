// Gasoil Campo — safe payment status fallback for return screen (TEST only).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const out=(v:unknown,s=200)=>new Response(JSON.stringify(v),{status:s,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return out({error:"Método no permitido"},405);
 const token=Deno.env.get("MP_ACCESS_TOKEN")||"";
 if(!token.startsWith("APP_USR-"))return out({error:"Verificación de pagos de prueba no configurada (APP_USR-)."},503);
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!key)return out({error:"Configuración interna incompleta."},503);
 try{
  const b=await req.json(),id=String(b.pedido||"");
  if(!UUID.test(id))return out({error:"Pedido inválido."},400);
  const admin=createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
  const {data:p,error:pe}=await admin.from("pedidos_pago").select("id,estado,monto").eq("id",id).maybeSingle();
  if(pe)return out({error:"No se pudo consultar el pedido."},500);
  if(!p)return out({error:"Pedido no encontrado."},404);
  if(p.estado==="aprobado")return out({ok:true,estado:"aprobado"});
  const search=await fetch("https://api.mercadopago.com/v1/payments/search?external_reference="+encodeURIComponent(id)+"&sort=date_created&criteria=desc",{headers:{Authorization:"Bearer "+token,Accept:"application/json"}});
  if(!search.ok)return out({ok:true,estado:"pendiente"});
  const result=await search.json(),payments=Array.isArray(result.results)?result.results:[];
  const payment=payments.find((x:any)=>String(x.external_reference||"")===id&&x.live_mode===false&&x.currency_id==="ARS"&&x.status==="approved"&&Number(x.transaction_amount)===Number(p.monto));
  if(!payment)return out({ok:true,estado:"pendiente"});
  const {error:ce}=await admin.rpc("confirmar_pedido",{p_pedido:id,p_mp_payment:String(payment.id),p_monto:Number(payment.transaction_amount)});
  if(ce){console.error("swift-responder confirmation rejected",ce.message);return out({ok:true,estado:"pendiente"});}
  return out({ok:true,estado:"aprobado"});
 }catch(e){console.error("swift-responder",e);return out({error:"No se pudo verificar el pago."},500)}
});
