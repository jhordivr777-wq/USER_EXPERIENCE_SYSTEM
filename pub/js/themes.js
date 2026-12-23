// Temas de fondo y panel PERSONALIZAR. Todo se guarda solo en el dispositivo.
const THEMES={
 'sistema':['Sistema','#050810','rgba(91,140,255,.18)'],
 'sombras':['Sombras','#0c0618','rgba(167,123,255,.30)'],
 'carmesi':['Carmesí','#140508','rgba(255,93,122,.26)'],
 'bosque':['Bosque','#04110c','rgba(57,230,165,.22)'],
 'oceano':['Océano','#031220','rgba(94,231,255,.24)'],
 'negro':['Negro puro','#000000','transparent']
};
let bgUrl=null;
// Colores de acento por tema (Sistema y Negro usan los originales).
const ACCENTS={sombras:['#a77bff','#c65bff'],carmesi:['#ff5d7a','#ff8a4c'],bosque:['#39e6a5','#a3e635'],oceano:['#22d3ee','#3b82f6']};
const VARS=['a1','a2','a3','c2','c3','c4','c5','b5','p2','p3','p4','p5','p6'];
function applyAccent(){
 const root=document.documentElement.style,t=ACCENTS[data.theme];
 VARS.forEach(v=>root.removeProperty('--'+v));if(!t)return;
 const mix=(h,w)=>[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-w)+255*w)).join(' ');
 const[x,y]=t;
 [[x,0],[y,0],[y,.15],[x,.6],[x,.35],[x,0],[x,0],[y,0],[y,.65],[y,.45],[y,.2],[y,0],[y,0]].forEach(([h,w],i)=>root.setProperty('--'+VARS[i],mix(h,w)));
}
function applyTheme(){
 applyAccent();
 const own=data.theme==='propio'&&bgUrl,t=THEMES[data.theme]||THEMES.sistema,el=document.getElementById('themeBg');
 document.documentElement.style.background=t[1];document.body.style.background='transparent';
 el.style.background=own?`linear-gradient(rgba(3,5,12,.62),rgba(3,5,12,.78)),url("${bgUrl}") center/cover`:`radial-gradient(circle at 50% 0%,${t[2]},transparent 55%)`;
 document.querySelectorAll('[data-theme-id]').forEach(b=>b.classList.toggle('on',b.dataset.themeId===(data.theme||'sistema')));
}
function setTheme(id){data.theme=id;save();applyTheme()}
function setBackground(file){
 const url=URL.createObjectURL(file),im=new Image();
 im.onerror=()=>{URL.revokeObjectURL(url);toast('⚠️ No se pudo leer esa imagen','warn')};
 im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');
  c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
  c.toBlob(async blob=>{try{await songStore('readwrite',s=>s.put(blob,'bg'))}catch(e){toast('⚠️ No se pudo guardar el fondo','warn');return}
   if(bgUrl)URL.revokeObjectURL(bgUrl);bgUrl=URL.createObjectURL(blob);setTheme('propio');toast('✅ Fondo actualizado')},'image/jpeg',.82)};
 im.src=url;
}
function initThemes(){
 const css=document.createElement('style');
 css.textContent=`#themeBg{position:fixed;inset:0;z-index:-1;pointer-events:none}
 .pz-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
 .pz-grid button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border-radius:14px;border:1px solid rgba(94,231,255,.2);background:rgba(2,6,16,.6);color:#d9f6ff;font-size:10px}
 .pz-grid i{font-size:18px;color:rgb(var(--a1))}
 .pz-themes{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
 .pz-themes button{display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:99px;border:1px solid #22324c;background:rgba(2,6,16,.6);color:#cbd5e1;font-size:10px}
 .pz-themes button.on{border-color:rgb(var(--a1));color:#fff}
 .pz-themes span{width:12px;height:12px;border-radius:50%;border:1px solid #64748b}`;
 document.head.appendChild(css);
 const bg=document.createElement('div');bg.id='themeBg';document.body.prepend(bg);
 const panel=document.createElement('div');panel.className='card glass hud rounded-2xl p-4';
 panel.innerHTML=`<div class="font-display font-bold tracking-wider text-sm"><i class="fa-solid fa-palette text-cyan-300 mr-2"></i>PERSONALIZAR</div>
 <div class="pz-grid"><button type="button" id="pzPhoto"><i class="fa-solid fa-camera"></i>Añadir foto</button>
 <button type="button" id="pzSong"><i class="fa-solid fa-music"></i>Añadir música</button>
 <button type="button" id="pzBg"><i class="fa-solid fa-image"></i>Añadir fondo</button></div>
 <div class="pz-themes">${Object.entries(THEMES).map(([id,t])=>`<button type="button" data-theme-id="${id}"><span style="background:${t[2]==='transparent'?t[1]:t[2].replace(/[\d.]+\)$/,'1)')}"></span>${t[0]}</button>`).join('')}
 <button type="button" data-theme-id="propio"><i class="fa-solid fa-image"></i>Mi imagen</button></div>`;
 document.getElementById('playerPanel').insertAdjacentElement('afterend',panel);
 const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.hidden=true;document.body.appendChild(inp);
 inp.onchange=()=>{if(inp.files[0])setBackground(inp.files[0]);inp.value=''};
 const $id=i=>document.getElementById(i);
 $id('pzBg').onclick=()=>inp.click();
 $id('pzPhoto').onclick=()=>$id('photoBtn').click();
 $id('pzSong').onclick=()=>$id('songBtn').click();
 $id('songBtn').hidden=true;
 panel.querySelectorAll('[data-theme-id]').forEach(b=>b.onclick=()=>b.dataset.themeId==='propio'&&!bgUrl?inp.click():setTheme(b.dataset.themeId));
 applyTheme();
 songStore('readonly',s=>s.get('bg')).then(f=>{if(f){bgUrl=URL.createObjectURL(f);applyTheme()}}).catch(()=>{});
 navigator.storage?.persist?.().catch(()=>{});
}
