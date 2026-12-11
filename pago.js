(function(){
const FN='smart-processor';
const volverURL=()=>location.origin+location.pathname;

async function pagar(tipo,btn){
  alert('Los pagos con Mercado Pago están deshabilitados en esta versión de pruebas. No se realizará ningún cobro.');
  return;
  if(!navigator.onLine)return alert('Necesitás conexión a internet para pagar.');
  const txt=btn.textContent;btn.disabled=true;btn.textContent='Preparando el pago…';
  try{
    const {data,error}=await sb.functions.invoke(FN,{body:{tipo,volver:volverURL()}});
    if(error){
      let m='No se pudo crear el pago. Probá de nuevo en un momento.';
      try{const j=await error.context.json();if(j&&j.error)m=j.error}catch(e){}
      throw new Error(m);
    }
    if(!data||!data.checkout_url)throw new Error('No se pudo crear el pago.');
    location.href=data.checkout_url;
  }catch(e){
    alert(e.message||'No se pudo crear el pago.');
    btn.disabled=false;btn.textContent=txt;
  }
}

function tarjeta(id,titulo,texto,boton,tipo){
  const d=document.createElement('div');d.className='card';d.id=id;
  d.innerHTML='<h3 style="margin-top:0">'+titulo+'</h3><div class="st">'+texto+'</div><button class="big" style="margin-top:12px;padding:16px;font-size:18px">'+boton+'</button>';
  d.querySelector('button').onclick=e=>pagar(tipo,e.currentTarget);
  return d;
}

const auth=document.getElementById('v-auth');
if(auth)auth.appendChild(tarjeta('aContratar','¿Todavía no tenés cuenta?','Contratá la app pagando con Mercado Pago. Cuando se acredita el pago, te aparece tu código de activación al instante.','Contratar y pagar','nuevo'));
const pc=document.getElementById('cPagar');
if(pc&&pc.parentNode)pc.parentNode.insertBefore(tarjeta('cPagarMP','Pagar con Mercado Pago','Renová tu suscripción ahora: se acredita al instante, sin esperar a nadie.','Pagar y renovar','renovacion'),pc);

function retorno(id){
  const ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;z-index:99;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto';
  ov.innerHTML='<div class="card" id="rtBox" style="width:100%;max-width:420px;margin:0;text-align:center"></div>';
  document.body.appendChild(ov);
  const box=ov.querySelector('#rtBox');
  const cerrar=()=>{history.replaceState(null,'',location.pathname);ov.remove()};
  const mostrar=h=>{box.innerHTML=h};
  let n=0;
  const paso=async()=>{
    if(typeof sb==='undefined'){setTimeout(paso,500);return}
    if(n%2===0){try{await sb.functions.invoke('swift-responder',{body:{pedido:id}})}catch(e){}}
    let r=null,fallo=false;
    try{const x=await sb.rpc('estado_pedido',{p_id:id});if(x.error)fallo=true;else r=x.data&&x.data[0]}catch(e){fallo=true}
    if(r&&r.estado==='aprobado'){
      if(r.tipo==='nuevo'){
        const codigo=String(r.codigo||'');
        mostrar('<h3 style="margin:0;color:var(--g);font-size:20px">¡Pago acreditado!</h3><div class="st">Tu código de activación es:</div><div id="rtCod" style="font-size:28px;font-weight:700;letter-spacing:2px;margin:14px 0"></div><button class="sec" id="rtCop">Copiar código</button><button class="big" id="rtSig" style="margin-top:12px;padding:16px;font-size:18px">Crear mi cuenta</button><div class="st">Guardalo: lo necesitás para crear tu cuenta. Si cerrás esta pantalla, podés volver a abrir este mismo link y lo vas a ver de nuevo.</div>');
        box.querySelector('#rtCod').textContent=codigo;
        box.querySelector('#rtCop').onclick=async()=>{try{await navigator.clipboard.writeText(codigo);alert('Código copiado')}catch(e){prompt('Copiá el código:',codigo)}};
        box.querySelector('#rtSig').onclick=()=>{cerrar();const a=document.getElementById('aAct');if(a){a.value=codigo;a.scrollIntoView({block:'center'})}};
      }else{
        mostrar('<h3 style="margin:0;color:var(--g);font-size:20px">¡Pago acreditado!</h3><div class="st" style="font-size:15px;margin:10px 0 14px">Tu suscripción ya se renovó.</div><button class="big" id="rtSig" style="padding:16px;font-size:18px">Continuar</button>');
        box.querySelector('#rtSig').onclick=()=>{history.replaceState(null,'',location.pathname);location.reload()};
      }
      return;
    }
    if(!r&&!fallo){
      mostrar('<h3 style="margin:0">No encontramos este pago</h3><div class="st" style="margin:10px 0 14px">El link puede estar incompleto.</div><button class="sec" id="rtSig">Volver a la app</button>');
      box.querySelector('#rtSig').onclick=cerrar;return;
    }
    n++;
    if(n>100){
      mostrar('<h3 style="margin:0">Todavía no recibimos la confirmación</h3><div class="st" style="margin:10px 0 14px">Si ya pagaste, puede demorar unos minutos. Guardá este link y volvé a abrirlo más tarde: tu código va a estar acá.</div><button class="sec" id="rtSig">Volver a la app</button>');
      box.querySelector('#rtSig').onclick=cerrar;return;
    }
    mostrar('<h3 style="margin:0">Esperando la confirmación…</h3><div class="st" style="margin:10px 0 0">Estamos verificando tu pago con Mercado Pago. No cierres esta pantalla.</div><button class="sec" id="rtSig" style="margin-top:16px">Salir y volver más tarde</button>');
    box.querySelector('#rtSig').onclick=cerrar;
    setTimeout(paso,3000);
  };
  paso();
}

const pid=new URLSearchParams(location.search).get('pedido');
if(pid&&/^[0-9a-f-]{36}$/i.test(pid))retorno(pid);
})();
  
