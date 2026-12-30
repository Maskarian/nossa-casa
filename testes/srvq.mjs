import {Miniflare,Response} from 'miniflare';import http from 'http';import fs from 'fs';
const arq=process.argv[2]||'out/worker.js';const log=[],ia=[];let modo='ok';
const pg=(t,ex,o={})=>({pageid:1,ns:0,title:t,index:o.i||1,extract:ex,...(o.en?{langlinks:[{lang:'en',title:o.en}]}:{}),...(o.f?{thumbnail:{source:o.f+'?utm_source=x',width:640,height:480}}:{}),fullurl:'https://'+(o.l||'pt')+'.wikipedia.org/wiki/'+encodeURIComponent(t)});
const F='https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/x.jpg/960px-x.jpg',J='https://upload.wikimedia.org/wikipedia/commons/4/4f/Epipremnum_pinnatum_var.jpg';
const wiki=u=>{const q=u.searchParams,en=u.host.startsWith('en');let p=[];
 if(q.get('gsrsearch')?.toLowerCase().startsWith('manacá-da-serra'))p=[pg('Jacatirão','Nota: jacatirão também pode ser manacá-da-serra.\nO jacatirão é uma árvore pioneira brasileira da Mata Atlântica, floresta.',{i:5,f:F}),pg('Pico do Itambé','O Pico do Itambé eleva-se a 2 052 metros na Serra do Espinhaço.',{i:4,f:F}),pg('Manacá-da-serra','O manacá-da-serra (Pleroma mutabile, anteriormente Tibouchina mutabilis) é uma árvore pioneira da Mata Atlântica brasileira, muito característica da encosta úmida da Serra do Mar e da floresta ombrófila densa. Ocorre em matas secundárias.',{i:1,f:F}),pg('Manacá','Manacá pode referir-se a:\nBrunfelsia uniflora, planta mais conhecida como manacá',{i:3})];
 else if(q.get('gsrsearch'))p=[pg('Amapá','Amapá é uma das 27 unidades federativas do Brasil.',{f:F})];
 else if(q.get('titles')==='Epipremnum aureum')p=[pg('Epipremnum aureum','Epipremnum aureum (L.) Engl., conhecida pelos nomes comuns de jibóia ou hera-do-diabo, é uma planta da família das Araceae, originária das Ilhas Salomão. A espécie é uma trepadeira sarmentosa, crescendo até 10 m de comprimento.',{f:J,en:'Epipremnum aureum'})];
 else p=en?[pg(q.get('titles'),'X is a species of plant in the family Araceae.',{f:F,l:'en'})]:[{ns:0,title:q.get('titles'),missing:true}];
 return Response.json({batchcomplete:true,query:{pages:p}})};
const mf=new Miniflare({durableObjectsPersist:'/tmp/dop',port:8800,host:'127.0.0.1',workers:[
 {name:'casa',modules:true,scriptPath:arq,compatibilityDate:'2025-06-01',bindings:{CODIGO:'codigo-de-teste-1234567890'},durableObjects:{CASA:{className:'Casa',useSQLite:true}},serviceBindings:{AI:{name:'ia',entrypoint:'Ia'}},
  outboundService:async r=>{const u=new URL(r.url);log.push(u.host+' '+(u.searchParams.get('titles')||u.searchParams.get('gsrsearch')||''));if(modo==='sem-wiki')return new Response('x',{status:503});return u.host.endsWith('wikipedia.org')?wiki(u):new Response('',{status:201})}},
 {name:'ia',modules:true,compatibilityDate:'2025-06-01',serviceBindings:{LOG:async r=>{const d=await r.json();ia.push(d);return new Response(modo)}},script:`import {WorkerEntrypoint} from 'cloudflare:workers';
 export default {fetch(){return new Response('')}};
 export class Ia extends WorkerEntrypoint{async run(m,i){const modo=await(await this.env.LOG.fetch('http://x',{method:'POST',body:JSON.stringify({m,rf:!!i.response_format,u:i.messages[1].content})})).text();
  if(modo==='cota')throw Error('3036: You have used up your daily free allocation of 10,000 neurons');
  if(m.includes('gemma'))throw Error('5028: This model was deprecated');
  if(i.response_format)throw Error('5006: Error: oneOf at / not met');
  const u=i.messages[1].content;if(u.includes('cadeira'))return{choices:[{message:{content:'{"conhece":false}'}}]};
  return{choices:[{message:{content:'<think>hmm {x}</think>\\n\`\`\`json\\n'+JSON.stringify({conhece:true,artigo:u.includes('Artigo 1')?1:0,nome:'Manacá-da-serra',cient:'Pleroma mutabile',lugar:'Varanda ou quintal <b>com sol</b>',luz:'Sol direto',terra:'Terra vegetal ácida',adubo:'NPK 4-14-8 a cada 2 meses',rega:'Quando a superfície secar',dias:3.2,frio:5,cuidados:'Pode depois da flor',perigo:'Não encontrei informação segura sobre toxicidade.'})+'\\n\`\`\`'}}]}}}`}]});
await mf.ready;http.createServer((q,r)=>{if(q.url.startsWith('/modo/'))modo=q.url.slice(6);r.end(JSON.stringify({log:log.splice(0),ia:ia.splice(0)}))}).listen(8801);console.log('pronto');
