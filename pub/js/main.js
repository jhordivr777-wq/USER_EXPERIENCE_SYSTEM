// Arranque: se ejecuta al final, cuando todos los módulos ya están cargados.
// La simulación de día es solo temporal: cada vez que abres la app vuelves a "HOY".
data.simDay='AUTO';
const _renderAll=renderAll;
renderAll=function(){_renderAll();simBanner()};
function simBanner(){let b=document.getElementById('simBanner');
  if(data.simDay==='AUTO'){if(b)b.remove();return}
  if(!b){b=document.createElement('button');b.id='simBanner';b.type='button';
    b.style.cssText='position:fixed;left:0;right:0;top:0;z-index:80;padding:6px;font:700 10px monospace;letter-spacing:.1em;background:#7a1f2b;color:#fff;border:0';
    b.onclick=()=>{data.simDay='AUTO';save();renderAll()};document.body.appendChild(b)}
  b.textContent='SIMULANDO '+data.simDay+' · TOCA PARA VOLVER A HOY'}
initExtras();initDailyQuest();initPenalty();initPublic();initSong();initThemes();initHelp();boot();
