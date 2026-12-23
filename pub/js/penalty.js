// V6.5: PENALIZACIÓN por día sin cumplir + misiones "solo hoy" (data.once). Todo usa la hora de Bolivia (boNow).
const PEN_DAYS=['DOMINGO','LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO'];
const dateObj=iso=>new Date(iso+'T00:00:00');
const scheduledOn=iso=>missionsOf(PEN_DAYS[dateObj(iso).getDay()]).length+(data.once||[]).filter(x=>x[6]===iso).length;
const realDone=iso=>data.records.some(r=>r.date===iso&&!NON_MISSION.includes(r.type));
const missedDay=iso=>scheduledOn(iso)>0&&!realDone(iso)&&!(data.grace||[]).includes(iso);
const yesterdayISO=()=>{const y=boNow();y.setHours(0,0,0,0);y.setDate(y.getDate()-1);return dateISO(y)};
const whenBooted=fn=>{const b=document.getElementById('boot');(function w(){if(!b||b.classList.contains('hide'))fn();else setTimeout(w,500)})()};
const syncSoon=()=>{if(typeof queueCloudSync==='function')queueCloudSync(300)};

function checkPenalties(){
 if(!data.penOn||data.simDay!=='AUTO')return;
 const yIso=yesterdayISO();
 if(!data.penChecked){data.penChecked=yIso;save();return}          // la primera vez no castiga días anteriores
 if(data.penChecked>=yIso)return;
 const c=dateObj(data.penChecked);c.setDate(c.getDate()+1);
 const hits=[];let guard=0;
 while(dateISO(c)<=yIso&&guard++<60){const d=dateISO(c);
  if(missedDay(d)&&!data.records.some(r=>r.id==='P_'+d)){
   const loss=Math.min(data.penAmt,Math.max(0,data.xp-levelInfo(data.xp).min)); // nunca baja de nivel
   if(loss>0){const rec={id:'P_'+d,missionId:'PENALTY',date:d,time:'23:59',mission:'Penalización: día sin cumplir',attr:'General',xp:-loss,note:'Penalización automática',type:'Penalización'};addRec(rec);hits.push(rec)}
   else hits.push({date:d,xp:0})}
  c.setDate(c.getDate()+1)}
 data.penChecked=yIso;save();
 if(!hits.length)return;
 renderAll();hits.filter(r=>r.id).forEach(r=>void savePlayer(r));if(!hits.some(r=>r.id))syncSoon();
 const lost=hits.reduce((a,r)=>a+r.xp,0);
 whenBooted(()=>sysWin({title:'PENALIZACIÓN',icon:'☠',cls:'danger',
  html:`<div class="sys-msg" style="min-height:0">Dejaste pasar ${hits.length} día${hits.length>1?'s':''} sin cumplir ninguna misión.</div><div class="sys-list">${hits.map(r=>`<div class="sys-row"><span>${r.date.slice(5)}</span><b>Día sin cumplir</b><em>${r.xp}</em></div>`).join('')}</div><div class="sys-warn">Total: <strong>${lost} XP</strong>. Tu nivel no baja.</div>`,
  btns:[{t:'ENTENDIDO',v:true,cls:'danger'}]}))}

function penBanner(){
 let b=document.getElementById('penBanner');
 const show=data.penOn&&data.simDay==='AUTO'&&missionForDay().length&&!realDone(dateISO());
 if(!show){if(b)b.remove();return}
 if(!b){b=document.createElement('div');b.id='penBanner';b.className='pen-banner';const t=document.getElementById('todayMissions');t.parentNode.insertBefore(b,t)}
 const n=boNow(),s=Math.max(0,Math.floor((new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n)/1000));
 b.innerHTML=`<i class="fa-solid fa-skull"></i><span>PENALIZACIÓN <b>−${data.penAmt} XP</b> si no cumples nada hoy · quedan <b>${Math.floor(s/3600)}h ${String(Math.floor(s/60)%60).padStart(2,'0')}m</b></span>`}

function eveningAlert(){ // 20:00 (Bolivia): aviso si todavía no hiciste nada
 const n=boNow(),today=dateISO();
 if(!data.penOn||data.simDay!=='AUTO'||n.getHours()!==20||data.penWarned===today||realDone(today)||!missionForDay().length)return;
 data.penWarned=today;save();
 const msg=`Aún no cumples ninguna misión. Si el día termina así perderás ${data.penAmt} XP.`;
 toast('⚠️ '+msg,'warn');
 if(data.notify&&window.Notification&&Notification.permission==='granted')navigator.serviceWorker?.getRegistration().then(reg=>reg?reg.showNotification('SYSTEM XP · ALERTA',{body:msg,icon:'icons/icon-192.png'}):new Notification('SYSTEM XP · ALERTA',{body:msg}))}

async function penSettings(){
 const r=await sysForm('PENALIZACIÓN',[{k:'on',label:'Estado',opts:['Activada','Desactivada'],v:data.penOn?'Activada':'Desactivada'},{k:'amt',label:'XP que se pierde por día sin cumplir',type:'number',req:1,v:data.penAmt}]);
 if(!r)return;
 const on=r.on==='Activada';if(on&&!data.penOn)data.penChecked=yesterdayISO(); // al reactivar no castiga el pasado
 data.penOn=on;data.penAmt=Math.min(1000,r.amt);save();renderAll();syncSoon();toast(on?'☠ Penalización activada':'Penalización desactivada')}

function initPenalty(){
 const _lp=loadPlayer;loadPlayer=async function(){let r=false;try{r=await _lp()}finally{checkPenalties()}return r};
 const _ra=renderAll;renderAll=function(){_ra();penBanner();const b=document.getElementById('penBtn');if(b)b.textContent='☠ Penalización: '+(data.penOn?'ON · −'+data.penAmt+' XP':'OFF')};
 const nb=document.getElementById('notifyBtn');
 nb.insertAdjacentHTML('afterend','<button type="button" id="penBtn" class="btn mb-2 ml-4 text-[9px] font-mono text-slate-500"></button>');
 document.getElementById('penBtn').onclick=penSettings;
 document.addEventListener('click',async e=>{const b=e.target.closest('[data-delonce]');if(!b)return;
  if(await sysConfirm('¿Quitar esta misión de hoy?')){data.once=data.once.filter(x=>x[0]!==b.dataset.delonce);save();renderAll();syncSoon()}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkPenalties();penBanner()}});
 setInterval(()=>{checkPenalties();eveningAlert();penBanner()},60000)}
