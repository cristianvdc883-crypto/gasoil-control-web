(function(){
const KP='precioLitro';
let per='hoy';
const precio=()=>{const v=parseFloat(localStorage.getItem(KP));return v>0?v:0};
const money=n=>'$ '+Math.round(n).toLocaleString('es-AR');
const litrosTxt=n=>n.toLocaleString('es-AR',{maximumFractionDigits:1})+' L';
const suma=l=>l.reduce((a,r)=>a+r.l,0);
const cargasTxt=n=>n+(n===1?' carga':' cargas');

function desde(){
  const d=new Date();d.setHours(0,0,0,0);
  if(per==='semana')d.setDate(d.getDate()-((d.getDay()+6)%7));
  if(per==='mes')d.setDate(1);
  return d.getTime();
}

function filas(list,k){
  const m={};
  list.forEach(r=>{const n=r[k]||'(sin dato)';(m[n]=m[n]||[]).push(r)});
  const p=precio();
  return Object.entries(m).sort((a,b)=>suma(b[1])-suma(a[1])).map(([n,ls])=>{
    const l=suma(ls);
    return `<div class="row"><div><b>${esc(n)}</b><br><small>${cargasTxt(ls.length)}${k==='eq'?lph(ls):''}</small></div><div style="text-align:right"><b>${litrosTxt(l)}</b>${p?`<br><small>${money(l*p)}</small>`:''}</div></div>`;
  }).join('')||'<div class="st">Sin cargas en este período.</div>';
}

function pintar(){
  const card=document.querySelector('#resumenReportCard');
  if(!card)return;
  let box=$('resDuenoBox');
  if(!box){
    box=document.createElement('div');box.id='resDuenoBox';
    card.appendChild(box);
    box.onclick=e=>{const b=e.target.closest('[data-p]');if(b){per=b.dataset.p;pintar()}};
  }
  const ls=panel().filter(r=>(!fSit||r.sitio===fSit)&&new Date(r.f).getTime()>=desde());
  const tot=suma(ls),p=precio();
  const tabs=[['hoy','Hoy'],['semana','Esta semana'],['mes','Este mes']].map(([k,t])=>`<button class="chip" data-p="${k}" style="${per===k?'background:var(--g);color:#fff':''}">${t}</button>`).join('');
  box.innerHTML=`<h3 style="margin-top:0">Resumen</h3><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${tabs}</div>`
    +`<div style="font-size:28px;font-weight:700">${litrosTxt(tot)}</div>`
    +`<div class="st" style="font-size:15px">${p?money(tot*p)+' · ':''}${cargasTxt(ls.length)}</div>`
    +`<h3>Por maquinista</h3>${filas(ls,'quien')}<h3>Por máquina</h3>${filas(ls,'eq')}`
    +`<div class="st" style="display:flex;gap:8px;align-items:center;margin-top:12px"><label for="precioIn" style="margin:0">Precio del litro ($)</label><input id="precioIn" type="number" inputmode="decimal" value="${p||''}" placeholder="0" style="width:110px;padding:6px"></div>`
    +`<div class="st" style="margin-bottom:14px">${p?'Los pesos se calculan con este precio para todas las cargas.':'Poné el precio del litro para ver el gasto en pesos.'}</div>`;
  $('precioIn').onchange=e=>{const v=parseFloat(e.target.value);if(v>=0)localStorage.setItem(KP,String(v));pintar()};
}

const _rr=renderRes;
renderRes=function(){_rr();try{pintar()}catch(e){}};
})();
                 
