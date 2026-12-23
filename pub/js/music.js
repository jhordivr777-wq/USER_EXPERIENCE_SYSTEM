// Música propia: el archivo se guarda en IndexedDB (no cabe en localStorage), solo en este dispositivo.
function songStore(mode,fn){return new Promise((res,rej)=>{const o=indexedDB.open('sxp_user',1);
 o.onupgradeneeded=()=>o.result.createObjectStore('files');o.onerror=()=>rej(o.error);
 o.onsuccess=()=>{const db=o.result,t=db.transaction('files',mode),q=fn(t.objectStore('files'));
  t.oncomplete=()=>{db.close();res(q.result)};t.onerror=t.onabort=()=>{db.close();rej(t.error)}}})}
function useSong(blob){if(MUSIC.user)URL.revokeObjectURL(MUSIC.user);MUSIC.user=URL.createObjectURL(blob);if(!MUSIC_ORDER.includes('user'))MUSIC_ORDER.push('user')}
function initSong(){
 const inp=document.createElement('input');inp.type='file';inp.accept='audio/*';inp.hidden=true;document.body.appendChild(inp);
 inp.onchange=async()=>{const f=inp.files[0];inp.value='';if(!f)return;
  if(f.size>20*1024*1024){toast('⚠️ Máximo 20 MB','warn');return}
  if(!new Audio().canPlayType(f.type)){toast('⚠️ Formato de audio no compatible','warn');return}
  try{await songStore('readwrite',s=>s.put(f,'song'))}catch(e){toast('⚠️ No se pudo guardar la canción','warn');return}
  stopMusic();useSong(f);data.music=true;data.musicTheme='user';save();applyMusic();toast('✅ Tu música está sonando')};
 const b=document.createElement('button');b.type='button';b.className='btn mb-2 ml-4 text-[9px] font-mono text-cyan-200';b.id='songBtn';b.textContent='🎵 Mi música';
 document.getElementById('notifyBtn').insertAdjacentElement('afterend',b);
 b.onclick=async()=>{if(!MUSIC.user)return inp.click();
  const r=await sysSelect('Tu canción',['Cambiar canción','Quitar mi canción']);
  if(r==='Cambiar canción')inp.click();
  else if(r){await songStore('readwrite',s=>s.delete('song'));stopMusic();URL.revokeObjectURL(MUSIC.user);delete MUSIC.user;MUSIC_ORDER.splice(MUSIC_ORDER.indexOf('user'),1);data.musicTheme='system';save();applyMusic()}};
 const _t=toast;toast=(m,t)=>_t(data.musicTheme==='user'&&m==='🎵 Música SYSTEM activada'?'🎵 Tu música activada':m,t);
 songStore('readonly',s=>s.get('song')).then(f=>{if(!f)return;useSong(f);if(data.musicTheme==='user'&&mCur){stopMusic();applyMusic()}}).catch(()=>{});
}
