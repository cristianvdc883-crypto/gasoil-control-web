(function(){
const fmt=n=>Number(n||0).toLocaleString('es-AR',{maximumFractionDigits:1});
function pintarPanelVisual(){
 const root=$('dashboardKpis'),chart=$('dashboardWeekChart');
 if(!root||!chart||!perfil||perfil.rol!=='ADMIN')return;
 const all=panel(),now=new Date(),start=new Date(now.getFullYear(),now.getMonth(),1);
 const mes=all.filter(r=>new Date(r.f).getTime()>=start.getTime());
 const total=mes.reduce((a,r)=>a+(Number(r.l)||0),0);
 const price=Number(localStorage.getItem('precioLitro'))||0;
 const maquinas=new Set((listaEq||[]).map(x=>x.n||x).filter(Boolean));
 all.forEach(r=>{if(r.eq)maquinas.add(r.eq)});
 const stockTotal=(sitios||[]).reduce((a,s)=>a+Math.max(0,Number(stock[s.id])||0),0);
 const gastos=price?total*price:0;
 const kpis=[
  ['⛽','Consumo del mes',fmt(total)+' L',mes.length+' cargas registradas'],
  ['🚜','Máquinas activas',String(maquinas.size),'Equipos registrados'],
  ['▤','Combustible disponible',fmt(stockTotal)+' L',(sitios||[]).length+' cisternas'],
  ['＄','Gasto estimado',price?'$ '+Math.round(gastos).toLocaleString('es-AR'):'Sin configurar','Según precio por litro']
 ];
 root.innerHTML=kpis.map(x=>'<div class="dashboard-kpi"><div class="dashboard-kpi-top"><span class="dashboard-kpi-icon">'+x[0]+'</span>'+x[1]+'</div><strong>'+x[2]+'</strong><small>'+x[3]+'</small></div>').join('');
 const days=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],vals=[];
 for(let i=6;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');const v=all.filter(r=>String(r.f).slice(0,10)===key).reduce((a,r)=>a+(Number(r.l)||0),0);vals.push({label:days[d.getDay()],value:v})}
 const max=Math.max(1,...vals.map(x=>x.value));
 chart.innerHTML=vals.map(x=>'<div class="dashboard-day"><span class="dashboard-day-value">'+(x.value?fmt(x.value):'')+'</span><div class="dashboard-day-track"><i class="dashboard-day-bar" style="height:'+Math.max(x.value?4:0,x.value/max*100)+'%"></i></div><span class="dashboard-day-label">'+x.label+'</span></div>').join('');
}
const oldRenderRes=renderRes;
renderRes=function(){oldRenderRes();try{pintarPanelVisual()}catch(e){console.warn('Panel visual:',e)}};
})();
