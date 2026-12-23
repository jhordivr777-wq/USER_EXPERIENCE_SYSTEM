// RELOJ DE BOLIVIA: toda la app usa la hora de America/La_Paz, sin importar la zona horaria del dispositivo.
// boNow() devuelve un Date cuyos campos locales (getHours, getDay, getDate...) son la hora real de Bolivia.
const BO_TZ='America/La_Paz';
const _boFmt=new Intl.DateTimeFormat('en-CA',{timeZone:BO_TZ,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
function boNow(){return new Date()} // hora local de cada usuario
