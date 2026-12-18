// Gasoil Campo — create Mercado Pago Checkout Pro preference (TEST only).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
const cors = { "Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods":"POST, OPTIONS" };
const out=(v:unknown,s=200)=>new Response(JSON.stringify(v),{status:s,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return out({error:"Método no permitido"},405);
 const token=Deno.env.get("MP_ACCESS_TOKEN")||"";
 // Hard stop: this endpoint is bound to the test Supabase project.
 if(!token.startsWith("APP_USR-"))return out({error:"Falta configurar el Access Token de prueba de Mercado Pago (APP_USR-)."},503);
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!key)return out({error:"Configuración interna incompleta."},503);
 try{
  const body=await req.json(),tipo=String(body.tipo||"");
  if(tipo!=="nuevo"&&tipo!=="renovacion")return out({error:"Tipo de contratación inválido."},400);
  const back=String(body.volver||"");
  let backUrl:URL;
  try{backUrl=new URL(back)}catch{return out({error:"Dirección de retorno inválida."},400)}
  if(backUrl.protocol!=="https:"||backUrl.hostname!=="raw.githack.com"||!backUrl.pathname.startsWith("/cristianvdc883-crypto/gasoil-control-web/preview-gasoil-campo/"))return out({error:"Dirección de retorno no autorizada."},400);

  const admin=createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
  let campoId:string|null=null;
  if(tipo==="renovacion"){
   const auth=req.headers.get("Authorization")||"";
   if(!auth.startsWith("Bearer "))return out({error:"Necesitás iniciar sesión para renovar."},401);
   const userClient=createClient(url,Deno.env.get("SUPABASE_ANON_KEY")||"",{global:{headers:{Authorization:auth}},auth:{autoRefreshToken:false,persistSession:false}});
   const {data:u,error:ue}=await userClient.auth.getUser();
   if(ue||!u.user)return out({error:"Sesión inválida."},401);
   const {data:p,error:pe}=await admin.from("profiles").select("campo_id,rol,es_dueno,baja").eq("id",u.user.id).single();
   if(pe||!p||p.rol!=="ADMIN"||p.es_dueno||p.baja||!p.campo_id)return out({error:"Esta cuenta no puede renovar desde aquí."},403);
   campoId=p.campo_id;
  }

  const {data:aj,error:ae}=await admin.from("ajustes").select("clave,valor").in("clave",["precio_usd","tipo_dolar"]);
  if(ae)throw new Error("No se pudo leer la configuración de precio.");
  const settings=Object.fromEntries((aj||[]).map((x:any)=>[x.clave,x.valor]));
  const usd=Number(settings.precio_usd||20),dolar=String(settings.tipo_dolar||"oficial");
  if(!Number.isFinite(usd)||usd<=0||!["oficial","blue","bolsa","tarjeta","mayorista"].includes(dolar))throw new Error("La configuración de precio no es válida.");
  const fx=await fetch("https://dolarapi.com/v1/dolares/"+dolar);
  if(!fx.ok)throw new Error("No se pudo obtener la cotización actual.");
  const fxData=await fx.json(),cotizacion=Number(fxData.venta);
  if(!Number.isFinite(cotizacion)||cotizacion<=0)throw new Error("La cotización recibida no es válida.");
  const monto=Math.round((usd*cotizacion)/100)*100;
  if(!Number.isFinite(monto)||monto<100)throw new Error("El importe calculado no es válido.");

  const {data:pedido,error:ie}=await admin.from("pedidos_pago").insert({
   tipo,campo_id:campoId,max_devices:3,dias:30,monto,usd,cotizacion,estado:"pendiente"
  }).select("id").single();
  if(ie||!pedido?.id)throw new Error("No se pudo crear el pedido de pago.");

  const notificationUrl=url+"/functions/v1/mercadopago-webhook";
  const ret=new URL(backUrl.toString());ret.searchParams.set("pedido",pedido.id);
  const preference={
   items:[{title:"Suscripción Gasoil Campo — 30 días",quantity:1,currency_id:"ARS",unit_price:monto}],
   external_reference:pedido.id,
   notification_url:notificationUrl,
   back_urls:{success:ret.toString(),pending:ret.toString(),failure:ret.toString()},
   auto_return:"approved",
   statement_descriptor:"GASOIL CAMPO",
  };
  const mp=await fetch("https://api.mercadopago.com/checkout/preferences",{
   method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(preference)
  });
  const mpData=await mp.json();
  if(!mp.ok||!mpData.id){
   console.error("Preference creation failed",mp.status,mpData);
   await admin.from("pedidos_pago").update({estado:"error"}).eq("id",pedido.id);
   return out({error:"Mercado Pago no pudo preparar el checkout de prueba."},502);
  }
  const {error:oe}=await admin.from("pedidos_pago").update({mp_order_id:String(mpData.id)}).eq("id",pedido.id);
  if(oe){
   console.error("Could not save Mercado Pago preference id",oe.message);
   return out({error:"No se pudo registrar el checkout de prueba."},500);
  }
  // Never fall back to init_point: that could direct a test user to a live checkout.
  const checkout=mpData.sandbox_init_point;
  if(!checkout)return out({error:"Mercado Pago no devolvió el enlace de checkout de prueba. No se habilitará un enlace productivo."},502);
  return out({checkout_url:checkout,pedido:pedido.id,modo:"prueba",monto,moneda:"ARS"});
 }catch(e){console.error("smart-processor",e);return out({error:String((e as Error)?.message||"No se pudo preparar el pago.")},500)}
});
