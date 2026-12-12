(function(){if(document.getElementById('eq-compact-style'))return;const s=document.createElement('style');s.id='eq-compact-style';s.textContent=`.eq-item{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 2px;border-top:1px solid var(--bd);min-width:0}.eq-item:first-child{border-top:0}.eq-item-info{flex:1;min-width:0}.eq-item-info b,.eq-item-info small{display:block;overflow-wrap:anywhere}.eq-item-info small{margin-top:2px;color:var(--mu);font-size:12px}.eq-actions{display:flex;align-items:center;gap:5px;flex:none}.eq-action{min-height:34px;padding:6px 9px;border:1px solid var(--bd);border-radius:8px;background:transparent;color:var(--gd);font-size:12px;font-weight:650;white-space:nowrap}.eq-action:active{background:var(--accent)}.eq-action.eq-delete{color:var(--red)}.eq-edit{width:100%;flex:1 0 100%;margin-top:8px}.eq-edit label{margin:0 0 5px}.eq-edit-actions{display:flex;gap:7px;margin-top:8px}.eq-item:has(.eq-edit){flex-wrap:wrap}@media(max-width:420px){.eq-item{gap:7px}.eq-actions{gap:4px}.eq-action{padding:6px 7px;font-size:11px}}`;document.head.appendChild(s)})();
let listaEq=[],sitios=[],stock={},eqLista=[],fSit='',editEqIndex=-1;
try{const a=JSON.parse(localStorage.getItem('equipos')||'[]');if(Array.isArray(a))listaEq=a.map(x=>typeof x==='string'?{n:x,s:null}:x)}catch(e){}
try{const a=JSON.parse(localStorage.getItem('sitios')||'[]');if(Array.isArray(a))sitios=a}catch(e){}
try{const a=JSON.parse(localStorage.getItem('stock')||'{}');if(a&&typeof a==='object'&&!Array.isArray(a))stock=a}catch(e){}
const falla=(x,e)=>{if(e&&!/fetch|network/i.test(String(e.message))){errSync=' · ⚠ '+x+': '+String(e.message).slice(0,45);renderEstado()}};
const nSit=id=>(sitios.find(x=>x.id===id)||{}).nombre||'';
const sinRed=()=>!navigator.onLine&&(alert('Necesitás señal para esto.'),true);
const litros=v=>v==null?'—':Math.round(v).toLocaleString('es-AR')+' L';

