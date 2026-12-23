// Primer uso, guía corta y recordatorio semanal de respaldo.
const WEEK_MS=7*24*60*60*1000;
async function welcome(){
 const r=await sysSelect('¿Ya usabas SYSTEM XP?',['Soy nuevo','Restaurar mi respaldo']);
 if(r!=='Restaurar mi respaldo'){await onboarding();return showGuide()}
 const inp=document.getElementById('importFile');
 inp.oncancel=()=>{if(!data.onboarded)welcome()};inp.click();
}
const STEPS=[
 ['fa-crosshairs','Misiones','Abre MISIONES y marca las que cumplas para ganar XP.'],
 ['fa-chart-pie','Progreso','Con XP subes de nivel. En ATRIBUTOS y CALENDARIO ves tu avance.'],
 ['fa-mobile-screen','Instálala','Android (Chrome): menú ⋮ → Instalar app. iPhone (Safari): Compartir → Añadir a pantalla de inicio.'],
 ['fa-download','Guarda tu progreso','En HISTORIAL toca EXPORTAR o COMPARTIR cada semana y guarda el archivo en Drive o correo. Si borras los datos del navegador, pierdes todo lo que no hayas respaldado.']
];
function showGuide(i=0){
 let box=document.getElementById('guide');
 if(!box){box=document.createElement('div');box.id='guide';box.style.cssText='position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(2,4,9,.88)';document.body.appendChild(box)}
 const[icon,title,text]=STEPS[i];
 box.innerHTML=`<div class="card glass hud rounded-2xl p-5" style="max-width:340px;width:100%;text-align:center">
 <i class="fa-solid ${icon}" style="font-size:34px;color:rgb(var(--a1))"></i>
 <h3 class="font-display font-bold text-xl" style="margin:12px 0 6px">${title}</h3><p style="font-size:13px;color:#cbd5e1;line-height:1.5">${text}</p>
 <p class="font-mono" style="font-size:10px;color:#64748b;margin:12px 0">${i+1} / ${STEPS.length}</p>
 <button type="button" class="btn w-full py-3 rounded-xl" style="border:1px solid rgb(var(--a1));color:#fff">${i<STEPS.length-1?'SIGUIENTE':'ENTENDIDO'}</button></div>`;
 box.querySelector('button').onclick=()=>{if(i<STEPS.length-1)return showGuide(i+1);box.remove();data.guided=true;save()};
}
async function remindBackup(){
 if(!data.lastBackup){data.lastBackup=Date.now();save();return}
 if(Date.now()-data.lastBackup<WEEK_MS||!data.records.length)return;
 const r=await sysSelect('Hace más de una semana que no guardas tu progreso',['Exportar ahora','Mañana']);
 if(r==='Exportar ahora')document.getElementById('exportBtn').click();
 else{data.lastBackup=Date.now()-WEEK_MS+24*60*60*1000;save()}
}
function initHelp(){
 document.getElementById('exportBtn').onclick=()=>{exportData();data.lastBackup=Date.now();save()};
 if(navigator.canShare?.({files:[backupFile()]})){const s=document.createElement('button');s.type='button';s.id='shareBtn';s.style.gridColumn='1 / -1';s.className='btn py-3 rounded-xl border border-cyan-400/20 bg-cyan-400/5 text-cyan-200 text-[9px] font-black font-mono';
  s.innerHTML='<i class="fa-solid fa-share-nodes mr-1"></i> COMPARTIR RESPALDO';s.onclick=shareData;document.getElementById('exportBtn').parentElement.appendChild(s)}
 const b=document.createElement('button');b.type='button';b.className='btn w-full py-3 rounded-xl text-[10px] font-mono';b.style.marginTop='12px';
 b.innerHTML='<i class="fa-solid fa-circle-question mr-1"></i> ¿CÓMO SE USA?';b.onclick=()=>showGuide();
 document.querySelector('.pz-themes').insertAdjacentElement('afterend',b);
 if(data.onboarded)whenBooted(async()=>{if(!data.guided)showGuide();else await remindBackup()});
}
