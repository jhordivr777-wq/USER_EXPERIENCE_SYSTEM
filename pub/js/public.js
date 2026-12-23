// Versión para usuarios: cada persona guarda sus datos solo en su dispositivo (sin nube).
loadPlayer=async()=>{};syncToCloud=async()=>{};queueCloudSync=()=>{};

const WEEK=['LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO','DOMINGO'];
// [nombre, atributo, XP, hora, descripción, días]
const PLANS={
 'Estudiante':[['Asistir a clases','Conocimiento',30,'08:00','Atención en clase',5],['Estudiar / hacer tareas','Conocimiento',40,'15:00','Bloque de estudio',6],['Hacer ejercicio','Físico',30,'18:00','30 minutos',5],['Dormir a tiempo','Apariencia',20,'22:30','Descansar bien',7]],
 'Fitness':[['Entrenamiento','Físico',50,'07:00','Sesión principal',6],['Comidas del día en orden','Apariencia',20,'13:00','Sin saltarte comidas',7],['Estirar / movilidad','Físico',20,'19:00','10 minutos',7],['Dormir a tiempo','Apariencia',20,'22:30','Recuperación',7]],
 'Desde cero':[]
};
function loadPlan(){const list=PLANS[data.plan]||[];
 WEEK.forEach((d,i)=>{schedule[d]=list.map((m,n)=>[m,n]).filter(([m])=>i<m[5]).map(([m,n])=>['T'+i+'_'+n,m[0],ATTRS.includes(A(m[1]))?m[1]:'General',m[2],m[3],m[4]])})}

async function onboarding(){
 const r=await sysForm('BIENVENIDO, CAZADOR',[{k:'name',label:'¿Cómo te llamas?',req:1,max:24},
  {k:'attrs',label:'Atributos que quieres mejorar (separados por comas, mínimo 3)',max:200,req:1,v:ATTRS.join(', ')},
  {k:'plan',label:'Rutina inicial',opts:Object.keys(PLANS),v:'Estudiante'},
  {k:'pen',label:'Perder XP si un día no cumples nada',opts:['Sí','No'],v:'No'}],{ok:'COMENZAR'});
 if(!r)return onboarding();
 const at=[...new Set(r.attrs.split(',').map(a=>a.replace(/[<>&"'`]/g,'').trim().slice(0,20)).filter(Boolean))];
 if(at.length<3){toast('⚠️ Escribe al menos 3 atributos','warn');return onboarding()}
 data.attrs=at;ATTRS.splice(0,ATTRS.length,...at);
 data.name=r.name;data.plan=r.plan;data.penOn=r.pen==='Sí';data.onboarded=true;save();loadPlan();
 ['eAttr','spAttr'].forEach(i=>{document.getElementById(i).innerHTML=ATTRS.map(a=>`<option>${safe(a)}</option>`).join('')});renderAll();
}
// Foto propia: se reduce y se guarda solo en el dispositivo.
const NO_PHOTO='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 436"><rect width="300" height="436" fill="#0a1020"/><g fill="#24405c"><circle cx="150" cy="160" r="62"/><path d="M45 360c0-80 47-120 105-120s105 40 105 120z"/></g></svg>');
function setPhoto(file){const url=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);data.photo=c.toDataURL('image/jpeg',.82);save();renderAll();toast('✅ Foto actualizada')};
 im.onerror=()=>{URL.revokeObjectURL(url);toast('⚠️ No se pudo leer esa imagen','warn')};im.src=url}
function initPhoto(){const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.hidden=true;document.body.appendChild(inp);
 inp.onchange=()=>{if(inp.files[0])setPhoto(inp.files[0]);inp.value=''};
 const frame=document.getElementById('avatarFrame'),b=document.createElement('button');b.type='button';b.id='photoBtn';b.innerHTML='<i class="fa-solid fa-camera"></i> Foto';
 b.style.cssText='position:absolute;right:6px;bottom:6px;z-index:5;padding:5px 8px;border-radius:8px;background:rgba(2,4,9,.8);border:1px solid rgba(255,255,255,.2);color:#e9f8ff;font-size:10px';
 b.onclick=e=>{e.stopPropagation();inp.click()};frame.appendChild(b)}
function initPublic(){loadPlan();initPhoto();renderAll();if(!data.onboarded){data.penOn=false;whenBooted(welcome)}}
