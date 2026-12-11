(function(){
const KS='loteSel',KI='ingresoLote',SIN='__sin__';
let sel=localStorage.getItem(KS)||'',per='todo';
const norm=s=>String(s==null?'':s).trim().toLowerCase();
const clave=r=>norm(r.lote)||SIN;
const precio=()=>{const v=parseFloat(localStorage.getItem('precioLitro'));return v>0?v:0};
const money=n=>'$ '+Math.round(n).toLocaleString('es-AR');
const litrosTxt=n=>n.toLocaleString('es-AR',{maximumFractionDigits:1})+' L';
const suma=l=>l.reduce((a,r)=>a+r.l,0);
const cargasTxt=n=>n+(n===1?' carga':' cargas');
const dia=f=>{const d=new Date(f);return Number.isFinite(d.getTime())?d.toLocaleDateString('es-AR'):'Fecha no disponible'};
const ingresos=()=>{try{const x=JSON.parse(localStorage.getItem(KI)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch(e){return{}}};

function listaLotes(){
  const m=new Map();
  panel().forEach(r=>{
    const k=clave(r),e=m.get(k)||{k,n:k===SIN?'(sin lote)':String(r.lote||'').trim(),u:''};
    if(String(r.f||'')>String(e.u||''))e.u=String(r.f||'');
    m.set(k,e);
  });
  return [...m.values()].sort((a,b)=>b.u.localeCompare(a.u));
}

function filas(list,etiqueta,detalle){
  const m={};
  list.forEach(r=>{const n=etiqueta(r);(m[n]=m[n]||[]).push(r)});
  const p=precio();
  return Object.entries(m).sort((a,b)=>suma(b[1])-suma(a[1])).map(([n,ls])=>{
    const l=suma(ls);
    return `<div class="row"><div><b>${esc(n)}</b><br><small>${cargasTxt(ls.length)}${detalle?lph(ls):''}</small></div><div style="text-align:right"><b>${litrosTxt(l)}</b>${p?`<br><small>${money(l*p)}</small>`:''}</div></div>`;
  }).join('');
}

function pintar(){
  const card=document.querySelector('#loteReportCard');
  if(!card)return;
  let box=$('repLoteBox');
  if(!box){
    box=document.createElement('div');box.id='repLoteBox';
    card.appendChild(box);
    box.onchange=e=>{
      const id=e.target.id;
      if(id==='lrSel'){sel=e.target.value;localStorage.setItem(KS,sel)}
      else if(id==='lrPer'){per=e.target.value}
      else if(id==='lrIng'){const m=ingresos(),v=parseFloat(e.target.value);if(v>0)m[sel]=v;else delete m[sel];localStorage.setItem(KI,JSON.stringify(m))}
      pintar();
    };
  }
  const ls=listaLotes();
  if(!ls.length){box.innerHTML='';return}
  if(!ls.some(x=>x.k===sel))sel=ls[0].k;
  const mesAct=nowLocal().slice(0,7);
  const datos=panel().filter(r=>clave(r)===sel&&(!fSit||r.sitio===fSit)&&(per==='todo'||String(r.f||'').startsWith(mesAct))).sort((a,b)=>String(a.f||'').localeCompare(String(b.f||'')));
  const tot=suma(datos),p=precio();
  const opts=ls.map(x=>`<option value="${esc(x.k)}" ${x.k===sel?'selected':''}>${esc(x.n)}</option>`).join('');
  let html=`<h3 style="margin-top:0">Reporte por lote</h3><label for="lrSel" style="margin-top:0">Lote o trabajo</label><select id="lrSel">${opts}</select>`
    +`<label for="lrPer">Período</label><select id="lrPer"><option value="todo" ${per==='todo'?'selected':''}>Todo el historial</option><option value="mes" ${per==='mes'?'selected':''}>Este mes</option></select>`;
  if(!datos.length){
    html+='<div class="st" style="margin-top:12px">No hay cargas de este lote en el período elegido.</div>';
  }else{
    html+=`<div style="font-size:28px;font-weight:700;margin-top:12px">${litrosTxt(tot)}</div>`
      +`<div class="st" style="font-size:15px">${p?money(tot*p)+' · ':''}${cargasTxt(datos.length)} · del ${dia(datos[0].f)} al ${dia(datos[datos.length-1].f)}</div>`
      +`<h3>Máquina y maquinista</h3>${filas(datos,r=>r.eq+' · '+(r.quien||'?'),false)}`
      +`<h3>Por máquina</h3>${filas(datos,r=>r.eq,true)}`;
    const ing=ingresos()[sel]||'';
    html+=`<label for="lrIng">Lo que cobrás por este trabajo ($)</label><input id="lrIng" type="number" inputmode="decimal" value="${esc(ing)}" placeholder="Opcional">`;
    if(ing>0){
      html+=p?`<div class="st" style="font-size:15px;margin-top:8px">Cobro ${money(ing)} − gasoil ${money(tot*p)} = <b style="color:${ing-tot*p<0?'#c62828':'var(--g)'}">${ing-tot*p<0?'pérdida de ':'queda '}${money(Math.abs(ing-tot*p))}</b><br>Solo descuenta el gasoil: no incluye semillas, mano de obra ni otros costos.</div>`
        :'<div class="st" style="margin-top:8px">Poné el precio del litro (en el Resumen, más arriba) para ver el resultado.</div>';
    }
  }
  box.innerHTML=html+'<div style="height:14px"></div>';
}

const _rr=renderRes;
renderRes=function(){_rr();try{pintar()}catch(e){}};
})();
    
