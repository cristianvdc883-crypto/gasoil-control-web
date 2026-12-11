const $=id=>document.getElementById(id),K='gasoil_v2';
const SB_URL='https://acicnivniuuroedhrrfb.supabase.co',SB_KEY='sb_publishable_vLkePUtINMfN9eY8NpvWgw_Fn_5RCFw';
let sb=null;try{sb=supabase.createClient(SB_URL,SB_KEY)}catch(e){}
let recup=/type=recovery/.test(location.hash);
if(sb)sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){recup=true;show('nueva')}});
let regs=load(),thumb='',mes=nowLocal().slice(0,7),perfil=null,pos=null,destino='litros',chipT='litros';
let remoto={filas:[],miembros:[]};try{const r=JSON.parse(localStorage.getItem('remoto')||'null');if(r&&typeof r==='object'){if(Array.isArray(r.filas))remoto.filas=r.filas;if(Array.isArray(r.miembros))remoto.miembros=r.miembros}}catch(e){}
regs.forEach(r=>{if(!r.sid){r.sid=crypto.randomUUID();r.ok=0}});
function load(){try{const a=JSON.parse(localStorage.getItem(K)||'[]');return Array.isArray(a)?a.filter(r=>r&&typeof r==='object'&&!Array.isArray(r)):[]}catch(e){return[]}}
function persist(){try{localStorage.setItem(K,JSON.stringify(regs));return true}catch(e){alert('No se pudo guardar: sin espacio.');return false}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st=t=>$('st').textContent=t;
function nowLocal(){const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)}
// El formulario está visible desde el inicio: completar fecha y hora también en la primera apertura.
if($('fecha')&&!$('fecha').value)$('fecha').value=nowLocal();
const fmtF=f=>{const d=new Date(f);return Number.isFinite(d.getTime())?d.toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short'}):'Fecha no disponible'};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));
document.querySelectorAll('[data-dpane]').forEach(b=>b.onclick=()=>mostrarDatosPane(b.dataset.dpane));
document.querySelectorAll('[data-ppane]').forEach(b=>b.onclick=()=>mostrarPlatPane(b.dataset.ppane));
document.querySelectorAll('[data-apane]').forEach(b=>b.onclick=()=>mostrarCuentaPane(b.dataset.apane));
document.querySelectorAll('[data-loadpane]').forEach(b=>b.onclick=()=>mostrarLoadPane(b.dataset.loadpane));
function mostrarLoadPane(p){
 $('loadRegisterPane').classList.toggle('hide',p!=='registro');
 $('loadHistoryPane').classList.toggle('hide',p!=='historial');
 document.querySelectorAll('[data-loadpane]').forEach(b=>{const active=b.dataset.loadpane===p;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))});
}
function mostrarCuentaPane(p){
 $('accountSubscription').classList.toggle('hide',p!=='suscripcion');
 $('accountHistory').classList.toggle('hide',p!=='historial');
 document.querySelectorAll('[data-apane]').forEach(b=>{const active=b.dataset.apane===p;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))});
}
function mostrarPlatPane(p){
 $('platformConfig').classList.toggle('hide',p!=='configuracion');
 $('platformClients').classList.toggle('hide',p!=='clientes');
 $('platformPaymentsPane').classList.toggle('hide',p!=='cobros');
 document.querySelectorAll('[data-ppane]').forEach(b=>{const active=b.dataset.ppane===p;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))});
}
function mostrarDatosPane(p){
 $('datosGestion').classList.toggle('hide',p!=='gestion');
 $('datosHerramientas').classList.toggle('hide',p!=='herramientas');
 document.querySelectorAll('[data-dpane]').forEach(b=>{const active=b.dataset.dpane===p;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))});
}
function show(v){
document.querySelectorAll('section').forEach(s=>s.classList.toggle('hide',s.id!=='v-'+v));
document.querySelectorAll('nav button').forEach(b=>{const active=b.dataset.v===v;b.classList.toggle('on',active);b.setAttribute('aria-current',active?'page':'false')});
if(v==='cargar')mostrarLoadPane('registro');
if(v==='plat'){mostrarPlatPane('configuracion');pintarPlat()}
if(v==='cuenta'){mostrarCuentaPane('suscripcion');pintarCuenta()}
if(v==='resumen'){renderRes();sync().then(renderRes)} if(v==='informes'){renderRes();sync().then(renderRes)} if(v==='datos'){mostrarDatosPane('gestion');renderInfo();sync().then(renderInfo)}
}
function openForm(){
$('saveFeedback').classList.add('hide');$('otraCarga').classList.add('hide');
$('form').classList.remove('hide');
['litros','equipo','horo','lote','equipoSel'].forEach(i=>$(i).value='');pintarEq();
$('chips').innerHTML='';st('');$('fecha').value=nowLocal();
pos=null;if(navigator.geolocation)navigator.geolocation.getCurrentPosition(p=>pos={lat:p.coords.latitude,lng:p.coords.longitude},()=>{},{timeout:8000,maximumAge:600000});
}
$('btnFoto').onclick=()=>$('file').click();
$('sinFoto').onclick=()=>{thumb='';openForm();$('prev').classList.add('hide');$('form').scrollIntoView({behavior:'smooth'})};
$('file').onchange=async e=>{
const f=e.target.files[0];if(!f)return;e.target.value='';
if(!f.type||!f.type.startsWith('image/')){st('El archivo seleccionado no es una imagen.');return}
const d=destino;destino='litros';
if(d==='litros')openForm();
const url=URL.createObjectURL(f),img=new Image();
try{
img.src=url;
await img.decode();
if(!img.naturalWidth||!img.naturalHeight)throw new Error('imagen inválida');
if(d==='litros'){
thumb=draw(img,240,false).toDataURL('image/jpeg',0.6);
$('prev').src=thumb;$('prev').classList.remove('hide');
$('form').scrollIntoView({behavior:'smooth'});
}
await leer(img,d);
}catch(err){
st('No se pudo abrir la imagen. Probá con otra foto o cargá el dato manualmente.');
}finally{URL.revokeObjectURL(url)}
};
function draw(img,max,enhance){
const s=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');
c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);
if(!enhance)return c;
const d=x.getImageData(0,0,c.width,c.height),p=d.data;
for(let i=0;i<p.length;i+=4){let g=.3*p[i]+.59*p[i+1]+.11*p[i+2];g=g>128?Math.min(255,g*1.3):g*.7;p[i]=p[i+1]=p[i+2]=g}
x.putImageData(d,0,0);
const m=40,o=document.createElement('canvas');o.width=c.width+2*m;o.height=c.height+2*m;
const y=o.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,o.width,o.height);y.drawImage(c,m,m);
return o;
}
async function ocrTexto(cs){
if(!window.Tesseract)throw new Error('sin motor');
const w=await Tesseract.createWorker('eng');
try{
await w.setParameters({tessedit_char_whitelist:'0123456789.,',tessedit_pageseg_mode:'11'});
let t='';
for(const c of [].concat(cs)){t+='\n'+(await w.recognize(c)).data.text}
return t;
}finally{try{await w.terminate()}catch(e){}}
}
async function leer(img,d){
const h=d==='horo',tg=h?'horo':'litros';chipT=tg;
st('Leyendo números…');
try{
const t=await ocrTexto([draw(img,900,true),draw(img,450,true)]);
const nums=[...new Set((t.match(/\d+[.,]\d+|\d{2,}/g)||[]).map(s=>parseFloat(s.replace(',','.'))).filter(v=>v>0&&v<(h?100000:5000)))];
if(!nums.length){st('No pude leer números. Cargá los litros a mano.');return}
$(tg).value=h?Math.max(...nums):(nums.find(v=>!Number.isInteger(v))??nums[0]);
$('chips').innerHTML=nums.slice(0,8).map(v=>`<button class="chip" data-v="${v}">${v}</button>`).join('');
st('Revisá: tocá otro número si el de '+(h?'horómetro':'litros')+' es otro.');
}catch(e){st('OCR no disponible (preparalo en Datos con internet). Cargá los litros a mano.')}
}
$('chips').onclick=e=>{if(e.target.dataset.v)$(chipT).value=e.target.dataset.v};
$('leerH').onclick=()=>{destino='horo';$('file').click()};
$('cancel').onclick=()=>openForm();
$('otraCarga').onclick=()=>{openForm();$('form').scrollIntoView({behavior:'smooth',block:'start'})};
let guardandoCarga=false;
$('guardar').onclick=async()=>{
if(guardandoCarga)return;
const l=Number($('litros').value),eq=eqLista.length?$('equipoSel').value:$('equipo').value.trim();
const hv=$('horo').value.trim(),h=hv===''?0:Number(hv),f=$('fecha').value||nowLocal();
if(!Number.isFinite(l)||l<=0)return alert('Ingresá una cantidad de litros válida y mayor que cero.');
if(!eq)return alert('Falta el equipo.');
if(sitios.length&&!$('sitioSel').value)return alert('Elegí el campo.');
if(hv!==''&&(!Number.isFinite(h)||h<0))return alert('El horómetro debe ser un número válido igual o mayor que cero.');
if(!Number.isFinite(new Date(f).getTime()))return alert('Revisá la fecha y hora de la carga.');
guardandoCarga=true;
const btn=$('guardar'),feedback=$('saveFeedback');
btn.disabled=true;btn.textContent='GUARDANDO…';
const carga={id:Date.now(),sid:crypto.randomUUID(),ok:0,sitio_id:$('sitioSel').value||null,eq,l,h,lote:$('lote').value.trim(),f,img:thumb,lat:pos&&pos.lat,lng:pos&&pos.lng};
regs.push(carga);
if(!persist()){
regs.pop();guardandoCarga=false;btn.disabled=false;btn.textContent='✔ GUARDAR CARGA';
feedback.className='load-save-feedback error';
feedback.textContent='No se pudo guardar la carga en este dispositivo. Revisá el espacio disponible e intentá nuevamente.';
feedback.scrollIntoView({behavior:'smooth',block:'center'});return;
}
$('form').classList.add('hide');
feedback.className='load-save-feedback pending';
feedback.textContent='Registro guardado en este celular. Verificando sincronización…';
feedback.scrollIntoView({behavior:'smooth',block:'center'});
render();
try{
if(navigator.onLine&&sb&&perfil)await sync();
const confirmada=regs.find(r=>r.sid===carga.sid);
if(confirmada&&confirmada.ok){
feedback.className='load-save-feedback success';
feedback.textContent='✓ ¡Carga registrada correctamente! '+l+' L · '+eq+'. Ya está sincronizada.';
}else{
feedback.className='load-save-feedback pending';
feedback.textContent='✓ Carga registrada en este celular: '+l+' L · '+eq+'. Está pendiente de sincronización; no la cargues nuevamente.';
}
}catch(e){
feedback.className='load-save-feedback pending';
feedback.textContent='✓ Carga registrada en este celular: '+l+' L · '+eq+'. La sincronización se reintentará cuando vuelva la conexión.';
}finally{
feedback.scrollIntoView({behavior:'smooth',block:'center'});
guardandoCarga=false;btn.disabled=false;btn.textContent='✔ GUARDAR CARGA';$('otraCarga').classList.remove('hide');
}
};
let mias=[];try{const a=JSON.parse(localStorage.getItem('mias')||'[]');if(Array.isArray(a))mias=a.filter(r=>r&&typeof r==='object'&&!Array.isArray(r))}catch(e){}
function historial(){
const lo=new Map(regs.map(r=>[r.sid,r])),m=new Map(),ok=localStorage.getItem('miasOk');
if(ok)mias.forEach(r=>m.set(r.sid,{...r,img:(lo.get(r.sid)||{}).img}));
regs.forEach(r=>{if(!m.has(r.sid)&&(!r.ok||!ok))m.set(r.sid,r)});
return [...m.values()].sort((a,b)=>String(b.f||'').localeCompare(String(a.f||''))).slice(0,30);
}
async function bajarMias(){
const {data,error}=await sb.from('cargas').select('sync_id,maquina,litros,horometro,lote,created_at').eq('user_id',perfil.id).order('created_at',{ascending:false}).limit(100);
if(error)return;
mias=data.map(r=>({sid:r.sync_id,eq:r.maquina,l:+r.litros,h:+r.horometro||0,lote:r.lote||'',f:loc(r.created_at),ok:1}));
localStorage.setItem('mias',JSON.stringify(mias));localStorage.setItem('miasOk','1');
regs=regs.filter(r=>!r.ok||mias.some(m=>m.sid===r.sid));persist();
}
function render(){
const opt=a=>[...new Set(a.filter(Boolean))].map(e=>`<option value="${esc(e)}">`).join('');
$('equipos').innerHTML=opt(regs.map(r=>r.eq));$('lotes').innerHTML=opt(regs.map(r=>r.lote));
const rec=historial();
$('lista').innerHTML=rec.length?rec.map(r=>`<div class="row">${r.img?`<img src="${esc(r.img)}" alt="Foto de la carga">`:''}<div style="flex:1"><b>${esc(r.l)} L</b> · ${esc(r.eq)}<br><small>${fmtF(r.f)}${r.h?' · '+esc(r.h)+' hs':''}${r.lote?' · '+esc(r.lote):''}${r.ok?' · ✔ guardada':' · ⏳ sin subir'}</small></div>${r.ok?'':`<button class="x" data-d="${esc(r.id)}" aria-label="Eliminar carga pendiente de sincronización">🗑</button>`}</div>`).join(''):'<div class="st">Todavía no hay cargas.</div>';
}
$('lista').onclick=e=>{const id=e.target.dataset.d;if(id&&confirm('¿Borrar esta carga?')){regs=regs.filter(r=>r.id!=id);persist();render()}};
function lph(list){
const c=list.filter(r=>r.h>0).sort((a,b)=>a.h-b.h);if(c.length<2)return '';
const d=c[c.length-1].h-c[0].h;if(d<=0)return '';
return ' · '+(c.slice(1).reduce((a,r)=>a+r.l,0)/d).toFixed(1)+' L/h';
}
function grupo(list,k,vacio){
const m={};list.forEach(r=>(m[r[k]||vacio]=m[r[k]||vacio]||[]).push(r));
return Object.entries(m).sort((a,b)=>sum(b[1])-sum(a[1])).map(([n,l])=>`<div class="row"><div><b>${esc(n)}</b><br><small>${l.length} cargas${k==='eq'?lph(l):''}</small></div><b>${sum(l).toFixed(1)} L</b></div>`).join('')||'<div class="st">Sin datos.</div>';
}
const sum=l=>l.reduce((a,r)=>a+r.l,0);
$('mes').onchange=e=>{mes=e.target.value;renderRes()};
function bajar(texto,tipo,nombre){const url=URL.createObjectURL(new Blob([texto],{type:tipo})),a=document.createElement('a');a.href=url;a.download=nombre;a.style.display='none';document.body.appendChild(a);try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}}
$('exp').onclick=async()=>{
const btn=$('exp'),estado=$('backupSt');
btn.disabled=true;estado.textContent='Preparando copia…';
try{
let copia=[],completa=false;
if(navigator.onLine&&sb&&perfil&&perfil.id){
let todas=[],desde=0;
for(;;){
const {data,error}=await sb.from('cargas')
.select('sync_id,maquina,litros,horometro,lote,created_at,sitio_id,lat,lng')
.eq('user_id',perfil.id)
.order('created_at',{ascending:true}).order('sync_id',{ascending:true})
.range(desde,desde+499);
if(error)throw error;
if(!Array.isArray(data))throw new Error('El servidor devolvió una respuesta inválida.');
todas=todas.concat(data);
if(data.length<500)break;
desde+=500;
}
const locales=new Map(regs.filter(r=>r&&r.sid).map(r=>[r.sid,r]));
copia=todas.map(r=>{
const local=locales.get(r.sync_id);
return {id:r.sync_id,sid:r.sync_id,ok:1,sitio_id:r.sitio_id||null,eq:r.maquina,l:Number(r.litros),h:Number(r.horometro)||0,lote:r.lote||'',f:loc(r.created_at),img:local&&typeof local.img==='string'?local.img:'',...(r.lat!=null&&Number.isFinite(Number(r.lat))?{lat:Number(r.lat)}:{}),...(r.lng!=null&&Number.isFinite(Number(r.lng))?{lng:Number(r.lng)}:{})};
});
const vistos=new Set(copia.map(r=>r.sid));
regs.filter(r=>!r.sid||!vistos.has(r.sid)).forEach(r=>copia.push({...r}));
completa=true;
}else{
copia=regs.map(r=>({...r}));
}
if(!copia.length){estado.textContent='No hay registros para respaldar.';return}
bajar(JSON.stringify(copia,null,2),'application/json','gasoil-backup-'+(completa?'completo-':'local-')+nowLocal().slice(0,10)+'.json');
estado.textContent=completa?copia.length+' registros respaldados: historial completo de tu usuario más cargas locales.':'Copia local de '+copia.length+' registros. ATENCIÓN: sin conexión no incluye el historial completo del servidor.';
}catch(e){
estado.textContent='No se pudo completar el backup: '+String(e&&e.message||e)+' No se descargó una copia incompleta.';
}finally{btn.disabled=false}
};
$('imp2').onclick=()=>$('imp').click();
$('imp').onchange=async e=>{
const f=e.target.files[0];e.target.value='';if(!f)return;
try{
const a=JSON.parse(await f.text());if(!Array.isArray(a))throw new Error('formato');
const ids=new Set(regs.map(r=>String(r.id))),sids=new Set(regs.map(r=>r.sid).filter(Boolean));
const nuevas=[];
for(const r of a){
if(!r||typeof r!=='object'||Array.isArray(r))continue;
const l=Number(r.l),eq=typeof r.eq==='string'?r.eq.trim():'',fecha=typeof r.f==='string'?r.f:'';
const partesFecha=/^(\d{4})-(\d{2})-(\d{2})/.exec(fecha);
if(!(Number.isFinite(l)&&l>0)||!eq||!partesFecha||!Number.isFinite(new Date(fecha).getTime()))continue;
const fechaUTC=new Date(Date.UTC(+partesFecha[1],+partesFecha[2]-1,+partesFecha[3]));
if(fechaUTC.getUTCFullYear()!==+partesFecha[1]||fechaUTC.getUTCMonth()!==+partesFecha[2]-1||fechaUTC.getUTCDate()!==+partesFecha[3])continue;
const id=r.id==null?'':String(r.id);
if(id&&ids.has(id))continue;
let sid=typeof r.sid==='string'&&r.sid.trim()?r.sid.trim():crypto.randomUUID();
// sync_id identifica una carga única: nunca generar otro ID para una carga ya conocida.
if(sids.has(sid))continue;
const h=Number(r.h),lat=r.lat==null||r.lat===''?NaN:Number(r.lat),lng=r.lng==null||r.lng===''?NaN:Number(r.lng);
const coordenadasValidas=Number.isFinite(lat)&&Number.isFinite(lng)&&lat>=-90&&lat<=90&&lng>=-180&&lng<=180;
nuevas.push({id:r.id??Date.now()+nuevas.length,sid,ok:0,sitio_id:typeof r.sitio_id==='string'?r.sitio_id:null,eq,l,h:Number.isFinite(h)&&h>0?h:0,lote:typeof r.lote==='string'?r.lote:'',f:fecha.slice(0,16),img:typeof r.img==='string'&&r.img.startsWith('data:image/')?r.img:'',...(coordenadasValidas?{lat,lng}:{})});
ids.add(id);sids.add(sid);
}
const anteriores=regs;regs=regs.concat(nuevas);
if(!persist()){regs=anteriores;return}
render();alert(nuevas.length+' cargas importadas.')}catch(x){alert('Archivo inválido o incompatible. No se importaron datos.')}
};
if($('xPer')){
const cargarXl=()=>new Promise((ok,no)=>{if(typeof armarXlsx==='function')return ok();const t=document.createElement('script');t.src='xlsx.js';t.onload=()=>typeof armarXlsx==='function'?ok():no(new Error('xlsx.js incompleto'));t.onerror=()=>no(new Error('no se encontró xlsx.js'));document.head.appendChild(t)});
$('xMes').value=nowLocal().slice(0,7);
$('xPer').options[0].textContent='Este mes ('+nowLocal().slice(0,7)+')';
$('xPer').onchange=()=>$('xMes').classList.toggle('hide',$('xPer').value!=='otro');
const rangoMes=m=>{const [y,n]=m.split('-').map(Number);return [new Date(y,n-1,1).toISOString(),new Date(y,n,1).toISOString()]};
const cargasDe=async m=>{
if(navigator.onLine&&sb){
try{
await sync();
const quien=Object.fromEntries((remoto.miembros||[]).filter(x=>x&&x.id).map(x=>[x.id,(x.nombre||((x.email||'').split('@')[0])||'Usuario')+(x.baja?' (baja)':'')]));
let out=[],from=0;
for(;;){
let q=sb.from('cargas').select('maquina,litros,horometro,lote,created_at,user_id,sitio_id').eq('campo_id',perfil.campo_id).order('created_at',{ascending:true}).order('sync_id').range(from,from+999);
if(m){const [d,h]=rangoMes(m);q=q.gte('created_at',d).lt('created_at',h)}
const {data,error}=await q;
if(error)throw error;
out=out.concat(data);
if(data.length<1000)break;
from+=1000;
}
return {filas:out.map(r=>({f:loc(r.created_at),eq:r.maquina,l:+r.litros,h:+r.horometro||0,lote:r.lote||'',quien:quien[r.user_id]||'',sitio:r.sitio_id})),local:false};
}catch(e){}
}
return {filas:panel().filter(r=>!m||r.f.startsWith(m)).map(r=>({f:r.f,eq:r.eq,l:r.l,h:r.h,lote:r.lote||'',quien:r.quien||'',sitio:r.sitio})),local:true};
};
$('csv').onclick=async()=>{
const per=$('xPer').value,m=per==='mes'?nowLocal().slice(0,7):per==='otro'?$('xMes').value:'';
if(per==='otro'&&!m)return $('xSt').textContent='Elegí el mes.';
$('xSt').textContent='Preparando…';
try{await cargarXl()}catch(e){return $('xSt').textContent='No se pudo preparar el Excel: '+e.message}
const {filas,local}=await cargasDe(m);
if(!filas.length)return $('xSt').textContent='No hay cargas en ese período.';
filas.sort((a,b)=>a.f.localeCompare(b.f));
const tot=Math.round(filas.reduce((a,r)=>a+r.l,0)*100)/100;
const precioGuardado=parseFloat(localStorage.getItem('precioLitro'));
const precioRef=Number.isFinite(precioGuardado)&&precioGuardado>0?precioGuardado:null;
filas.forEach(r=>{r.sitioN=r.sitio?nSit(r.sitio):''});
bajarBin(armarXlsx(filas,tot,precioRef),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','gasoil-'+(m||'historial-'+nowLocal().slice(0,10))+'.xlsx');
$('xSt').textContent=filas.length+' cargas · '+tot.toLocaleString('es-AR')+' L en total'+(local?' (sin señal: solo lo que hay en este celular)':'');
};
}
$('prep').onclick=async()=>{
if(!navigator.onLine) return $('ocrst').textContent='Necesitás internet para este paso.';
$('ocrst').textContent='Descargando motor… puede tardar un minuto.';
try{
const c=document.createElement('canvas');c.width=260;c.height=90;const x=c.getContext('2d');
x.fillStyle='#fff';x.fillRect(0,0,260,90);x.fillStyle='#000';x.font='bold 56px sans-serif';x.fillText('123.4',14,68);
await ocrTexto(c);localStorage.setItem('ocr_ok','1');$('ocrst').textContent='Listo ✔ El OCR ya debería andar sin internet.';
}catch(e){$('ocrst').textContent='No se pudo descargar. Probá de nuevo con mejor señal.'}
};
function renderInfo(){
if(perfil&&perfil.rol==='ADMIN')$('campoInfo').innerHTML=`Campo: <b>${esc(perfil.campo||'')}</b><br>Código para tus maquinistas: <b style="font-size:22px">${esc(perfil.code||'')}</b><br>Usuarios activos: ${remoto.miembros.filter(x=>x&&!x.baja).length}/${esc(perfil.max||3)}${pintarMiembros()||''}`;
$('ocrst').textContent=localStorage.getItem('ocr_ok')?'Listo ✔ El OCR ya debería andar sin internet.':'';
$('info').textContent=`${regs.length} cargas guardadas en este celular. Si borrás los datos del navegador, se pierden: hacé backup seguido.`;
}
const aMsg=t=>$('aMsg').textContent=t;
let errSync='',syncEnCurso=false,syncPendiente=false;
const loc=d=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,16)};
function panel(){const s=new Set(remoto.filas.map(r=>r.sid));return remoto.filas.concat(regs.filter(r=>!s.has(r.sid)).map(r=>({...r,quien:perfil?((perfil.email||'').split('@')[0]||'yo'):'yo',sitio:r.sitio_id})))}
async function cargarPerfil(u){
const {data,error}=await sb.from('profiles').select('id,email,rol,campo_id,invite_code,baja,es_dueno,campos!campo_id(nombre,max_devices)').eq('id',u.id).single();
if(error)throw error;
if(data.baja)throw new Error('El patrón dio de baja tu acceso.');
if(!data.campos){
if(data.rol!=='ADMIN')throw new Error('Tu cuenta está vencida o suspendida. Consultá con quien te dio la app.');
perfil={bloq:true,dueno:!!data.es_dueno,id:data.id,email:data.email,rol:data.rol,campo_id:data.campo_id,code:data.invite_code,campo:'',max:0};
localStorage.setItem('perfil',JSON.stringify(perfil));return;
}
perfil={bloq:false,dueno:!!data.es_dueno,id:data.id,email:data.email,rol:data.rol,campo_id:data.campo_id,code:data.invite_code,campo:data.campos&&data.campos.nombre,max:data.campos&&data.campos.max_devices};
localStorage.setItem('perfil',JSON.stringify(perfil));
}
async function iniciar(u){
await cargarPerfil(u);mostrarApp();sync();
if(navigator.onLine&&!perfil.bloq&&!localStorage.getItem('ocr_ok'))$('prep').click();
}
$('aIng').onclick=async()=>{
if(!sb)return aMsg('No cargó el servidor. Abrí la app con señal.');
aMsg('Ingresando…');
const {data,error}=await sb.auth.signInWithPassword({email:$('aMail').value.trim(),password:$('aPass').value});
if(error)return aMsg('Email o contraseña incorrectos (o sin señal).');
try{await iniciar(data.user)}catch(e){aMsg('No se pudo cargar tu perfil: '+(e.message||e))}
};
$('aReg').onclick=async()=>{
if(!sb)return aMsg('No cargó el servidor. Abrí la app con señal.');
if(!$('aAcepto').checked)return aMsg('Para crear la cuenta tenés que aceptar los términos y la política de privacidad.');
const code=$('aCode').value.trim();aMsg('Creando cuenta…');
const {data,error}=await sb.auth.signUp({email:$('aMail').value.trim(),password:$('aPass').value,options:{emailRedirectTo:location.origin+location.pathname,data:{invite_code:code,campo_nombre:$('aCampo').value.trim(),activation_code:$('aAct').value.trim()}}});
if(error)return aMsg('No se pudo crear la cuenta. '+(code?'Revisá el código o si el campo ya llegó a su límite de dispositivos. ':'Para crear una cuenta de patrón necesitás un código de activación sin usar. ')+error.message);
if(!data.session)return aMsg('Revisá tu email para confirmar la cuenta y después ingresá.');
try{await iniciar(data.user)}catch(e){aMsg('Cuenta creada, pero no se pudo cargar el perfil: '+(e.message||e))}
};
$('aOlvide').onclick=async()=>{
const m=$('aMail').value.trim();
if(!m)return aMsg('Escribí tu email arriba y volvé a tocar.');
if(!sb||!navigator.onLine)return aMsg('Necesitás señal.');
aMsg('Enviando…');
const {error}=await sb.auth.resetPasswordForEmail(m,{redirectTo:location.origin+location.pathname});
aMsg(error?'No se pudo enviar. Probá en unos minutos.':'Si el email existe, te mandamos un link. Mirá también en spam.');
};
$('nGuardar').onclick=async()=>{
const a=$('nPass').value,b=$('nPass2').value,n=$('nMsg');
if(!sb)return n.textContent='No cargó el servidor. Abrí la app con señal.';
if(a.length<6)return n.textContent='Mínimo 6 caracteres.';
if(a!==b)return n.textContent='Las contraseñas no coinciden.';
n.textContent='Guardando…';
const {data,error}=await sb.auth.updateUser({password:a});
if(error)return n.textContent='No se pudo cambiar: '+error.message+' (el link vence, pedí uno nuevo).';
recup=false;history.replaceState(null,'',location.pathname);
try{await iniciar(data.user)}catch(e){aMsg('Clave cambiada. Ingresá con la nueva.');show('auth')}
};
function mostrarApp(){
const adm=perfil.rol==='ADMIN';
$('hdr').classList.remove('hide');
document.querySelector('nav').classList.toggle('hide',!adm||perfil.bloq);$('nPlat').classList.toggle('hide',!perfil.dueno);$('nCuenta').classList.toggle('hide',!!perfil.dueno);
$('quien').textContent=((perfil.email||'Usuario').split('@')[0]||'Usuario')+' · '+(adm?'Patrón':'Maquinista');
if(perfil.bloq){show('cuenta');renderEstado();return}
show(adm?'resumen':'cargar');render();renderEstado();pintarEq();
}
function renderEstado(){
const n=regs.filter(r=>!r.ok).length;
$('est').textContent=(navigator.onLine?'● En línea':'○ Sin señal')+(n?' · '+n+' sin subir':'')+errSync;
}
async function bajarPanel(){
const [c,p]=await Promise.all([
sb.from('cargas').select('sync_id,maquina,litros,horometro,lote,created_at,user_id,sitio_id').eq('campo_id',perfil.campo_id).order('created_at',{ascending:false}).limit(1000),
sb.from('profiles').select('id,email,nombre,rol,baja').eq('campo_id',perfil.campo_id)]);
if(c.error||p.error){errSync=/fetch|network/i.test(String((c.error||p.error).message))?'':' · ⚠ '+String((c.error||p.error).message).slice(0,40);return}
errSync='';
const m=Object.fromEntries(p.data.map(x=>[x.id,(x.nombre||(x.email||'').split('@')[0]||'Usuario')+(x.baja?' (baja)':'')]));
remoto={filas:c.data.map(r=>({sid:r.sync_id,eq:r.maquina,l:+r.litros,h:+r.horometro||0,lote:r.lote||'',f:loc(r.created_at),quien:m[r.user_id]||'?',sitio:r.sitio_id})),miembros:p.data};
localStorage.setItem('remoto',JSON.stringify(remoto));
}
async function sync(){
if(!sb||!perfil||!navigator.onLine||perfil.bloq)return renderEstado();
if(syncEnCurso){syncPendiente=true;return}
syncEnCurso=true;
try{
const q=await sb.from('profiles').select('baja').eq('id',perfil.id).maybeSingle();
if(q.data&&q.data.baja){alert('El patrón dio de baja tu acceso a este campo.');regs=[];persist();$('salir').click();return}
const cc=await sb.from('campos').select('id').eq('id',perfil.campo_id).maybeSingle();
if(!cc.error&&!cc.data){errSync=' · ⚠ cuenta vencida o suspendida';if(perfil.rol==='ADMIN'){perfil.bloq=true;localStorage.setItem('perfil',JSON.stringify(perfil));mostrarApp()}renderEstado();return}
const pend=regs.filter(r=>!r.ok);
if(pend.length){
const {error}=await sb.from('cargas').upsert(pend.map(r=>({sync_id:r.sid,campo_id:perfil.campo_id,user_id:perfil.id,maquina:r.eq,sitio_id:r.sitio_id||null,litros:r.l,horometro:r.h||null,lote:r.lote||null,lat:r.lat??null,lng:r.lng??null,created_at:new Date(r.f).toISOString()})),{onConflict:'sync_id',ignoreDuplicates:true});
if(!error){
const confirmados=new Set();let errorVerificacion=null;
for(let i=0;i<pend.length;i+=200){
const bloque=pend.slice(i,i+200);
const v=await sb.from('cargas').select('sync_id').eq('campo_id',perfil.campo_id).eq('user_id',perfil.id).in('sync_id',bloque.map(r=>r.sid));
if(v.error){errorVerificacion=v.error;break}
(v.data||[]).forEach(r=>confirmados.add(r.sync_id));
}
pend.forEach(r=>{if(confirmados.has(r.sid))r.ok=1});
if(persist()){
if(errorVerificacion)errSync=' · ⚠ no se pudo verificar toda la sincronización; se reintentará';
else if(pend.some(r=>!confirmados.has(r.sid)))errSync=' · ⚠ algunas cargas no fueron confirmadas; siguen pendientes';
else errSync='';
}else{pend.forEach(r=>r.ok=0);errSync=' · ⚠ no se pudo guardar el estado local; se reintentará la sincronización'}
}else errSync=/fetch|network/i.test(String(error.message))?'':' · ⚠ '+String(error.message).slice(0,40);
}
await bajarSitios();
await bajarEquipos();
await bajarMias();
if(perfil.rol==='ADMIN'){await bajarPanel();await bajarStock()}
render();renderEstado();
}catch(e){errSync=' · ⚠ '+String(e&&e.message||'No se pudo sincronizar').slice(0,40);render();renderEstado()}
finally{
syncEnCurso=false;
if(syncPendiente){syncPendiente=false;queueMicrotask(sync)}
}
}
$('salir').onclick=async()=>{
const n=regs.filter(r=>!r.ok).length;
if(n&&!confirm(n+' cargas todavía no se subieron y se perderían. ¿Salir igual?'))return;
try{await sb.auth.signOut()}catch(e){}
regs=[];persist();perfil=null;remoto={filas:[],miembros:[]};
['perfil','remoto','mias','miasOk','sitios','stock','equipos','sitio','cuenta'].forEach(k=>localStorage.removeItem(k));mias=[];listaEq=[];sitios=[];stock={};
$('hdr').classList.add('hide');document.querySelector('nav').classList.add('hide');show('auth');
};
const lim=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms))]);
async function arrancar(){
try{perfil=JSON.parse(localStorage.getItem('perfil')||'null')}catch(e){perfil=null}
if(sb){try{
const {data}=await lim(sb.auth.getSession(),5000);
if(data.session){if(!perfil||perfil.id!==data.session.user.id||perfil.bloq){if(navigator.onLine)await lim(cargarPerfil(data.session.user),8000);else if(!perfil||perfil.id!==data.session.user.id)perfil=null}}
else if(navigator.onLine)perfil=null;
}catch(e){}}
if(recup){show('nueva');return}
if(perfil){mostrarApp();sync()}else show('auth');
}
addEventListener('online',sync);addEventListener('offline',renderEstado);
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
