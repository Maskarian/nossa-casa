// Guarda a tela para abrir sem internet, envia a fila quando a conexão volta e mostra os avisos.
const V='casa-__VERSAO__',TELA=['/','/app.js','/qr.js','/karla.woff2','/rokkitt.woff2','/icone.png','/icone-cheio.png','/app.webmanifest'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(TELA)).then(()=>skipWaiting())));
// versão nova: as telas novas se recarregam sozinhas quando ninguém está escrevendo; as antigas não sabem fazer isso, então são recarregadas daqui
const sabe=c=>new Promise(r=>{const m=new MessageChannel();m.port1.onmessage=()=>r(true);setTimeout(()=>r(false),1500);c.postMessage({nova:V},[m.port2])});
addEventListener('activate',e=>e.waitUntil((async()=>{const velhas=(await caches.keys()).filter(x=>x.startsWith('casa-')&&x!==V);await Promise.all(velhas.map(x=>caches.delete(x)));await clients.claim();
  if(velhas.length)for(const c of await clients.matchAll({type:'window'}))sabe(c).then(s=>s||c.navigate('/').catch(()=>{}))})()));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!TELA.includes(u.pathname))return;
  e.respondWith(caches.open(V).then(async c=>await c.match(u.pathname)||fetch(e.request)))});
async function fila(){const c=await caches.open('fila'),r=await c.match('/fila');if(!r)return;const{codigo,corpo}=await r.json();
  const s=await fetch('/api/sync',{method:'POST',headers:{Authorization:'Bearer '+codigo,'Content-Type':'application/json'},body:corpo});
  if(s.status>=500)throw Error('de novo');await c.delete('/fila')}
addEventListener('sync',e=>{if(e.tag==='fila')e.waitUntil(fila())});
addEventListener('push',e=>{let a={};try{a=e.data.json()}catch{}
  e.waitUntil(registration.showNotification(a.titulo||'Nossa casa',{body:a.texto||'',tag:a.tag,icon:'/icone.png',lang:'pt-BR',...(a.tipo==='lembrete'?{requireInteraction:true,renotify:true,vibrate:[500,200,500,200,900]}:{}),data:{url:a.url||'/'}}))});
addEventListener('notificationclick',e=>{e.notification.close();const url=new URL(e.notification.data?.url||'/',location.origin);
  e.waitUntil((async()=>{const j=(await clients.matchAll({type:'window',includeUncontrolled:true}))[0];if(!j)return clients.openWindow(url.href);
    j.postMessage({ir:url.hash});return j.focus().catch(()=>clients.openWindow(url.href))})())});