const cisternaSvg="<svg viewBox=\"0 0 320 170\" role=\"img\" aria-label=\"Cisterna horizontal nueva de acero inoxidable\" xmlns=\"http://www.w3.org/2000/svg\">\n<defs>\n <linearGradient id=\"tankShell\" x1=\"0\" y1=\"0\" x2=\"0.15\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".22\" stop-color=\"#e8eef0\"/><stop offset=\".52\" stop-color=\"#c7d0d3\"/><stop offset=\".76\" stop-color=\"#f7fafb\"/><stop offset=\"1\" stop-color=\"#aebbc0\"/></linearGradient>\n <linearGradient id=\"tankEnd\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\".15\"><stop offset=\"0\" stop-color=\"#aeb9bd\"/><stop offset=\".4\" stop-color=\"#f9fbfc\"/><stop offset=\"1\" stop-color=\"#c2cdd1\"/></linearGradient>\n <linearGradient id=\"tankTop\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#f9fcfd\"/><stop offset=\"1\" stop-color=\"#b9c5c9\"/></linearGradient>\n <linearGradient id=\"tankGreen\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#08763b\"/><stop offset=\".5\" stop-color=\"#21a45a\"/><stop offset=\"1\" stop-color=\"#086c37\"/></linearGradient>\n <filter id=\"tankShadow\" x=\"-20%\" y=\"-30%\" width=\"140%\" height=\"180%\"><feGaussianBlur stdDeviation=\"5\"/></filter>\n</defs>\n<ellipse cx=\"160\" cy=\"147\" rx=\"119\" ry=\"9\" fill=\"#52665b\" opacity=\".22\" filter=\"url(#tankShadow)\"/>\n<path d=\"M85 113v24h15v-24M220 113v24h15v-24\" fill=\"none\" stroke=\"#7e8b90\" stroke-width=\"9\" stroke-linecap=\"round\"/>\n<path d=\"M76 136h34M211 136h34\" stroke=\"#68777c\" stroke-width=\"7\" stroke-linecap=\"round\"/>\n<rect x=\"62\" y=\"39\" width=\"196\" height=\"82\" rx=\"39\" fill=\"url(#tankShell)\" stroke=\"#9eabb0\" stroke-width=\"2\"/>\n<ellipse cx=\"75\" cy=\"80\" rx=\"18\" ry=\"40\" fill=\"url(#tankEnd)\" stroke=\"#9eabb0\" stroke-width=\"2\"/>\n<path d=\"M93 48h124c17 0 30 14 30 32v1H92c-8 0-14-7-14-15v-3c0-8 7-15 15-15z\" fill=\"url(#tankTop)\" opacity=\".8\"/>\n<path d=\"M64 84h191v13H64z\" fill=\"url(#tankGreen)\"/>\n<path d=\"M82 48c35-11 101-12 142-3\" fill=\"none\" stroke=\"#fff\" stroke-width=\"4\" opacity=\".72\" stroke-linecap=\"round\"/>\n<path d=\"M91 113h132\" stroke=\"#8d9a9f\" stroke-width=\"2\" opacity=\".55\"/>\n<rect x=\"145\" y=\"25\" width=\"31\" height=\"16\" rx=\"4\" fill=\"#dce4e7\" stroke=\"#89979c\" stroke-width=\"2\"/>\n<rect x=\"151\" y=\"17\" width=\"19\" height=\"10\" rx=\"3\" fill=\"#f7fafb\" stroke=\"#89979c\" stroke-width=\"2\"/>\n<path d=\"M160 16v-5\" stroke=\"#89979c\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<path d=\"M232 57h13v14h-13\" fill=\"#d7e0e3\" stroke=\"#98a6aa\" stroke-width=\"2\"/>\n<circle cx=\"246\" cy=\"64\" r=\"3\" fill=\"#718087\"/>\n</svg>";
function tarjetaCisterna(s,v,acciones=false){
 const valor=litros(v);
 return `<div class="tank-stock-card">
  <div class="tank-stock-visual">${cisternaSvg}</div>
  <div class="tank-stock-info">
   <strong>${esc(s.nombre)}</strong>
   <span class="tank-stock-litres">${valor}</span>
   <span class="tank-stock-caption">Combustible disponible</span>
   ${acciones?`<div class="tank-stock-actions"><button class="chip" data-a="mas" data-s="${esc(s.id)}">＋ Cargar</button><button class="chip" data-a="fijar" data-s="${esc(s.id)}">Fijar stock</button><button class="x" data-a="del" data-s="${esc(s.id)}" aria-label="Eliminar campo ${esc(s.nombre)}">🗑</button></div>`:''}
  </div>
 </div>`;
}


