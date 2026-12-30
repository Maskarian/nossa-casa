import {Miniflare,Response} from 'miniflare';import http from 'http';import crypto from 'crypto';import * as ece from 'http_ece';import fs from 'fs';
const ecdh=crypto.createECDH('prime256v1');ecdh.generateKeys();const auth=crypto.randomBytes(16);const log=[];
const mf=new Miniflare({modules:true,scriptPath:'out/worker.js',compatibilityDate:'2025-06-01',port:8800,host:'127.0.0.1',bindings:{CODIGO:'codigo-de-teste-1234567890'},durableObjects:{CASA:{className:'Casa',useSQLite:true}},
 outboundService:async r=>{const b=Buffer.from(await r.arrayBuffer());const m=/t=([^,]+), k=(.+)/.exec(r.headers.get('authorization'));const [h,p,s]=m[1].split('.');
  const pub=Buffer.from(m[2],'base64url');const k=crypto.createPublicKey({key:{kty:'EC',crv:'P-256',x:pub.subarray(1,33).toString('base64url'),y:pub.subarray(33).toString('base64url')},format:'jwk'});
  const ok=crypto.verify('sha256',Buffer.from(h+'.'+p),{key:k,dsaEncoding:'ieee-p1363'},Buffer.from(s,'base64url'));
  let t;try{t=ece.decrypt(b,{version:'aes128gcm',privateKey:ecdh,authSecret:auth.toString('base64url')}).toString()}catch(e){t='ERRO '+e.message}
  log.push({para:r.url.split('/').pop(),jwt:ok,aud:JSON.parse(Buffer.from(p,'base64url')).aud,...JSON.parse(t.startsWith('ERRO')?JSON.stringify({erro:t}):t)});return new Response('',{status:r.url.endsWith('morto')?410:201})}});
await mf.ready;
http.createServer(async(q,r)=>{if(q.url==='/alarme'){const ns=await mf.getDurableObjectNamespace('CASA');r.end('x');return}r.end(JSON.stringify({sub:{keys:{p256dh:ecdh.getPublicKey().toString('base64url'),auth:auth.toString('base64url')}},log:log.splice(0)}))}).listen(8801);console.log('pronto');
