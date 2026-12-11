(function(){
const KU='umbralStock';
const umbral=()=>{const v=parseFloat(localStorage.getItem(KU));return v>=0?v:500};
const hace=n=>Date.now()-n*864e5;
const mediana=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};

function alertasConsumo(){
  const out=[],por={};
  panel().forEach(r=>{if(r.h>0&&r.eq)(por[r.eq]=por[r.eq]||[]).push(r)});
  Object.entries(por).forEach(([eq,ls])=>{
    ls.sort((a,b)=>a.h-b.h||a.f.localeCompare(b.f));
    const previos=[];
    for(let i=1;i<ls.length;i++){
      const dh=ls[i].h-ls[i-1].h;
      if(dh<=0)continue;
      const c=ls[i].l/dh;
      if(previos.length>=3&&new Date(ls[i].f).getTime()>=hace(14)){
        const base=mediana(previos);
        if(c>base*1.3){
          out.push({c:'#c62828',f:ls[i].f,t:`${eq}: gastó ${c.toFixed(1)} L/h en la carga del ${fmtF(ls[i].f)} (lo normal son ${base.toFixed(1)} L/h, ${Math.round((c/base-1)*100)}% más). Cargó ${ls[i].quien||''}.`});
        }
      }
      previos.push(c);
    }
  });
  return out.sort((a,b)=>b.f.localeCompare(a.f)).slice(0,6);
}

function alertasStock(){
  const out=[],u=umbral(),p=panel(),h7=hace(7);
  sitios.forEach(s=>{
    const v=stock[s.id];
    if(v==null)return;
    const c7=p.filter(r=>r.sitio===s.id&&new Date(r.f).getTime()>=h7).reduce((a,r)=>a+r.l,0)/7;
    const d=c7>0?Math.floor(v/c7):null;
    if(v<0)out.push({c:'#c62828',t:`${s.nombre}: el stock figura en ${litros(v)}. Se cargó más gasoil del que se registró como ingreso: cargá los ingresos que faltan o usá Fijar stock en Datos con el nivel real.`});
    else if(v===0)out.push({c:'#c62828',t:`${s.nombre}: la cisterna está en 0 L.`});
    else if(v<u)out.push({c:'#e65100',t:`${s.nombre}: quedan ${litros(v)}${d==null?'':d<1?'. Según el consumo promedio de los últimos 7 días, el stock disponible no alcanza para cubrir un día de trabajo. Se recomienda programar una reposición.':'. Según el consumo promedio de los últimos 7 días, el stock disponible alcanza para aproximadamente '+d+(d===1?' día de trabajo.':' días de trabajo.')}`});
  });
  return out;
}

function pintar(){
  const card=document.querySelector('#v-resumen .card');
  if(!card)return;
  let box=$('alertasBox');
  if(!box){box=document.createElement('div');box.id='alertasBox';(document.getElementById('dashboardAlerts')||card).appendChild(box)}
  const al=alertasStock().concat(alertasConsumo());
  box.innerHTML='<h3 style="margin-top:0">Alertas</h3>'
    +(al.length?al.map(a=>`<div class="row" style="border-left:4px solid ${a.c};padding-left:10px"><div style="font-size:14px">${esc(a.t)}</div></div>`).join(''):'<div class="st">Sin alertas: todo dentro de lo normal.</div>')
    +`<div class="st" style="display:flex;gap:8px;align-items:center;margin:10px 0 14px">Avisar si en una cisterna quedan menos de <input id="umbralIn" type="number" inputmode="decimal" value="${umbral()}" style="width:90px;padding:6px"> L</div>`;
  $('umbralIn').onchange=e=>{const v=parseFloat(e.target.value);if(v>=0)localStorage.setItem(KU,String(v));pintar()};
}

const _rr=renderRes;
renderRes=function(){_rr();try{pintar()}catch(e){}};
})();