function pintarEq(){
const ss=$('sitioSel'),cur=ss.value||localStorage.getItem('sitio')||'';
$('sitioBox').classList.toggle('hide',!sitios.length);
ss.innerHTML='<option value="">— Elegí el campo —</option>'+sitios.map(s=>`<option value="${esc(s.id)}">${esc(s.nombre)}</option>`).join('');
ss.value=sitios.some(s=>s.id===cur)?cur:(sitios.length===1?sitios[0].id:'');
const sid=ss.value;
eqLista=[...new Set(listaEq.filter(e=>!e.s||e.s===sid).map(e=>e.n))];
const es=$('equipoSel'),ce=es.value,h=eqLista.length>0;
es.innerHTML='<option value="">— Elegí el equipo —</option>'+eqLista.map(n=>`<option>${esc(n)}</option>`).join('');
if(eqLista.includes(ce))es.value=ce;
es.classList.toggle('hide',!h);$('equipo').classList.toggle('hide',h);
$('listaEq').innerHTML=listaEq.map((e,i)=>`<div class="eq-item"><div class="eq-item-info"><b>${esc(e.n)}</b><small>${e.s?esc(nSit(e.s)):'Todos los campos'}</small></div>${editEqIndex===i?`<div class="eq-edit"><label for="eqMoveSel${i}">Asignar a</label><select id="eqMoveSel${i}"><option value="">Todos los campos</option>${sitios.map(s=>`<option value="${esc(s.id)}" ${s.id===(e.s||'')?'selected':''}>${esc(s.nombre)}</option>`).join('')}</select><div class="eq-edit-actions"><button class="eq-action eq-save" data-eq-action="save" data-idx="${i}">Guardar</button><button class="eq-action" data-eq-action="cancel">Cancelar</button></div></div>`:`<div class="eq-actions"><button class="eq-action" data-eq-action="edit" data-idx="${i}">Cambiar campo</button><button class="eq-action eq-delete" data-eq-action="delete" data-idx="${i}">Eliminar</button></div>`}</div>`).join('')||'<div class="st">Sin equipos: se escriben a mano.</div>';
pintarSitios();
}
function pintarSitios(){
$('listaSitios').innerHTML=sitios.length?'<div class="tank-stock-list">'+sitios.map(s=>tarjetaCisterna(s,stock[s.id],true)).join('')+'</div>':'<div class="st">Todavía no hay campos.</div>';
const v=$('eqSitio').value;
$('eqSitio').innerHTML='<option value="">Todos los campos</option>'+sitios.map(s=>`<option value="${esc(s.id)}">${esc(s.nombre)}</option>`).join('');
$('eqSitio').value=v;
}
async function bajarSitios(){
const {data,error}=await sb.from('sitios').select('id,nombre').eq('campo_id',perfil.campo_id).order('nombre');
if(error)return falla('campos',error);
if(!Array.isArray(data))return falla('campos',new Error('respuesta inválida'));
sitios=data.filter(x=>x&&typeof x==='object'&&typeof x.id==='string');localStorage.setItem('sitios',JSON.stringify(sitios));pintarEq();
}
async function bajarEquipos(){
const {data,error}=await sb.from('equipos').select('id,nombre,sitio_id').eq('campo_id',perfil.campo_id).order('nombre');
if(error)return falla('equipos',error);
if(!Array.isArray(data))return falla('equipos',new Error('respuesta inválida'));
listaEq=data.filter(x=>x&&typeof x==='object'&&typeof x.nombre==='string').map(x=>({id:x.id,n:x.nombre,s:x.sitio_id||null}));localStorage.setItem('equipos',JSON.stringify(listaEq));pintarEq();
}
async function bajarStock(){
const {data,error}=await sb.rpc('stock_sitios');
if(error)return falla('stock',error);
if(!Array.isArray(data))return falla('stock',new Error('respuesta inválida'));
stock={};data.filter(x=>x&&typeof x==='object'&&x.sitio_id).forEach(x=>{const l=Number(x.litros);if(Number.isFinite(l))stock[x.sitio_id]=l});localStorage.setItem('stock',JSON.stringify(stock));pintarSitios();await bajarIngresos();
}
$('sitioSel').onchange=e=>{localStorage.setItem('sitio',e.target.value);pintarEq()};
$('addSitio').onclick=async()=>{
const n=$('nuevoSitio').value.trim();if(!n||sinRed())return;
const {error}=await sb.from('sitios').insert({campo_id:perfil.campo_id,nombre:n});
if(error)return alert('No se pudo agregar: '+(error.code==='23505'?'ya existe.':error.message));
$('nuevoSitio').value='';await bajarSitios();await bajarStock();
};
$('listaSitios').onclick=async e=>{
const a=e.target.dataset.a,id=e.target.dataset.s;if(!a||sinRed())return;
if(a==='del'){
if(!confirm('¿Borrar el campo "'+nSit(id)+'"? Se borran también sus equipos.'))return;
const {error}=await sb.from('sitios').delete().eq('campo_id',perfil.campo_id).eq('id',id);
if(error)return alert(error.code==='23503'?'No se puede borrar: ya tiene cargas.':error.message);
await bajarSitios();await bajarEquipos();return;
}
const t=prompt(a==='mas'?'Litros que se cargan a la cisterna de '+nSit(id)+':':'Litros que hay AHORA en la cisterna de '+nSit(id)+':');
const n=parseFloat((t||'').replace(',','.'));
if(!(n>=0)||(a==='mas'&&n===0))return;
const l=a==='mas'?n:n-(stock[id]||0);
if(!l)return;
const {error}=await sb.from('ingresos').insert({sitio_id:id,campo_id:perfil.campo_id,litros:l});
if(error)return alert('No se pudo guardar: '+error.message);
await bajarStock();
};
$('addEq').onclick=async()=>{
const n=$('nuevoEq').value.trim();if(!n||sinRed())return;
const {error}=await sb.from('equipos').insert({campo_id:perfil.campo_id,nombre:n,sitio_id:$('eqSitio').value||null});
if(error)return alert('No se pudo agregar: '+(error.code==='23505'?'ya existe.':error.message));
$('nuevoEq').value='';await bajarEquipos();
};
$('listaEq').onclick=async e=>{
const b=e.target.closest('button[data-eq-action]');if(!b)return;
const action=b.dataset.eqAction,index=Number(b.dataset.idx);
if(action==='cancel'){editEqIndex=-1;pintarEq();return}
if(!Number.isInteger(index)||!listaEq[index])return;
const equipo=listaEq[index];
if(action==='edit'){editEqIndex=index;pintarEq();return}
if(sinRed())return;
if(action==='save'){
const destino=$('eqMoveSel'+index).value||null;
if(destino===(equipo.s||null)){editEqIndex=-1;pintarEq();return}
const {data,error}=await sb.from('equipos').update({sitio_id:destino}).eq('campo_id',perfil.campo_id).eq('id',equipo.id).select('id,nombre,sitio_id');
if(error)return alert('No se pudo cambiar el campo del equipo: '+error.message);
if(!data||data.length!==1)return alert('El servidor no confirmó el cambio. No se modificó la asignación; actualizá la lista y probá nuevamente.');
editEqIndex=-1;await bajarEquipos();return;
}
if(action==='delete'){
if(!confirm('¿Eliminar el equipo "'+equipo.n+'" de la lista?'))return;
const {data,error}=await sb.from('equipos').delete().eq('campo_id',perfil.campo_id).eq('id',equipo.id).select('id');if(error)return alert('No se pudo eliminar el equipo: '+error.message);if(!data||data.length!==1)return alert('El servidor no confirmó la eliminación. Actualizá la lista y probá nuevamente.');editEqIndex=-1;await bajarEquipos();
}
};

