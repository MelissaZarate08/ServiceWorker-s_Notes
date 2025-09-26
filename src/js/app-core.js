if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(reg => {
      console.log('[App] SW registrado con scope:', reg.scope);
    })
    .catch(err => {
      console.error('[App] Registro SW falló:', err);
    });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    console.log('[App] controllerchange: nueva versión del SW en control');
    if (confirm('Nueva versión disponible. ¿Recargar para aplicar?')) location.reload();
  });
} else {
  console.log('[App] Service Workers no soportado en este navegador.');
}

//almacenamiento
const STORAGE_KEY = 'notes-v1';
function readNotes(){ 
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch(e){ console.warn('[Storage] parse error', e); return []; }
}
function writeNotes(notes){ localStorage.setItem(STORAGE_KEY, JSON.stringify(notes)); }

//GeneraID
function cryptoRandomId(){
  return ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c =>
    (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
  );
}

function escapeHtml(text){
  if(!text) return '';
  return text
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'",'&#039;')
    .replaceAll('\n','<br>');
}

function formatDate(ts){
  const d = new Date(ts);
  return `${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`;
}


const connStatus = document.getElementById('conn-status');
function updateConnStatus() {
  if(!connStatus) return;
  if(navigator.onLine) {
    connStatus.textContent = 'ONLINE';
    connStatus.classList.remove('offline'); connStatus.classList.add('online');
  } else {
    connStatus.textContent = 'OFFLINE';
    connStatus.classList.remove('online'); connStatus.classList.add('offline');
  }
}
window.addEventListener('online', updateConnStatus);
window.addEventListener('offline', updateConnStatus);
updateConnStatus();
