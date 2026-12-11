let CL=[],CD=[],PG=[],pagoId='',fechaId='',menuId='',AJ={precio:16,tipo:'oficial'},COT=null;
try{const q=JSON.parse(localStorage.getItem('cot')||'null');COT=q&&typeof q==='object'&&!Array.isArray(q)&&Number.isFinite(+q.v)&&+q.v>0?q:null}catch(e){COT=null}
const peso=n=>'$ '+Math.round(n).toLocaleString('es-AR');
const dd=s=>new Date(s).toLocaleDateString('es-AR');
const iso=d=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)};
const baseDe=c=>{const h=iso(new Date());return c&&c.vence&&c.vence>h?c.vence:h};
const sumDias=(b,d)=>{const x=new Date(b+'T00:00:00');x.setDate(x.getDate()+d);return iso(x)};
const difDias=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5);
function formFecha(c){
return `<div style="margin-top:8px"><label for="fV" style="margin-top:0">Vence el</label><input id="fV" type="date" value="${esc(c.vence||'')}"><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="chip" data-a="fechaOk" data-c="${esc(c.campo_id)}">Guardar fecha</button><button class="chip" data-a="fechaSin" data-c="${esc(c.campo_id)}">Sin vencimiento</button><button class="chip" data-a="fechaNo">Cancelar</button></div></div>`;
}
const montoDe=d=>COT?Math.round(AJ.precio*COT.v*d/30/100)*100:0;
const hint=d=>COT?`USD ${(AJ.precio*d/30).toFixed(2)} × $ ${COT.v.toLocaleString('es-AR')}`:'Sin cotización: escribí el monto a mano.';
async function traerCot(){
if(!['oficial','blue','bolsa','tarjeta','mayorista'].includes(AJ.tipo))AJ.tipo='oficial';
try{const r=await fetch('https://dolarapi.com/v1/dolares/'+AJ.tipo),j=await r.json();
if(!(j.venta>0))return false;
COT={v:j.venta,f:new Date().toISOString()};localStorage.setItem('cot',JSON.stringify(COT));return true}catch(e){return false}
}
function resumenPrecio(){
$('aResumen').textContent=COT?`USD ${AJ.precio} × $ ${COT.v.toLocaleString('es-AR')} = ${peso(montoDe(30))} por mes (dólar ${AJ.tipo}, ${dd(COT.f)})`:'Traé la cotización de hoy o escribila a mano.';
}
async function pintarPlat(){
if(!perfil||!perfil.dueno||!navigator.onLine)return;
const [a,b,p,j]=await Promise.all([sb.rpc('dueno_clientes'),sb.rpc('dueno_codigos'),sb.rpc('dueno_pagos',{p_limit:200}),sb.rpc('dueno_ajustes')]);
const er=a.error||b.error||p.error||j.error;
if(er)return alert('No se pudo cargar: '+er.message);
if(!Array.isArray(a.data)||!Array.isArray(b.data)||!Array.isArray(p.data)||!Array.isArray(j.data))return alert('El servidor devolvió datos incompletos. Volvé a intentar en unos minutos.');
CL=a.data;CD=b.data;PG=p.data;
j.data.forEach(x=>{if(x&&x.clave==='precio_usd'){const v=parseFloat(x.valor);if(v>0)AJ.precio=v}if(x&&x.clave==='tipo_dolar'&&['oficial','blue','bolsa','tarjeta','mayorista'].includes(x.valor))AJ.tipo=x.valor});
$('aPrecio').value=AJ.precio;$('aTipo').value=AJ.tipo;
await traerCot();$('aCot').value=COT?COT.v:'';
renderPlat();
}
function formPago(id){
return `<div style="margin-top:8px"><label for="gM" style="margin-top:0">Monto cobrado ($)</label><input id="gM" type="number" inputmode="decimal"><div class="st" id="gH"></div><div class="two"><div><label for="gD">Medio</label><select id="gD"><option>Transferencia</option><option>MercadoPago</option><option>Efectivo</option><option>Otro</option></select></div><div><label for="gN">Días que paga</label><input id="gN" type="number" inputmode="numeric" value="30"></div></div><label for="gV">Vence el</label><input id="gV" type="date"><label for="gT">Nota (opcional)</label><input id="gT"><div style="display:flex;gap:8px;margin-top:10px"><button class="chip" data-a="pagoOk" data-c="${esc(id)}">Guardar pago</button><button class="chip" data-a="pagoNo">Cancelar</button></div></div>`;
}
function filaCli(c,i,falta){
const sus=!c.activo,ven=!sus&&c.vence&&falta(c)<0;
const est=sus?'sus':ven?'bad':'ok';
const fe=c.vence?(ven?'Vencido ':'Vence ')+dd(c.vence+'T00:00:00'):'Sin vencimiento';
const linea=(sus?'Suspendido · ':'')+fe+' · '+c.usuarios+'/'+c.max_devices+' usuarios'+(COT?' · '+peso(montoDe(30)):'');
const menu=menuId===c.campo_id?`<div class="menu"><button data-a="usuarios" data-c="${esc(c.campo_id)}">Usuarios</button><button data-a="fecha" data-c="${esc(c.campo_id)}">Cambiar vencimiento</button><button data-a="${sus?'reactivar':'suspender'}" data-c="${esc(c.campo_id)}">${sus?'Reactivar':'Suspender'}</button><button class="del" data-a="borrar" data-c="${esc(c.campo_id)}" data-n="${esc(c.nombre)}">Borrar cuenta</button></div>`:'';
return `<div style="${i?'border-top:1px solid var(--bd)':''}"><div class="cli"><span class="dot ${est}"></span><div class="i"><b>${esc(c.nombre)}</b><small>${esc(c.patron||'')}</small><small class="${ven?'bad':''}">${esc(linea)}</small></div><button class="pay" data-a="pago" data-c="${esc(c.campo_id)}" aria-label="Registrar pago para ${esc(c.nombre)}">+ Pago</button><button class="ic" data-a="menu" data-c="${esc(c.campo_id)}" aria-label="Más opciones para ${esc(c.nombre)}" aria-haspopup="true" aria-expanded="${menuId===c.campo_id?'true':'false'}">⋮</button></div>${menu}${pagoId===c.campo_id?formPago(c.campo_id):''}${fechaId===c.campo_id?formFecha(c):''}</div>`;
}
function renderPlat(){
resumenPrecio();
const hoyStats=new Date();hoyStats.setHours(0,0,0,0);
const activosStats=CL.filter(c=>!!c.activo).length;
const venceStats=CL.filter(c=>{if(!c.vence)return false;const d=Math.round((new Date(c.vence+'T00:00:00')-hoyStats)/864e5);return d>=0&&d<=7}).length;
const stats=[
 ['Clientes registrados',String(CL.length),'Cuentas de campo'],
 ['Clientes activos',String(activosStats),'Con acceso habilitado'],
 ['Códigos disponibles',String(CD.length),'Activaciones sin usar'],
 ['Próximos vencimientos',String(venceStats),'Dentro de los próximos 7 días'],
 ['Precio mensual estimado',COT?peso(montoDe(30)):'Pendiente','Según USD '+AJ.precio+' y cotización']
];
const ps=$('platformStats');if(ps){ps.style.display='grid';ps.innerHTML=stats.map(s=>'<div class="platform-stat"><span class="platform-stat-label">'+s[0]+'</span><strong class="platform-stat-value">'+s[1]+'</strong><span class="platform-stat-note">'+s[2]+'</span></div>').join('')}
$('pCodigos').innerHTML=CD.map(c=>`<div class="row"><div><b style="font-size:18px">${esc(c.codigo)}</b><br><small>${esc(c.max_devices)} usuarios · ${c.dias?esc(c.dias)+' días':'sin vencimiento'}</small></div><button class="chip" data-k="${esc(c.codigo)}">Copiar</button></div>`).join('')||'<div class="st">No hay códigos sin usar.</div>';
const hoy=new Date();hoy.setHours(0,0,0,0);
const falta=c=>Math.round((new Date(c.vence+'T00:00:00')-hoy)/864e5);
const pv=CL.filter(c=>c.vence&&falta(c)<=7).sort((x,y)=>x.vence.localeCompare(y.vence));
$('pVence').innerHTML=pv.map(c=>{const f=falta(c);return `<div class="row"><div><b>${esc(c.nombre)}</b><br><small>${esc(c.patron||'')}</small></div><b style="${f<0?'color:#c62828':''}">${f<0?'vencido hace '+(-f)+' d':f===0?'vence hoy':'en '+f+' d'}</b></div>`}).join('')||'<div class="st">Nadie vence en los próximos 7 días.</div>';
$('pClientes').innerHTML=CL.map((c,i)=>filaCli(c,i,falta)).join('')||'<div class="st">Todavía no hay clientes.</div>';
const n=new Date();
const tm=PG.filter(x=>{const d=new Date(x.creado);return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()}).reduce((s,x)=>s+ +x.monto,0);
$('pTotal').textContent='Cobrado este mes: '+peso(tm);
if(pagoId&&$('gN')){const base=baseDe(CL.find(x=>x.campo_id===pagoId));
const act=d=>{$('gM').value=montoDe(d);$('gH').textContent=hint(d)};
const d0=parseInt($('gN').value)||30;$('gV').value=sumDias(base,d0);act(d0);
$('gN').oninput=()=>{const d=parseInt($('gN').value)||0;if(d>0)$('gV').value=sumDias(base,d);act(d)};
$('gV').oninput=()=>{const d=difDias(base,$('gV').value);if(d>0){$('gN').value=d;act(d)}}}
$('pPagos').innerHTML=PG.slice(0,50).map(x=>`<div class="row"><div style="flex:1"><b>${peso(+x.monto)}</b> · ${esc(x.campo)}<br><small>${esc(x.medio)} · +${esc(x.dias)} días${x.usd?' · USD '+(+x.usd).toFixed(2)+' a $ '+(+x.cotizacion).toLocaleString('es-AR'):''} · ${dd(x.creado)}${x.nota?' · '+esc(x.nota):''}</small></div><button class="x" data-x="${esc(x.id)}" aria-label="Anular pago de ${esc(x.campo)} por ${peso(+x.monto)}">🗑</button></div>`).join('')||'<div class="st">Todavía no hay pagos.</div>';
}
$('pCrear').onclick=async()=>{
if(sinRed())return;
const {data,error}=await sb.rpc('dueno_crear_codigo',{p_max:parseInt($('pMax').value),p_dias:parseInt($('pDias').value)||0});
if(error)return alert('No se pudo: '+error.message);
try{await navigator.clipboard.writeText(data)}catch(e){}
alert('Código creado: '+data);pintarPlat();
};
$('pCodigos').onclick=async e=>{
const k=e.target.dataset.k;if(!k)return;
try{await navigator.clipboard.writeText(k);alert('Copiado: '+k)}catch(x){prompt('Copiá el código:',k)}
};
$('pClientes').onclick=async e=>{
const b=e.target.closest('[data-a]');if(!b)return;
const a=b.dataset.a,c=b.dataset.c;
if(a==='menu'){menuId=menuId===c?'':c;return renderPlat()}
if(a==='pago'){menuId='';if(navigator.onLine){await traerCot();$('aCot').value=COT?COT.v:''}pagoId=c;fechaId='';return renderPlat()}
if(a==='pagoNo'){pagoId='';return renderPlat()}
if(a==='fecha'){menuId='';fechaId=c;pagoId='';return renderPlat()}
if(a==='fechaNo'){fechaId='';return renderPlat()}
if(sinRed())return;
if(a==='borrar'){
const t=prompt('Vas a borrar la cuenta "'+b.dataset.n+'" con todos sus datos (cargas, equipos, usuarios y pagos). No se puede deshacer.\n\nPara confirmar, escribí BORRAR:');
if(!t||t.trim().toUpperCase()!=='BORRAR')return;
const {error}=await sb.rpc('dueno_borrar_cliente',{p_id:c});
if(error)return alert('No se pudo borrar: '+error.message);
menuId='';return pintarPlat();
}
if(a==='pagoOk'){
const m=parseFloat($('gM').value),d=parseInt($('gN').value);
const v=$('gV').value;if(!(m>=0)||!(d>0)||!v)return alert('Poné el monto, los días y la fecha.');
const {error}=await sb.rpc('dueno_registrar_pago',{p_campo:c,p_monto:m,p_medio:$('gD').value,p_dias:d,p_nota:$('gT').value,p_usd:COT?AJ.precio*d/30:null,p_cot:COT?COT.v:null,p_vence:v});
if(error)return alert('No se pudo: '+error.message);
pagoId='';return pintarPlat();
}
if(a==='fechaOk'||a==='fechaSin'){
const f=a==='fechaSin'?null:$('fV').value;
if(a==='fechaOk'&&!f)return alert('Elegí una fecha.');
const {error}=await sb.rpc('dueno_cliente',{p_id:c,p_accion:'fecha',p_fecha:f});
if(error)return alert('No se pudo: '+error.message);
fechaId='';return pintarPlat();
}
let v=null;
if(a==='dias'){v=parseInt(prompt('¿Cuántos días sumar a la suscripción?','30'));if(!(v>0))return}
if(a==='usuarios'){v=parseInt(prompt('Cantidad máxima de usuarios:','3'));if(!(v>0))return}
if(a==='suspender'&&!confirm('¿Suspender este cliente? Nadie de su campo podrá usar la app.'))return;
const {error}=await sb.rpc('dueno_cliente',{p_id:c,p_accion:a,p_valor:v});
if(error)return alert('No se pudo: '+error.message);
menuId='';pintarPlat();
};
$('pPagos').onclick=async e=>{
const x=e.target.dataset.x;
if(!x||sinRed()||!confirm('¿Anular este pago? Se le restan los días al vencimiento del cliente.'))return;
const {error}=await sb.rpc('dueno_anular_pago',{p_id:x});
if(error)return alert('No se pudo: '+error.message);
pintarPlat();
};
$('aPrecio').oninput=()=>{AJ.precio=parseFloat($('aPrecio').value)||0;resumenPrecio()};
$('aCot').oninput=()=>{const v=parseFloat($('aCot').value);if(v>0){COT={v,f:new Date().toISOString()};localStorage.setItem('cot',JSON.stringify(COT))}resumenPrecio()};
$('aTraer').onclick=async()=>{
AJ.tipo=$('aTipo').value;
if(!await traerCot())alert('No se pudo traer la cotización. Escribila a mano.');
$('aCot').value=COT?COT.v:'';renderPlat();
};
$('aGuardar').onclick=async()=>{
if(sinRed())return;
const p=parseFloat($('aPrecio').value);if(!(p>0))return alert('Poné el precio en dólares.');
AJ.precio=p;AJ.tipo=$('aTipo').value;
const r1=await sb.rpc('dueno_set_ajuste',{p_clave:'precio_usd',p_valor:String(p)});
const r2=await sb.rpc('dueno_set_ajuste',{p_clave:'tipo_dolar',p_valor:AJ.tipo});
if(r1.error||r2.error)return alert('No se pudo: '+(r1.error||r2.error).message);
await traerCot();$('aCot').value=COT?COT.v:'';renderPlat();alert('Guardado.');
};  
// ---- Crear cuenta de cliente (patrón + maquinistas) ----
let nuevoAbierto=false;
const cajaN=document.createElement('div');
cajaN.style.cssText='margin:0 0 12px';
$('pClientes').parentNode.insertBefore(cajaN,$('pClientes'));
const bloqueMaq=i=>`<label for="maqNombre${i}">Maquinista ${i} · nombre</label><input id="maqNombre${i}" class="nm" autocomplete="name" placeholder="Nombre"><label for="maqEmail${i}">Email</label><input id="maqEmail${i}" class="ne" type="email" autocomplete="email" placeholder="Email"><label for="maqClave${i}">Clave</label><input id="maqClave${i}" class="nc" type="password" minlength="6" autocomplete="new-password" placeholder="Mínimo 6 caracteres">`;
function pintarNuevo(){
cajaN.innerHTML=nuevoAbierto
?`<label for="nCampo" style="margin-top:0">Nombre del campo</label><input id="nCampo"><label for="nPat">Patrón</label><input id="nPat" placeholder="Nombre"><label for="nPE">Email del patrón</label><input id="nPE" type="email" autocomplete="email" placeholder="Email"><label for="nPC">Clave del patrón</label><input id="nPC" type="password" minlength="6" autocomplete="new-password" placeholder="Mínimo 6 caracteres"><div id="nMaqs">${bloqueMaq(1)}</div><div class="two"><div><label for="nMax">Usuarios máx.</label><input id="nMax" type="number" inputmode="numeric" value="3"></div><div><label for="nDias">Días de acceso</label><input id="nDias" type="number" inputmode="numeric" value="30"></div></div><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="chip" id="nMas">+ Maquinista</button><button class="chip" id="nOk">Crear cuenta</button><button class="chip" id="nNo">Cancelar</button></div>`
:'<button class="chip" id="nAbrir">+ Crear cuenta de cliente</button>';
}
pintarNuevo();
cajaN.onclick=async e=>{
const id=e.target.id;
if(id==='nAbrir'){nuevoAbierto=true;return pintarNuevo()}
if(id==='nNo'){nuevoAbierto=false;return pintarNuevo()}
if(id==='nMas'){$('nMaqs').insertAdjacentHTML('beforeend',bloqueMaq(document.querySelectorAll('.nm').length+1));return}
if(id!=='nOk'||sinRed())return;
const maq=[...document.querySelectorAll('.nm')].map((n,i)=>({nombre:n.value.trim(),email:document.querySelectorAll('.ne')[i].value.trim(),clave:document.querySelectorAll('.nc')[i].value})).filter(m=>m.nombre||m.email||m.clave);
const body={campo:$('nCampo').value.trim(),patron:{nombre:$('nPat').value.trim(),email:$('nPE').value.trim(),clave:$('nPC').value},maquinistas:maq,max:parseInt($('nMax').value)||3,dias:parseInt($('nDias').value)||0};
const malo=[body.patron,...maq].some(u=>!u.nombre||!u.email||u.clave.length<6);
if(!body.campo||malo)return alert('Completá campo y, de cada usuario, nombre, email y clave de 6 o más caracteres.');
e.target.disabled=true;
const {data,error}=await sb.functions.invoke('crear-cuenta',{body});
e.target.disabled=false;
if(error||(data&&data.error))return alert('No se pudo: '+(error?error.message:data.error));
alert('Cuenta creada: '+body.campo+' ('+(1+maq.length)+' usuarios).');
nuevoAbierto=false;pintarNuevo();pintarPlat();
};