function porQuien(l){
const m={};l.forEach(r=>(m[r.quien]=m[r.quien]||[]).push(r));
return Object.entries(m).sort((a,b)=>sum(b[1])-sum(a[1])).map(([q,ls])=>{
const e={};ls.forEach(r=>{const k=r.eq+(r.sitio?' · '+nSit(r.sitio):'');(e[k]=e[k]||[]).push(r)});
return `<div class="row" style="display:block"><div style="display:flex;justify-content:space-between"><b>${esc(q)}</b><b>${sum(ls).toFixed(1)} L</b></div>`+Object.entries(e).map(([n,x])=>`<div class="st" style="display:flex;justify-content:space-between"><span>${esc(n)} · ${x.length} cargas${lph(x)}</span><span>${sum(x).toFixed(1)} L</span></div>`).join('')+'</div>';
}).join('')||'<div class="st">Sin datos.</div>';
}
function renderRes(){
const ms=[...new Set([nowLocal().slice(0,7),...panel().map(r=>r.f.slice(0,7))])].sort().reverse();
$('mes').innerHTML=ms.map(m=>`<option ${m===mes?'selected':''}>${m}</option>`).join('');
$('fBox').classList.toggle('hide',!sitios.length);
$('fSitio').innerHTML='<option value="">Todos los campos</option>'+sitios.map(s=>`<option value="${esc(s.id)}" ${s.id===fSit?'selected':''}>${esc(s.nombre)}</option>`).join('');
$('stockBox').innerHTML=sitios.length?'<h3 style="margin-top:0">Stock de combustible</h3><div class="tank-stock-list">'+sitios.map(s=>tarjetaCisterna(s,stock[s.id])).join('')+'</div>':'';
const l=panel().filter(r=>r.f.startsWith(mes)&&(!fSit||r.sitio===fSit));
$('resTot').textContent=`${l.length} cargas · ${sum(l).toFixed(1)} L en el mes`;
$('porQ').innerHTML=porQuien(l);$('porLote').innerHTML=grupo(l,'lote','(sin lote)');pintarCargas(l);
}
$('fSitio').onchange=e=>{fSit=e.target.value;renderRes()};

let editSid='',ingr=[];
function pintarCargas(l){
const S=new Set(remoto.filas.map(x=>x.sid));
$('listaC').innerHTML=l.filter(r=>S.has(r.sid)).sort((a,b)=>b.f.localeCompare(a.f)).slice(0,40).map(r=>r.sid===editSid?
`<div class="row" style="display:block"><label for="eL" style="margin-top:0">Litros</label><input id="eL" type="number" step="0.01" value="${esc(r.l)}"><label for="eE">Equipo</label><input id="eE" value="${esc(r.eq)}"><div class="two"><div><label for="eH">Horómetro</label><input id="eH" type="number" step="0.1" value="${esc(r.h||'')}"></div><div><label for="eT">Lote</label><input id="eT" value="${esc(r.lote)}"></div></div><label for="eS">Campo</label><select id="eS"><option value="">(sin campo)</option>${sitios.map(s=>`<option value="${esc(s.id)}" ${s.id===r.sitio?'selected':''}>${esc(s.nombre)}</option>`).join('')}</select><div style="display:flex;gap:8px;margin-top:10px"><button class="chip" data-c="g" data-i="${esc(r.sid)}">Guardar</button><button class="chip" data-c="c">Cancelar</button></div></div>`:
`<div class="row"><div style="flex:1"><b>${esc(r.l)} L</b> · ${esc(r.eq)}<br><small>${esc(r.quien)}${r.sitio?' · '+esc(nSit(r.sitio)):''} · ${fmtF(r.f)}${r.h?' · '+esc(r.h)+' hs':''}${r.lote?' · '+esc(r.lote):''}</small></div><button class="x" data-c="e" data-i="${esc(r.sid)}" aria-label="Editar carga de ${esc(r.eq)}">✏️</button><button class="x" data-c="b" data-i="${esc(r.sid)}" aria-label="Eliminar carga de ${esc(r.eq)}">🗑</button></div>`).join('')||'<div class="st">Sin cargas.</div>';
}
$('listaC').onclick=async e=>{
const c=e.target.dataset.c,i=e.target.dataset.i;if(!c)return;
if(c==='e'){editSid=i;return renderRes()}
if(c==='c'){editSid='';return renderRes()}
if(sinRed())return;
let r;
if(c==='b'){
if(!confirm('¿Borrar esta carga? El stock de la cisterna se recalcula.'))return;
r=await sb.from('cargas').delete().eq('campo_id',perfil.campo_id).eq('sync_id',i).select('sync_id');
}else{
const l=parseFloat($('eL').value),eq=$('eE').value.trim();
if(!(l>0)||!eq)return alert('Litros y equipo son obligatorios.');
r=await sb.from('cargas').update({litros:l,maquina:eq,horometro:parseFloat($('eH').value)||null,lote:$('eT').value.trim()||null,sitio_id:$('eS').value||null}) .eq('campo_id',perfil.campo_id).eq('sync_id',i).select('sync_id');
}
if(r.error||!r.data.length)return alert('No se pudo: '+(r.error?r.error.message:'sin permiso o la carga ya no existe.'));
editSid='';await bajarPanel();await bajarStock();renderRes();
};
async function bajarIngresos(){
const {data,error}=await sb.from('ingresos').select('id,sitio_id,litros,created_at').eq('campo_id',perfil.campo_id).order('created_at',{ascending:false}).limit(20);
if(error)return falla('movimientos',error);if(!Array.isArray(data))return falla('movimientos',new Error('respuesta inválida'));ingr=data.filter(x=>x&&typeof x==='object');pintarIng();
}
function pintarIng(){
$('listaIng').innerHTML=ingr.map(x=>`<div class="row"><div><b>${x.litros>0?'+':''}${Math.round(x.litros)} L</b> · ${esc(nSit(x.sitio_id))}<br><small>${fmtF(x.created_at)}</small></div><button class="x" data-m="${esc(x.id)}" aria-label="Eliminar movimiento de cisterna: ${Math.round(x.litros)} litros, ${fmtF(x.created_at)} en ${esc(nSit(x.sitio_id))}">🗑</button></div>`).join('')||'<div class="st">Sin movimientos.</div>';
}
$('listaIng').onclick=async e=>{
const id=e.target.dataset.m;if(!id||sinRed()||!confirm('¿Borrar este movimiento? El stock se recalcula.'))return;
const {data,error}=await sb.from('ingresos').delete().eq('campo_id',perfil.campo_id).eq('id',id).select('id');
if(error||!data.length)return alert('No se pudo borrar: '+(error?error.message:'el servidor no borró nada (falta permiso).'));
await bajarStock();
};

function pintarMiembros(){
const ms=(remoto.miembros||[]).filter(x=>x&&x.id);
$('listaM').innerHTML=ms.map(x=>`<div class="row"><div style="flex:1"><b>${esc(x.nombre||((x.email||'').split('@')[0])||'Usuario')}</b>${x.baja?' · <small>de baja</small>':''}<br><small>${esc(x.email||'Sin email')} · ${x.rol==='ADMIN'?'Patrón':'Maquinista'}</small></div>${x.rol==='ADMIN'?'':`<button class="x" data-u="e" data-i="${esc(x.id)}" aria-label="Editar nombre de ${esc(x.nombre||x.email)}">✏️</button><button class="x" data-u="${x.baja?'a':'b'}" data-i="${esc(x.id)}" aria-label="${x.baja?'Reactivar acceso de ':'Dar de baja a '}${esc(x.nombre||x.email)}">${x.baja?'↩️':'🗑'}</button>`}</div>`).join('');
}
$('listaM').onclick=async e=>{
const u=e.target.dataset.u,i=e.target.dataset.i;if(!u||sinRed())return;
const x=remoto.miembros.find(y=>y.id===i);if(!x)return;
let q;
if(u==='e'){
const n=prompt('Nombre para mostrar de '+x.email+':',x.nombre||'');if(n===null)return;
q=await sb.from('profiles').update({nombre:n.trim()||null}).eq('campo_id',perfil.campo_id).eq('id',i).select('id');
}else{
if(u==='b'&&!confirm('¿Dar de baja a '+(x.nombre||x.email)+'? No podrá ingresar ni cargar, pero sus cargas anteriores se conservan.'))return;
q=await sb.from('profiles').update({baja:u==='b'}).eq('campo_id',perfil.campo_id).eq('id',i).select('id');
}
if(q.error||!q.data.length)return alert('No se pudo: '+(q.error?q.error.message:'sin permiso.'));
await bajarPanel();renderInfo();
};
