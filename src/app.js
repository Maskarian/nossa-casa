{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ROOMS=[
['cozinha','Cozinha','<path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 12h2M19 12h2M4 10h16M9 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',[['Lavar a louça',1],['Limpar o fogão',7],['Tirar o lixo',2],['Limpar a geladeira',30]]],
['sala','Sala','<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 11a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v6H3zM6 17v2M18 17v2M12 6v8"/>',[['Aspirar o sofá',15],['Tirar o pó dos móveis',7],['Varrer o chão',2],['Limpar as janelas',30]]],
['quarto-casal','Quarto casal','<path d="M3 19v-7h18v7M3 16h18M5 12V6h14v6M7 12v-2h4v2M13 12v-2h4v2"/>',[['Trocar a roupa de cama',7],['Arrumar a cama',1],['Organizar o guarda-roupa',30],['Aspirar embaixo da cama',15]]],
['quarto-escritorio','Quarto escritório','<path d="M2 14h20M4 14v6M20 14v6M7 4h10v7H7zM12 11v3M14 14v4h6"/>',[['Organizar a mesa',7],['Limpar tela e teclado',15],['Arquivar papéis',30],['Aspirar o chão',7]]],
['banheiro','Banheiro','<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0M8 6h4M7 19l-1 2M17 19l1 2"/>',[['Lavar o box',7],['Limpar o vaso',7],['Trocar as toalhas',7],['Limpar o espelho',15]]]];
const PL=['plantas','Plantas','<path d="M7 15h10l-1.5 6h-7zM12 15V8M12 10C7 10 5 7 5 3c5 0 7 3 7 7zM12 12c0-4 2-6 7-6 0 4-2 6-7 6z"/>'];
const ALL=[...ROOMS,PL],rn=id=>id==='geral'?'Sem cômodo':(ALL.find(r=>r[0]===id)||['',''])[1];
let db=null,tasks=[],plants=[],events=[],desejos=[],cuidados=[],saude=[],compras=[],guias={},jardim={},mes='',dia='',names=null,ready=false,failed='',view='',edit=null,last=null,tm;
let me='';try{me=localStorage.getItem('eu')||''}catch{}
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>iso(new Date()),add=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n))};
const days=s=>{const f=x=>{const[y,m,d]=x.split('-').map(Number);return Date.UTC(y,m-1,d)};return Math.round((f(s)-f(today()))/864e5)};
const when=s=>{const n=days(s);return n===0?'hoje':n===1?'amanhã':n===-1?'ontem':s.slice(8,10)+'/'+s.slice(5,7)};
const nm=w=>w==='a'?names?.a||'Guilherme':w==='b'?names?.b||'Carol':'Nós dois',outro=w=>w==='a'?'b':'a';

// ---------- toda semana, em dias escolhidos (0 é domingo). A semana do revezamento começa na segunda ----------
const SEM=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],semana=s=>Math.floor((Date.parse(s)/864e5+3)/7),diaSem=s=>new Date(s).getUTCDay();
const diasDe=t=>t.rep===7?t.sem||(t.due?String(diaSem(t.due)):''):'';
const cairEm=(ds,s)=>{for(let i=0;i<7;i++)if(ds.includes(diaSem(add(s,i))))return add(s,i);return s};
const vezDe=(t,s)=>t.rev&&t.who!=='ab'&&(semana(s)-semana(t.due))%2?outro(t.who):t.who;
// se a data passou e já chegou outra, vale a mais recente, com quem é a vez
const rolar=t=>{const ds=diasDe(t);if(ds&&!t.done&&t.due)for(let d=today();d>t.due;d=add(d,-1))if(ds.includes(diaSem(d)))return{...t,due:d,who:vezDe(t,d)};return t};
const todaSemana=ds=>{const l=[...'1234560'].filter(d=>ds.includes(d));return l.length===7?'todos os dias':l.join('')==='12345'?'de segunda a sexta':(l[0]==='0'||l[0]==='6'?'todo ':'toda ')+l.map(d=>SEM[d]).join(', ').replace(/, ([^,]*)$/,' e $1')};
const repTxt=t=>t.rep>0?diasDe(t)?todaSemana(diasDe(t)):REP[t.rep]||'repete':'';
// datas futuras de uma tarefa que se repete, para o calendário; as de todo dia ficam de fora para não encher
const preve=(t,s)=>{if(t.done||!t.due||s<=today()||s<=t.due)return null;const ds=diasDe(t);if(ds)return ds.includes(diaSem(s))?{...t,due:s,who:vezDe(t,s),prev:true}:null;
  if(!(t.rep>=7))return null;const n=(Date.parse(s)-Date.parse(t.due))/864e5;return n%t.rep?null:{...t,due:s,who:t.rev&&t.who!=='ab'&&n/t.rep%2?outro(t.who):t.who,prev:true}};
const DS=[...'dom seg ter qua qui sex sáb'.split(' ')].map((n,i)=>`<button type="button" data-ds="${i}" aria-pressed="false" aria-label="${SEM[i]}">${n}</button>`).join('');
const marcaDs=(id,ds)=>$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',ds.includes(b.dataset.ds))),trocaDs=(ds,d)=>[...'0123456'].filter(x=>x===d?!ds.includes(d):ds.includes(x)).join('');

// ---------- as duas carinhas ----------
let novoDe='ab',novo={due:'',sem:'',rev:false};
const semAcento=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),deCarol=w=>semAcento(nm(w)).startsWith('carol');
const tipoCara=w=>deCarol(w)?'c':deCarol(outro(w))?'g':w==='a'?'g':'c';
const OLHO=(x,y)=>`<circle cx="${x}" cy="${y}" r="2.9" fill="#2b2720"/><circle cx="${x+.9}" cy="${y-1}" r="1" fill="#fff"/>`;
const CORA='M0 3.4C-4.6.3-3.9-3.5-1.5-3.5-.6-3.5 0-2.8 0-2 0-2.8.6-3.5 1.5-3.5 3.9-3.5 4.6.3 0 3.4Z',coracao=(x,y,t=1,c='#d9624a')=>`<path d="${CORA}" transform="translate(${x} ${y})scale(${t})" fill="${c}"/>`;
// os rostos de quem mora aqui, no estilo do app: "am" troca os olhos por corações e "pl" põe o toque de planta
const rosto={
g:(am,pl)=>`${pl?'<path d="M32 12V6" stroke="#5c7f4b" stroke-width="2.4" stroke-linecap="round"/><path d="M32 7.5C26 8.5 22 6 21 .8 27.5 0 31.5 2.5 32 7.5Z" fill="#6d9457"/><path d="M32 7.5C38 8.5 42 6 43 .8 36.5 0 32.5 2.5 32 7.5Z" fill="#5c7f4b"/>':''}
<path d="M5 78C5 60 15 54.5 32 54.5S59 60 59 78Z" fill="#74363f"/><path d="M25 46H39V56C39 60 25 60 25 56Z" fill="#b98260"/><path d="M23.5 55.5C25 61 39 61 40.5 55.5" fill="none" stroke="#d5d8d8" stroke-width="1.3"/>
<ellipse cx="13" cy="35" rx="3.6" ry="5" fill="#c28a62"/><ellipse cx="51" cy="35" rx="3.6" ry="5" fill="#c28a62"/><circle cx="12.6" cy="40" r="2.9" fill="#211f1e"/><circle cx="51.4" cy="40" r="2.9" fill="#211f1e"/>
<path d="M32 10.5C43 10.5 50 18.5 50 30 50 44 42.5 54.5 32 54.5S14 44 14 30C14 18.5 21 10.5 32 10.5Z" fill="#d29c74"/><path d="M42 13.5C47.5 17 50 23 50 30 50 44 42.5 54.5 32 54.5 44 49 47 28 42 13.5Z" fill="#0001"/><path d="M20.5 20.5C22 17.2 24.5 15.2 28 14.2" stroke="#fff8" stroke-width="2.6" stroke-linecap="round" fill="none"/>
<path d="M14.3 34C14.9 46 22 55 32 55S49.1 46 49.7 34C48.7 39.5 47 42.6 44 43.2 41 39.8 36 39.3 32 40.3 28 39.3 23 39.8 20 43.2 17 42.6 15.3 39.5 14.3 34Z" fill="#46322a" opacity=".72"/>
<path d="M24 43.3C29 44.3 35 44.3 40 43.3 39.5 48.3 36.3 50.5 32 50.5S24.5 48.3 24 43.3Z" fill="#7c2f25"/><path d="M24 43.3C29 44.3 35 44.3 40 43.3 39.9 44.9 39.5 46 39 46.9 34.5 47.6 29.5 47.6 25 46.9 24.5 46 24.1 44.9 24 43.3Z" fill="#fff"/>
<path d="M30 36.7q2 1.5 4 0" stroke="#a56c47" stroke-width="1.5" stroke-linecap="round" fill="none"/>
<path d="M18.5 24.2q4.5-2.7 9-.6M36.5 23.6q4.5-2.1 9 .6" stroke="#3d2b23" stroke-width="2.2" stroke-linecap="round" fill="none"/>
<path d="M17 26.8H29.3Q30.3 26.8 30.2 28L29.7 33Q29.3 35.8 26.5 35.8H20.5Q17.3 35.8 16.8 32.8L16 28Q15.9 26.8 17 26.8ZM47 26.8H34.7Q33.7 26.8 33.8 28L34.3 33Q34.7 35.8 37.5 35.8H43.5Q46.7 35.8 47.2 32.8L48 28Q48.1 26.8 47 26.8Z" fill="#fff" fill-opacity=".2"/>
${am?coracao(23.4,31.2,1.12)+coracao(40.6,31.2,1.12):OLHO(23.5,31)+OLHO(40.5,31)}
<path d="M17 26.8H29.3Q30.3 26.8 30.2 28L29.7 33Q29.3 35.8 26.5 35.8H20.5Q17.3 35.8 16.8 32.8L16 28Q15.9 26.8 17 26.8ZM47 26.8H34.7Q33.7 26.8 33.8 28L34.3 33Q34.7 35.8 37.5 35.8H43.5Q46.7 35.8 47.2 32.8L48 28Q48.1 26.8 47 26.8Z" fill="none" stroke="#4b5d6b" stroke-width="1.6"/><path d="M30.2 28.6q1.8-1 3.6 0M16 28 13.5 29M48 28 50.5 29" stroke="#4b5d6b" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
c:(am,pl)=>`<path d="M31 5C17 4 9 13 9.5 26 10 36 4 41 4.5 51 5 59 9 63 9 74H55C55 63 59.5 59 59.5 50 59.5 41 54 36 54.5 26 55 13 45 4 31 5Z" fill="#a98658"/><path d="M12 36C10 43 7 46 8.5 54M15.5 40C14 47 12 50 13.5 60M52 36C54 43 57 46 55.5 54M48.5 40C50 47 52 50 50.5 60" stroke="#dcc190" stroke-width="2.3" fill="none" stroke-linecap="round"/>
<path d="M7 78C7 61 17 56 32 56S57 61 57 78Z" fill="#3a3740"/><path d="M26 47H38V55C44 56 44 63 32 64.5 20 63 20 56 26 55Z" fill="#e8b99a"/><path d="M23.5 56.5C26 62 38 62 40.5 56.5" stroke="#cfd6da" stroke-width=".9" fill="none"/><path d="M32 60.3 33.7 62.2 32 64.3 30.3 62.2Z" fill="#dff0f7" stroke="#9fb4bf" stroke-width=".5"/>
<ellipse cx="32" cy="34" rx="15.5" ry="18" fill="#f3cfb4"/><path d="M41 19.5C46 23 47.5 28.5 47.5 34 47.5 44.5 40.5 52 32 52 42 47 45 33 41 19.5Z" fill="#0000000d"/>
<path d="M27 8C15 10 10.5 20 12.5 33 13.5 39 13 42 11.5 45 16.5 43 18 37 18.5 32 19 25 23 19.5 29.5 15.5Z" fill="#bb9762"/><path d="M27 8C41 5 53 13 52 29 51.7 37 52 41 53 45 47.5 43.5 46 37 45.5 32 44.5 23.5 37 18.5 27.5 16Z" fill="#c7a46e"/>
<path d="M27 7.5C18.5 8 13.5 13 12.5 20 16.5 14.5 21 13.5 27.3 16 34 13 44 14 50.5 21.5 49 11 38.5 5 27 7.5Z" fill="#6f5238"/><path d="M16 21C14.5 26 15 31 15.5 36M21 16.5C17.5 20 16.5 25 16.8 30M37 14.5C44 18.5 48 25 48 33M43 13.5C48.5 18 50.5 25 50 33" stroke="#e3cb9c" stroke-width="1.5" fill="none" stroke-linecap="round"/>
${am?coracao(25.3,34.5,1.05)+coracao(38.7,34.5,1.05)+'<path d="M20.2 32.3 18.6 31.2M43.8 32.3 45.4 31.2" stroke="#2b2720" stroke-width="1.3" stroke-linecap="round"/>':OLHO(25.5,34.5)+OLHO(38.5,34.5)+'<path d="M21.5 34.3C22 30.9 28.8 30.9 29.4 33.8M42.5 34.3C42 30.9 35.2 30.9 34.6 33.8M21.5 34 19.6 32.8M42.5 34 44.4 32.8" stroke="#2b2720" stroke-width="1.5" stroke-linecap="round" fill="none"/>'}
<path d="M20.8 28q4-2.6 8-.7M35.2 27.3q4-1.9 8 .7" stroke="#6a4a34" stroke-width="1.9" stroke-linecap="round" fill="none"/>
<ellipse cx="21.5" cy="40.5" rx="3" ry="2" fill="#e5776a55"/><ellipse cx="42.5" cy="40.5" rx="3" ry="2" fill="#e5776a55"/><path d="M30.5 39.5q1.5 1.2 3 0" stroke="#d49a7c" stroke-width="1.4" stroke-linecap="round" fill="none"/>
<path d="M24.5 42.8C29 44 35 44 39.5 42.8 39 47.6 36 49.8 32 49.8S25 47.6 24.5 42.8Z" fill="#7c2f25"/><path d="M24.5 42.8C29 44 35 44 39.5 42.8 39.3 44.4 38.9 45.5 38.3 46.5 34 47.2 30 47.2 25.7 46.5 25.1 45.5 24.7 44.4 24.5 42.8Z" fill="#fff"/><path d="M24.5 42.8C29 44 35 44 39.5 42.8 39 47.6 36 49.8 32 49.8S25 47.6 24.5 42.8Z" fill="none" stroke="#c75b6c" stroke-width="1.2" stroke-linejoin="round"/>
${pl?`<g transform="translate(46.5 15)scale(.86)">${[0,72,144,216,288].map(a=>`<ellipse cy="-5" rx="3.7" ry="5" transform="rotate(${a})" fill="#d9624a"/>`).join('')}<circle r="3" fill="#f6d58a"/></g>`:''}`};
const PLANTA=0,CARA={g:rosto.g(0,PLANTA),c:rosto.c(0,PLANTA)};
const cara=w=>`<svg viewBox="0 0 64 64" aria-hidden="true">${CARA[tipoCara(w)]}</svg>`,ordem=()=>tipoCara('a')==='g'?['a','b']:['b','a'];
// os dois apaixonados: os mesmos rostos, encostados, com corações no lugar dos olhos
const casal=(cls='')=>`<svg viewBox="0 0 107 68" class="${cls}" aria-hidden="true"><g transform="translate(0 6)rotate(8 32 40)">${rosto.g(1,PLANTA)}</g><g transform="translate(43 6)rotate(-8 32 40)">${rosto.c(1,PLANTA)}</g><g class="bate">${coracao(53,8,1.9)}</g></svg>`;
const caras=w=>w==='ab'?ordem().map(cara).join(''):cara(w);
function pintarGente(){$('atu').hidden=!pc;$('gente').innerHTML=ordem().map(w=>{const n=tasks.filter(t=>agora(t)&&t.who===w).length,at=view==='p-'+w;return `<a href="#p-${w}" data-k="g${w}" ${at?'aria-current="page"':''} aria-label="${esc(nm(w))}${n?', '+plu(n,'tarefa','tarefas'):''}">${cara(w)}<span>${esc(nm(w))}</span>${n?`<b>${n}</b>`:''}</a>`}).join('')+`<a href="#casal" class="cs" data-k="gab" ${view==='casal'||view==='individual'?'aria-current="page"':''} aria-label="Casal${esperando()?', '+plu(esperando(),'desejo novo','desejos novos'):''}">${casal()}<span>Casal</span>${esperando()?`<b>${esperando()}</b>`:''}</a>`+abaSaude();
  $('qw').innerHTML=caras(novoDe)+(novo.rev&&novoDe!=='ab'?'<i aria-hidden="true">⇄</i>':'');$('qd').lastElementChild.textContent=novo.sem?todaSemana(novo.sem).replace(/^t/,'T').replace(/^d/,'D'):novo.due?when(novo.due).replace(/^[ha]/,c=>c.toUpperCase()):'Sem dia';$('qw').setAttribute('aria-label','Quem faz a nova tarefa: '+nm(novoDe)+'. Trocar')}
const porPrazo=(a,b)=>(a.due||'9')<(b.due||'9')?-1:(a.due||'9')>(b.due||'9')?1:a.created-b.created;
function pintarPessoa(w){
  $('ricon').toggleAttribute('hidden',true);$('rcara').toggleAttribute('hidden',false);$('qr').hidden=$('quick').hidden=false;$('rcara').innerHTML=CARA[tipoCara(w)];$('rname').textContent=nm(w);$('novap').hidden=$('jardim').hidden=$('filtro').hidden=true;
  const dele=tasks.filter(t=>t.who===w).sort(porPrazo),ab=tasks.filter(t=>t.who==='ab'&&agora(t)).sort(porPrazo),o=dele.filter(agora),pr=dele.filter(futura),rs=dele.filter(resting),dn=dele.filter(t=>t.done).sort((a,b)=>b.lastDone-a.lastDone).slice(0,20),op=!!document.querySelector('#lista details[open]');
  $('rsub').textContent=o.length?plu(o.length,'tarefa a fazer','tarefas a fazer'):'Nada pendente';
  $('lista').innerHTML=(!ready?`<p class="empty">${esc(failed||'Abrindo a lista de vocês…')}</p>`:o.length?ul(o):`<p class="empty">Nenhuma tarefa com ${esc(nm(w))}. Para passar uma, toque na carinha ao lado da tarefa.</p>`)+(ab.length?'<h3>Dos dois</h3>'+ul(ab):'')+(pr.length?'<h3>Próximas</h3>'+ul(pr):'')+(rs.length?'<h3>Em dia</h3>'+ul(rs):'')+(dn.length?`<details ${op?'open':''}><summary>Concluídas (${dn.length})</summary>${ul(dn)}</details>`:'')}
// escolher quem faz: um toque na carinha, em qualquer tarefa
let aoEscolher=null;
function junto(e,b){const r=b.getBoundingClientRect(),h=e.offsetHeight,l=e.offsetWidth;e.style.left=Math.max(8,Math.min(r.right-l,innerWidth-l-8))+'px';e.style.top=(r.bottom+h+12>innerHeight?Math.max(8,r.top-h-6):r.bottom+6)+'px'}
function abrirEscolha(b,atual,rev,cb,porSemana){aoEscolher=cb;const e=$('esc');
  e.innerHTML=[...ordem(),'ab'].map(w=>`<button role="menuitemradio" aria-checked="${w===atual}" data-w="${w}"><span class="par">${caras(w)}</span>${esc(nm(w))}</button>`).join('')+(rev===null?'':`<hr><button role="menuitemcheckbox" aria-checked="${!!rev}" data-w="rev"><span class="par" style="font-size:24px">⇄</span>${porSemana?'Revezar por semana':'Revezar a cada vez'}</button>`);
  e.showPopover();junto(e,b);(e.querySelector('[aria-checked=true]')||e.firstElementChild).focus()}
function trocarDono(b,id){const t=tasks.find(x=>x.id===id);if(!t)return;abrirEscolha(b,t.who,t.rep>0?t.rev&&t.who!=='ab':null,w=>{const a=tasks.find(x=>x.id===id);if(!a)return;const volta=()=>put('tasks',a);
  if(w==='rev'){const lig=!(a.rev&&a.who!=='ab'),q=a.who==='ab'?me||ordem()[0]:a.who;return put('tasks',{...a,rev:lig,who:lig?q:a.who},lig?'Vocês vão revezar. Agora é com '+nm(q)+'.':'Parou de revezar. Fica com '+nm(a.who)+'.',volta)}
  if(w!==a.who)put('tasks',{...a,who:w},w==='ab'?'Agora é dos dois.':'Agora é com '+nm(w)+'.',volta)},!!diasDe(t))}
const REP={1:'todo dia',2:'a cada 2 dias',7:'toda semana',15:'a cada 15 dias',30:'a cada 30 dias'};
const resting=t=>!t.done&&t.rep>0&&t.lastDone&&t.due>today(),open=t=>!t.done&&!resting(t),futura=t=>open(t)&&t.due>today(),agora=t=>open(t)&&!futura(t);
const next=p=>add(p.last,Number(p.every)||7),asH=p=>' às '+(p.time||'09:00'),plu=(n,a,b)=>n+' '+(n===1?a:b);

function toast(msg,undo,ms=6000){$('toast').hidden=false;try{$('toast').hidePopover();$('toast').showPopover()}catch{}$('toast').firstElementChild.textContent=msg;const b=$('toast').lastElementChild;b.hidden=!undo;b.onclick=()=>{$('toast').hidden=true;undo()};clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,ms)}
async function save(path,data,volta){
  if(!ready){toast(failed||'Ainda conectando. Tente de novo em instantes.');return false}
  try{data?await db.doc(path).set(data,volta):await db.doc(path).delete();return true}
  catch(e){toast(e?.code==='invalid_argument'?'Não foi possível salvar esse texto.':'Não foi possível salvar. Tente de novo.');return false}}
const strip=o=>{const{id,...d}=o;return d},uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
async function put(col,o,msg,undo){if(await save(col+'/'+o.id,strip(o))&&msg)toast(msg,undo)}
const newTask=(title,room,x={})=>({id:uid(),title,room,who:'ab',due:'',rep:0,done:false,created:Date.now(),...x});

function toggle(id){const t=tasks.find(x=>x.id===id);if(!t)return;const back=()=>put('tasks',t);
  if(t.done)return put('tasks',{...t,done:false,doneBy:''});
  if(t.rep>0){const ds=diasDe(t),due=ds?cairEm(ds,add(t.due>today()?t.due:today(),1)):add(today(),t.rep),who=ds?vezDe(t,due):t.rev&&t.who!=='ab'?outro(t.who):t.who;return put('tasks',{...t,due,who,lastDone:Date.now(),doneBy:me},'Feito! Volta para a lista: '+when(due)+(who!==t.who?', com '+nm(who):'')+'.',back)}
  put('tasks',{...t,done:true,lastDone:Date.now(),doneBy:me},'Tarefa concluída.',back)}
function apagar(id){const t=tasks.find(x=>x.id===id);if(t)save('tasks/'+id).then(ok=>ok&&toast(t.rep>0?'Tarefa apagada, com todas as próximas datas.':'Tarefa apagada.',()=>save('tasks/'+id,strip(t),true),10000))}
function water(id){const p=plants.find(x=>x.id===id);if(!p)return;if(p.last===today())return toast(p.name+' já foi regada hoje.');const d=days(next(p));
  put('plants',{...p,last:today(),by:me,regou:Date.now()},p.name+(Math.abs(d)<=1?' regada no prazo!':d>1?' regada antes da hora.':' regada.')+' Próxima: '+when(add(today(),Number(p.every)))+asH(p)+'.',()=>put('plants',p))}

const CK='<i><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></i>';
const LIXO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/></svg>';
function row(t){const bits=[esc(nm(t.who))+(t.rev&&t.rep>0&&t.who!=='ab'?', revezando':'')];
  if(t.done||resting(t)){if(t.lastDone)bits.push('feita '+when(iso(new Date(t.lastDone)))+(t.doneBy?' por '+esc(nm(t.doneBy)):''))}
  if(!t.done&&t.due&&!t.prev)bits.push(days(t.due)<0?'<span class="late">atrasada, era '+esc(when(t.due))+'</span>':(resting(t)?'próxima ':'')+esc(when(t.due))+(t.time?' às '+esc(t.time):''));
  if(view==='agenda')bits.push(esc(rn(t.room)));else if(view[1]==='-')bits.push(esc(rn(t.room)));
  if(t.rep>0)bits.push(repTxt(t));
  if(t.prev)return `<li><span class="pv" aria-hidden="true">↻</span><button class="ed" data-k="e${esc(t.id)}" data-ed="${esc(t.id)}"><span>${esc(t.title)}</span><small>${bits.join(', ')}</small></button><span class="quem">${caras(t.who)}</span></li>`;
  return `<li class="${open(t)?'':'ok'}"><button class="ck" data-k="c${esc(t.id)}" data-tog="${esc(t.id)}" aria-pressed="${!open(t)}" aria-label="Marcar ${esc(t.title)}" ${resting(t)?'disabled':''}>${CK}</button><button class="ed" data-k="e${esc(t.id)}" data-ed="${esc(t.id)}"><span>${esc(t.title)}</span><small>${bits.join(', ')}</small></button><button class="quem" data-k="h${esc(t.id)}" data-who="${esc(t.id)}" aria-label="Quem faz: ${esc(nm(t.who))}. Trocar">${caras(t.who)}${t.rev&&t.rep>0&&t.who!=='ab'?'<i aria-hidden="true">⇄</i>':''}</button><button class="lixo" data-k="l${esc(t.id)}" data-del="${esc(t.id)}" aria-label="Apagar ${esc(t.title)}">${LIXO}</button></li>`}
const ul=a=>`<ul class="list">${a.map(row).join('')}</ul>`;

function render(){tasks=tasks.map(rolar);cuidados=cuidados.map(rolar);
  const k=document.activeElement?.dataset?.k,opened=!!document.querySelector('#lista details[open]');
  const cnt=id=>id==='plantas'?plants.filter(p=>days(next(p))<=0).length:tasks.filter(t=>t.room===id&&agora(t)).length;
  let tot=0;$('tabs').innerHTML=[['inicio','Início','<path d="M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-6h4v6"/>'],['compras','Lista de compras',SACOLA],...ALL].map(r=>{const c=r[0]==='inicio'?0:r[0]==='compras'?faltam().length:cnt(r[0]);if(r[0]!=='compras')tot+=c;return `<a href="#${r[0]}" data-k="n${r[0]}" ${view===r[0]?'aria-current="page"':''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${r[2]}</svg><span>${r[1]}</span>${c?`<b>${c}</b>`:''}</a>`}).join('');
  const mb=$('mn').querySelector('b');mb.hidden=!tot;mb.textContent=tot;$('mn').setAttribute('aria-label','Cômodos'+(tot?', '+plu(tot,'tarefa a fazer','tarefas a fazer'):''));
  $('home').hidden=view!=='inicio';$('agenda').hidden=view!=='agenda';pintarGente();$('casal').hidden=view!=='casal';$('individual').hidden=view!=='individual';$('room').hidden=['inicio','agenda','casal','individual','saude','compras'].includes(view);$('compras').hidden=view!=='compras';$('saude').hidden=view!=='saude';
  const hj=doDia(today()),nh=hj.ev.length+hj.ta.filter(open).length+hj.pl.length,c=$('cal');c.lastElementChild.hidden=!nh;c.lastElementChild.textContent=nh;c.toggleAttribute('aria-current',view==='agenda');c.setAttribute('aria-label',nh?'Agenda, '+plu(nh,'item hoje','itens hoje'):'Agenda');
  if(view==='agenda')pintarAgenda();else if(view==='casal')pintarCasal();else if(view==='individual')pintarIndividual();else if(view==='saude')pintarSaude();else if(view==='compras')pintarCompras();else if(view[1]==='-')pintarPessoa(view[2]);else if(view==='inicio'){
    const now=tasks.filter(t=>open(t)&&t.due&&t.due<=today()).length,w=cnt('plantas'),tot=tasks.filter(agora).length;
    $('resumo').textContent=failed||(!ready?'Abrindo a lista de vocês…':!tasks.length&&!plants.length&&!events.length?'Escolha um cômodo e adicione a primeira tarefa.':[now?plu(now,'tarefa para hoje','tarefas para hoje'):tot?plu(tot,'tarefa sem pressa','tarefas sem pressa'):'Tudo em dia',w?plu(w,'planta com sede','plantas com sede'):'',hj.ev.length?plu(hj.ev.length,'compromisso hoje','compromissos hoje'):''].filter(Boolean).join(', ').replace(/, ([^,]*)$/,' e $1')+'.');
    $('rooms').innerHTML=ALL.map(r=>{const c=cnt(r[0]),p=r[0]==='plantas',all=p?plants.length:tasks.filter(t=>t.room===r[0]).length;
      return `<a href="#${r[0]}" data-k="r${r[0]}"><svg class="ic" viewBox="0 0 24 24">${r[2]}</svg><span><h3>${r[1]}</h3><small>${c?(p?plu(c,'para regar','para regar'):plu(c,'tarefa a fazer','tarefas a fazer')):all?'Tudo em dia':p?'Nenhuma planta ainda':'Nenhuma tarefa ainda'}</small></span></a>`}).join('');
    $('quem').textContent=names?names.a+' e '+names.b:'Digam quem mora aqui para dividir as tarefas.';
  }else{
    const r=ALL.find(x=>x[0]===view),P=view==='plantas';$('ricon').toggleAttribute('hidden',false);$('rcara').toggleAttribute('hidden',true);$('qr').hidden=true;
    $('ricon').innerHTML=r[2];$('rname').textContent=r[1];$('quick').hidden=P;$('novap').hidden=!P;$('jardim').hidden=!P||!plants.length;
    if(P){pintarJardim();const l=[...plants].sort((a,b)=>next(a)<next(b)?-1:1);
      $('rsub').textContent=l.length?plu(l.length,'planta','plantas'):'';$('filtro').hidden=true;
      $('lista').innerHTML=l.length?`<h3>Regas agendadas</h3><ul class="list">${l.map(p=>{const n=next(p),d=days(n);return `<li><svg class="mini" viewBox="${ehJiboia(p)?quadro((p.bom||0)*3):'0 0 120 140'}" aria-hidden="true">${(ehJiboia(p)?jiboia:desenho)((p.bom||0)*3)}</svg><button class="ed" data-k="p${esc(p.id)}" data-pl="${esc(p.id)}"><span>${esc(p.name)}</span><small>${d<0?`<span class="late">rega atrasada, era ${esc(when(n))}</span>`:'regar '+esc(when(n)+asH(p))}, ${esc(rn(p.room))}</small>${p.bom?`<small class="selo">${plu(p.bom,'rega no prazo','regas no prazo')}</small>`:''}</button><button class="${d<=0?'go':''}" data-k="w${esc(p.id)}" data-wt="${esc(p.id)}" aria-label="Reguei ${esc(p.name)}">Reguei</button></li>`}).join('')}</ul>`:`<p class="empty">${ready?'Cadastre as plantas com o intervalo de rega. O app avisa aqui quando chegar o dia.':esc(failed||'Abrindo a lista de vocês…')}</p>`;
    }else{
      const f=$('filtro').value,room=tasks.filter(t=>t.room===view),l=room.filter(t=>!f||t.who===f||t.who==='ab').sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:(a.due||'9')>(b.due||'9')?1:a.created-b.created);
      const o=l.filter(agora),pr=l.filter(futura),rs=l.filter(resting),dn=l.filter(t=>t.done).sort((a,b)=>b.lastDone-a.lastDone);
      $('filtro').hidden=!room.length;$('rsub').textContent=o.length?plu(o.length,'tarefa a fazer','tarefas a fazer'):room.length?'Tudo em dia':'';
      const ideas=r[3].filter(i=>!room.some(t=>t.title.toLowerCase()===i[0].toLowerCase()));
      $('lista').innerHTML=(o.length?ul(o):`<p class="empty">${ready?(l.length?'Nada pendente por aqui.':'Escreva a primeira tarefa ou toque em uma ideia abaixo.'):esc(failed||'Abrindo a lista de vocês…')}</p>`)
      +(pr.length?'<h3>Próximas</h3>'+ul(pr):'')+(rs.length?'<h3>Em dia</h3>'+ul(rs):'')+(dn.length?`<details ${opened?'open':''}><summary>Concluídas (${dn.length})</summary>${ul(dn)}</details>`:'')
      +(ready&&ideas.length?`<h3>Ideias</h3><div class="ideas">${ideas.map(i=>`<button data-k="i${esc(i[0])}" data-idea="${esc(i[0])}">${esc(i[0])}, ${REP[i[1]]}</button>`).join('')}</div>`:'')}
  }
  if(failed)$('rsub').textContent=failed;
  lembrarCuidados();
  if(vendo&&$('dg').open&&ready)pintarFicha();
  if(k&&!document.querySelector('dialog[open]'))document.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({preventScroll:true})}
function donos(){const s=$('t-who'),v=s.value||'ab',rep=Number($('t-rep').value);
  s.innerHTML=['ab',...ordem()].map(w=>`<option value="${w}">${esc(nm(w))}</option>`).join('')+(rep?ordem().map(w=>`<option value="r${w}">Revezar, ${esc(nm(w))} começa</option>`).join(''):'');s.value=v;if(!s.value)s.value=v.slice(-1)}
function people(){const o='<option value="ab">Nós dois</option><option value="a">'+esc(nm('a'))+'</option><option value="b">'+esc(nm('b'))+'</option>';
  const b=$('filtro').value;donos();const x=$('e-who').value||'ab';$('e-who').innerHTML=o;$('e-who').value=x;$('filtro').innerHTML='<option value="">Tarefas de todos</option>'+o.replace(/^.*?<\/option>/,'');$('filtro').value=b}
$('p-room').innerHTML=ROOMS.map(r=>`<option value="${r[0]}">${r[1]}</option>`).join('');$('t-room').innerHTML=$('p-room').innerHTML+'<option value="geral">Sem cômodo (só na agenda)</option>';

// ---------- casal: desejos sem data ----------
const DESEJOS=[['Massagem',1,'<path d="M4 20c0-4 2-6 5-7l3-1 2.5-4M12 12l5-1.5c2-.5 3 .5 3 2 0 1-.7 1.7-2 2l-5 1.5M8 20h7c3 0 5-2 6-4M6 5c1 1 1 2 0 3M10 4c1 1 1 2 0 3"/>'],['Banho juntos',0,'<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM7 19l-1 2M17 19l1 2M8 8.5a1.5 1.5 0 1 0 0-.1M13 6a2 2 0 1 0 0-.1M17 9a1.2 1.2 0 1 0 0-.1"/>'],['Tempo ao ar livre',0,'<path d="M9 21v-6M9 15c-4 0-6-2-5-5-1-3 2-5 5-7 3 2 6 4 5 7 1 3-1 5-5 5zM3 21h18M18 5.5a2 2 0 1 0 0-.1M18 1.5v1M22 5.5h-1M20.8 2.7l-.7.7M15.2 8.300l.7-.7M20.8 8.300l-.7-.7"/>'],['Café na cama',1,'<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M3 21h14M8 6c0-1.5 1.5-1.5 1.5-3M12 6c0-1.5 1.5-1.5 1.5-3"/>'],['Cafuné',1,'<path d="M5 13a7 7 0 0 1 14 0v3a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5zM9 15v.1M15 15v.1M10 18c1.3.8 2.7.8 4 0M7 5c1.5-2 3.5-2 5-.5C13.5 3 15.5 3 17 5"/>'],['Jantar a dois',0,'<path d="M5 3v6a2.5 2.5 0 0 0 5 0V3M7.5 3v18M17 21v-7M17 14c-2.5 0-3-3-3-5 0-3 1.5-6 3-6z"/>'],['Filme juntinhos',0,'<path d="M3 5h18v12H3zM8 21h8M12 17v4M12 13.5C8.5 11 9.5 8.5 11 8.5c.6 0 1 .4 1 .9 0-.5.4-.9 1-.9 1.5 0 2.5 2.5-1 5z"/>']];
let faz='',tipoD='juntos';
const esperando=()=>me?desejos.filter(d=>!d.done&&!d.resp&&d.by!==me).length:0;
const comoE=d=>d.tipo==='faz'?nm(d.faz)+' faz, '+nm(outro(d.faz))+' recebe':'Para fazer juntos';
const parzinho=w=>`<span class="par">${cara(w)}<svg viewBox="-6 -6 12 12" class="seta2" aria-hidden="true">${coracao(0,0,1)}</svg>${cara(outro(w))}</span>`;
function cartao(d){const meu=d.by===me;return `<li class="dj${d.done?' feito':''}">${d.tipo==='faz'?parzinho(d.faz):`<span class="par um">${casal()}</span>`}<div><h3>${esc(d.title)}</h3><p>${esc(comoE(d))}</p>${d.note?`<p class="rec">“${esc(d.note)}”</p>`:''}<p class="soft">Desejo de ${esc(nm(d.by))}${d.done?'':d.resp==='sim'?'. <b class="sim">'+esc(nm(outro(d.by)))+' também quer</b>':d.resp==='depois'?'. '+esc(nm(outro(d.by)))+' prefere outro dia':''}</p>
  <div class="act">${d.done?`<button data-dj="volta" data-id="${esc(d.id)}">Desejar de novo</button>`:(me&&!meu?(d.resp==='sim'?'':`<button class="go" data-dj="sim" data-id="${esc(d.id)}">Quero também</button>`)+(d.resp==='depois'?'':`<button data-dj="depois" data-id="${esc(d.id)}">Outro dia</button>`):'')+`<button data-dj="feito" data-id="${esc(d.id)}">Realizamos</button>`}</div></div>
  ${meu||d.done?`<button class="lixo" data-dj="apagar" data-id="${esc(d.id)}" aria-label="Apagar ${esc(d.title)}">${LIXO}</button>`:''}</li>`}
function pintarCasal(){const ab=desejos.filter(d=>!d.done).sort((a,b)=>b.created-a.created),ok=desejos.filter(d=>d.done).sort((a,b)=>(b.doneT||0)-(a.doneT||0)).slice(0,30),op=!!document.querySelector('#d-lista details[open]');
  if(!$('d-rosto').innerHTML){$('d-rosto').innerHTML=casal('grande');$('d-ideias').innerHTML=DESEJOS.map((d,i)=>`<button data-de="${i}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d[2]}</svg><span>${d[0]}</span></button>`).join('')+'<button data-de="outro"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Outro desejo</span></button>'}
  const n=cuidados.filter(agora).length;$('d-ind').querySelector('i').hidden=!n;$('d-ind').setAttribute('aria-label','Individual: seus cuidados'+(n?', '+plu(n,'para hoje','para hoje'):''));
  $('d-sub').textContent=failed||(ab.length?plu(ab.length,'desejo no ar','desejos no ar'):'Que tal um desejo para hoje?');
  $('d-lista').innerHTML=(ab.length?`<h3>Desejos no ar</h3><ul class="djs">${ab.map(cartao).join('')}</ul>`:'')+(ok.length?`<details ${op?'open':''}><summary>Realizados (${ok.length})</summary><ul class="djs">${ok.map(cartao).join('')}</ul></details>`:'')}
const semDono=()=>{if(me)return false;toast('Primeiro diga quem usa este aparelho.');openCfg();return true};
function verDesejo(){$('dw').querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===tipoD));$('w-par').hidden=tipoD!=='faz';$('w-par').querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===faz));$('w-erro').textContent=''}
function abrirDesejo(i){if(semDono())return;const d=DESEJOS[i];faz='';tipoD=d&&d[1]?'faz':'juntos';$('dwt').textContent=d?d[0]:'Outro desejo';$('w-title').value=d?d[0]:'';$('w-livre').hidden=!!d;$('w-title').required=!d;$('w-note').value='';$('w-disc').checked=false;$('w-manda').textContent='Enviar para '+nm(outro(me));
  $('w-quem').innerHTML=ordem().map(w=>`<button type="button" data-f="${w}" aria-pressed="false">${parzinho(w)}<span>${esc(nm(w))} faz,<br>${esc(nm(outro(w)))} recebe</span></button>`).join('');verDesejo();$('dw').showModal()}
$('d-ideias').onclick=e=>{const b=e.target.closest('button');if(b)abrirDesejo(b.dataset.de)};
$('w-livre').onclick=e=>{const t=e.target.closest('button')?.dataset.t;if(t){tipoD=t;verDesejo()}};$('w-quem').onclick=e=>{const f=e.target.closest('button')?.dataset.f;if(f){faz=f;verDesejo()}};
$('fw').onsubmit=e=>{e.preventDefault();const title=$('w-title').value.trim();if(!title)return;if(tipoD==='faz'&&!faz){$('w-erro').textContent='Escolha quem faz e quem recebe.';return $('w-quem').firstElementChild.focus()}if(!ready)return save();
  const d={id:uid(),title,tipo:tipoD,faz:tipoD==='faz'?faz:'',note:$('w-note').value.trim(),disc:$('w-disc').checked,by:me,created:Date.now(),resp:'',done:false};put('desejos',d,'Desejo enviado para '+nm(outro(me))+'.',()=>save('desejos/'+d.id));$('dw').close()};
$('d-lista').onclick=e=>{const b=e.target.closest('button');if(!b?.dataset.dj)return;const d=desejos.find(x=>x.id===b.dataset.id),q=b.dataset.dj;if(!d||semDono())return;const volta=()=>put('desejos',d);
  if(q==='apagar')save('desejos/'+d.id).then(ok=>ok&&toast('Desejo apagado.',()=>save('desejos/'+d.id,strip(d),true),10000));
  else if(q==='volta'){const n={...d,id:uid(),done:false,resp:'',by:me,created:Date.now()};delete n.doneT;put('desejos',n,'Desejo enviado para '+nm(outro(me))+'.',()=>save('desejos/'+n.id))}
  else if(q==='feito')put('desejos',{...d,done:true,doneT:Date.now()},'Desejo realizado!',volta);
  else put('desejos',{...d,resp:q},q==='sim'?nm(d.by)+' vai saber que você também quer.':'Tudo bem. '+nm(d.by)+' vai saber que fica para outro dia.',volta)};

// ---------- saúde: exercícios, remédios e água, de um, do outro e dos dois ----------
// as carinhas prontas para o treino: faixa na testa e um coração com batimento
const FAIXA={g:'<path d="M15.6 19.5Q32 13.5 48.6 19.5L49.8 24Q32 18 14.4 24Z" fill="#4f8a5b"/><path d="M15.2 21.2Q32 15.2 49.1 21.2" stroke="#fff" stroke-width="1.3" fill="none"/>',c:'<path d="M10.6 18Q32 9.5 53.6 18L54.3 23.500Q32 14.5 9.9 23.500Z" fill="#3f86a3"/><path d="M10.3 20.300Q32 11.6 53.9 20.3" stroke="#fff" stroke-width="1.3" fill="none"/>'};
const atleta=w=>`<svg viewBox="0 0 64 64" aria-hidden="true">${CARA[tipoCara(w)]}${FAIXA[tipoCara(w)]}</svg>`;
const PULSO='<path d="M0 13C-9 6-13 1-13-5-13-9.5-9.5-13-5.8-13-3-13-1-11.5 0-9.2 1-11.5 3-13 5.8-13 9.5-13 13-9.5 13-5 13 1 9 6 0 13Z" fill="#4f8a5b" stroke="#fff" stroke-width="2"/><path d="M-10-2H-5L-2.5-6.5 1.2 3.5 3.5-2H10" stroke="#fff" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const atletas=(cls='')=>`<svg viewBox="0 0 107 68" class="${cls}" aria-hidden="true"><g transform="translate(0 6)rotate(-3 32 40)">${CARA.g}${FAIXA.g}</g><g transform="translate(43 6)rotate(3 32 40)">${CARA.c}${FAIXA.c}</g><g transform="translate(51.5 59)scale(.66)">${PULSO}</g></svg>`;
const TIPOS={exercicio:['Exercício','Exercícios','Adicionar exercício','<path d="M3 9.5v5M6 7v10M18 7v10M21 9.500v5M6 12h12"/>'],remedio:['Remédio','Remédios','Adicionar remédio','<path d="M5.2 12.5 12.5 5.200a4.450 4.450 0 0 1 6.3 6.300L11.5 18.800a4.450 4.450 0 0 1-6.3-6.300ZM8.9 8.900l6.3 6.3"/>'],agua:['Água','Água','Ligar avisos de água','<path d="M12 3.500c3.8 4.5 5.8 7.6 5.8 10.700a5.8 5.8 0 0 1-11.6 0C6.2 11.1 8.2 8 12 3.500ZM9.2 14.500c.2 1.5 1.2 2.5 2.6 2.7"/>']};
const EXERC=['Caminhada','Musculação','Corrida','Alongamento','Bicicleta'],UN={min:'min',km:'km',kg:'kg',rep:'repetições'},PASSO={min:5,km:.5,kg:1,rep:1};
let abaS='exercicio';
const horaJa=()=>new Date().toTimeString().slice(0,5),listaH=x=>(x.horas||'').split(',').filter(Boolean),feitasDe=x=>x.dia===today()?(x.feitas||'').split(',').filter(Boolean):[],copos=x=>x.dia===today()?x.n||0:0;
const temNoDia=(x,s=today())=>s>=x.ini&&(!x.fim||s<=x.fim)&&(x.rep===7?(x.sem||'').includes(diaSem(s)):!((Date.parse(s)-Date.parse(x.ini))/864e5%(x.rep||1)));
const doses=(tp,w)=>saude.filter(x=>x.tipo===tp&&(!w||x.who===w)&&temNoDia(x)).flatMap(x=>listaH(x).map(h=>({x,h,ok:feitasDe(x).includes(h)}))).sort((a,b)=>a.h<b.h?-1:a.h>b.h?1:a.x.created-b.x.created);
const devendo=tp=>(tp?[tp]:['remedio','exercicio']).flatMap(t=>t==='agua'?[]:doses(t)).filter(d=>!d.ok&&d.h<=horaJa()&&(!me||d.x.who==='ab'||d.x.who===me)).length;
const abaSaude=()=>{const n=devendo();return `<a href="#saude" class="cs sd" data-k="gsd" ${view==='saude'?'aria-current="page"':''} aria-label="Saúde${n?', '+plu(n,'item para marcar','itens para marcar'):''}">${atletas()}<span>Saúde</span>${n?`<b>${n}</b>`:''}</a>`};
const repS=x=>x.rep===7?todaSemana(x.sem):x.rep===2?'dia sim, dia não':'todo dia',maiu=t=>t.replace(/^./,c=>c.toUpperCase()),br=n=>String(n).replace('.',',');
const linhaS=({x,h,ok})=>`<li class="${ok?'ok':''}"><button class="ck" data-k="sc${esc(x.id)}${h}" data-sc="${esc(x.id)}" data-h="${h}" aria-pressed="${ok}" aria-label="Marcar ${esc(x.title)}, ${h}">${CK}</button><button class="ed" data-k="se${esc(x.id)}${h}" data-se="${esc(x.id)}"><span>${esc(x.title)}</span><small>${!ok&&h<horaJa()?`<b class="late">${h}, ainda não marcado</b>`:h}${x.note?', '+esc(x.note):''}${x.aviso?'':', sem aviso'}</small></button></li>`;
const foraS=x=>`<li><button class="ed" data-k="sf${esc(x.id)}" data-se="${esc(x.id)}"><span>${esc(x.title)}</span><small>${x.fim&&x.fim<today()?'terminou '+when(x.fim):x.ini>today()?'começa '+when(x.ini):repS(x)}, ${listaH(x).join(', ')}</small></button></li>`;
// progresso: os dias feitos na semana, as semanas seguidas e a evolução até a meta
const segunda=s=>add(s,-((diaSem(s)+6)%7)),histDe=x=>(x.hist||'').split(',').filter(Boolean);
function seguidas(x){const w=new Set(histDe(x).map(semana));let n=0,k=semana(today());if(!w.has(k))k--;while(w.has(k)){n++;k--}return n}
function progresso(x){const h=new Set(histDe(x)),i=segunda(today()),sg=seguidas(x),un=UN[x.un],b=x.base||0,p=x.alvo&&x.alvo!==b?Math.min(100,Math.max(0,Math.round((x.med-b)/(x.alvo-b)*100))):0;
  return `<div class="prg"><div class="pdias" role="img" aria-label="Feito em ${[...h].filter(d=>d>=i).length} dias desta semana">${'STQQSSD'.split('').map((l,k)=>{const d=add(i,k);return `<i class="${h.has(d)?'sim':temNoDia(x,d)?'':'nao'}${d===today()?' hj':''}">${h.has(d)?'✓':l}</i>`}).join('')}</div><p class="soft">${x.total?plu(x.total,'treino feito','treinos feitos')+(sg>1?`, ${sg} semanas seguidas`:''):'O progresso aparece quando marcarem o primeiro treino.'}</p>${un?`<div class="evo"><button data-k="sm${esc(x.id)}" data-sp="${esc(x.id)}" data-q="-1" aria-label="Diminuir">−</button><p><b>${br(x.med)}</b> ${un}${x.med!==b?`<small>começou com ${br(b)}</small>`:''}</p><button data-k="sx${esc(x.id)}" data-sp="${esc(x.id)}" data-q="1" aria-label="Aumentar">+</button></div>${x.alvo?`<div class="barra"><i style="width:${p}%"></i></div><p class="soft">${p>=100?'Meta alcançada: ':'Meta: '}${br(x.alvo)} ${un}</p>`:''}`:''}</div>`}
function exerc(x){const h=temNoDia(x)?listaH(x).map(h=>({x,h,ok:feitasDe(x).includes(h)})):[];return `<div class="ex"><ul class="list">${h.length?h.map(linhaS).join(''):foraS(x)}</ul>${progresso(x)}</div>`}
function copo(n,meta,w){const p=Math.min(1,n/meta),y=106-88*p;return `<svg class="copo" viewBox="0 0 92 116" role="img" aria-label="${n} de ${meta} copos"><clipPath id="cp${w}"><path d="M12 10H80L72.5 102Q72 106 68 106H24Q20 106 19.5 102Z"/></clipPath><path d="M9 6H83L75 103Q74.5 110 68 110H24Q17.5 110 17 103Z" fill="var(--bg)" stroke="var(--copo)" stroke-width="4" stroke-linejoin="round"/>${n?`<g clip-path="url(#cp${w})"><path d="M0 ${y}Q23 ${y-5} 46 ${y}T92 ${y}V116H0Z" fill="#5fa8c4"/><path d="M0 ${y+5}Q23 ${y+10} 46 ${y+5}T92 ${y+5}V116H0Z" fill="#4a93b1"/></g>`:''}<path d="M22 22L25.5 66" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/></svg>`}
let avisoOk=true;
async function verAviso(){let ok=!!pc;if(!pc)try{ok=temAviso()&&Notification.permission==='granted'&&!!await assinatura()}catch{}if(ok!==avisoOk){avisoOk=ok;if(view==='saude')render()}}
const maisS=(tp,w,t)=>`<button class="mais" data-k="sn${tp}${w}" data-sn="${tp}" data-w="${w}">${t||TIPOS[tp][2]}</button>`;
function exercDe(w){const l=saude.filter(x=>x.tipo==='exercicio'&&x.who===w).sort((a,b)=>temNoDia(b)-temNoDia(a)||(a.horas<b.horas?-1:1));return l.map(exerc).join('')||`<p class="soft">${w==='ab'?'Escolham algo para fazer juntos. Os dois recebem o aviso na hora.':'Nenhum exercício ainda.'}</p>${w==='ab'?`<div class="ideas">${EXERC.map(e=>`<button data-si="${e}">${e}</button>`).join('')}</div>`:''}`}
function remedDe(w){const h=doses('remedio',w),o=saude.filter(x=>x.tipo==='remedio'&&x.who===w&&!temNoDia(x)).sort((a,b)=>a.created-b.created);return (h.length?`<ul class="list">${h.map(linhaS).join('')}</ul>`:`<p class="soft">${o.length?'Nada para hoje.':'Nenhum remédio ainda.'}</p>`)+(o.length?`<h4>Outros dias</h4><ul class="list">${o.map(foraS).join('')}</ul>`:'')}
const chamaS=w=>w===me?'':`<button class="beba" data-k="sb${w}" data-sb="${w}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 17V11a5.5 5.5 0 0 1 11 0v6l1.5 1.5h-14ZM10 21h4M12 3v2.5"/></svg>Beba agora, ${esc(nm(w))}!</button>`;
function aguaDe(w){const g=saude.find(x=>x.tipo==='agua'&&x.who===w);if(!g)return '<p class="soft">Escolha quantos copos por dia e de quanto em quanto tempo avisar.</p>'+maisS('agua',w)+chamaS(w);const n=copos(g),i=esc(g.id);
  return `<div class="agua">${copo(n,g.meta,w)}<div><p><b>${n}</b> de ${plu(g.meta,'copo','copos')}</p><p class="soft">${n>=g.meta?'Meta de hoje cumprida!':g.aviso?'Avisos das '+listaH(g)[0]+' às '+listaH(g).at(-1):'Sem avisos'}</p></div></div><div class="act"><button data-k="sam${w}" data-sa="${i}" data-q="-1" aria-label="Tirar um copo de ${esc(nm(w))}" ${n?'':'disabled'}>−</button><button class="go" data-k="sap${w}" data-sa="${i}" data-q="1" aria-label="Mais um copo para ${esc(nm(w))}">Mais um copo</button></div><button data-k="sae${w}" data-se="${i}">Mudar meta e avisos</button>`+chamaS(w)}
function pintarSaude(){const falta=['remedio','exercicio'].flatMap(t=>doses(t)).filter(d=>!d.ok).length,E=abaS==='exercicio';
  if(!$('s-rostos').innerHTML)$('s-rostos').innerHTML=atletas('grande');$('s-sub').textContent=failed||(falta?plu(falta,'item para hoje','itens para hoje'):saude.length?'Tudo em dia por hoje':'Vamos cuidar um do outro?');
  $('s-sem').hidden=avisoOk||!saude.some(x=>x.aviso);
  $('s-abas').innerHTML=Object.keys(TIPOS).map(t=>{const n=devendo(t);return `<a href="#saude-${t}" data-k="st${t}" ${t===abaS?'aria-current="true"':''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TIPOS[t][3]}</svg><span>${TIPOS[t][1]}</span>${n?`<b>${n}</b>`:''}</a>`}).join('');
  $('s-tudo').innerHTML=!ready?`<p class="empty">${esc(failed||'Abrindo…')}</p>`:(E?`<section class="sq jun"><div class="cab">${atletas()}<h3>Juntos</h3></div>${exercDe('ab')}${maisS('exercicio','ab','Adicionar para os dois')}</section>`:'')+ordem().map(w=>`<section class="sq"><div class="cab">${atleta(w)}<h3>${esc(nm(w))}</h3></div>${E?exercDe(w)+maisS('exercicio',w):abaS==='remedio'?remedDe(w)+maisS('remedio',w):aguaDe(w)}</section>`).join('')}
function marcarS(id,h){const x=saude.find(o=>o.id===id);if(!x)return;const f=feitasDe(x),l=f.includes(h)?f.filter(q=>q!==h):[...f,h].sort(),y={...x,dia:today(),feitas:l.join(',')};
  if(x.tipo==='exercicio'){const t=today(),a=histDe(x),tem=a.includes(t);if(l.length&&!tem){y.hist=[...a,t].slice(-60).join(',');y.total=(x.total||0)+1}else if(!l.length&&tem){y.hist=a.filter(d=>d!==t).join(',');y.total=Math.max(0,(x.total||1)-1)}}put('saude',y)}
function beber(id,q){const x=saude.find(o=>o.id===id);if(!x)return;const n=Math.min(99,Math.max(0,copos(x)+q));put('saude',{...x,dia:today(),n},q>0&&n===x.meta?'Meta de água de '+nm(x.who)+' cumprida!':'')}
async function chamarBeber(b,w){if(semDono()||b.disabled)return;const n=nm(w);b.disabled=true;try{const r=await api('beber',{who:me,dev}),j=await r.json();
  toast(r.status===429?`Você acabou de chamar ${n}. Espere ${plu(j.espere,'segundo','segundos')} para chamar de novo.`:!r.ok?j.erro||'Não deu para chamar agora. Tente de novo.':j.chegou?`Aviso enviado para ${n}.`:j.aparelhos?'O aviso não saiu. Tente de novo.':`${n} ainda não ligou os avisos no celular. O aviso só aparece no computador, se estiver ligado.`)}catch{toast('Sem internet. O aviso não foi enviado.')}finally{document.querySelector(`[data-sb="${w}"]`)?.removeAttribute('disabled');b.disabled=false}}
function evoluir(id,q){const x=saude.find(o=>o.id===id);if(!x)return;const m=Math.min(9999,Math.max(0,x.med+q*PASSO[x.un]));put('saude',{...x,med:m},x.alvo&&m>=x.alvo&&x.med<x.alvo&&x.alvo>x.base?'Meta alcançada!':'')}
let tipoS='remedio',dsS='';
const minutos=h=>Number(h.slice(0,2))*60+Number(h.slice(3)),relogio=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const horasAgua=()=>{const a=$('s-de').value,b=$('s-ate').value,l=[];if(a&&b)for(let m=minutos(a);m<=minutos(b);m+=Number($('s-cada').value))l.push(relogio(m));return l};
const campoH=v=>{const d=document.createElement('div');d.innerHTML='<input type="time" aria-label="Horário"><button type="button" class="lixo" aria-label="Tirar este horário">'+LIXO+'</button>';d.firstElementChild.value=v;$('s-horas').append(d)};
function verS(){const A=tipoS==='agua',R=tipoS==='remedio',L=$('s-aviso').checked;$('l-sn').hidden=$('l-snote').hidden=$('l-shoras').hidden=$('l-srep').hidden=$('l-sdatas').hidden=A;$('s-agua').hidden=!A;$('l-sdnv').hidden=!R||!L;$('l-sdisc').hidden=A||!L;$('s-receita').hidden=!R;$('l-sprog').hidden=A||R;$('l-salvo').hidden=$('l-smed').hidden=!$('s-un').value;
  $('l-ssem').hidden=A||$('s-rep').value!=='7';marcaDs('s-dias',dsS);const n=$('s-horas').children.length;$('s-horas').classList.toggle('uma',n===1);$('s-mais').hidden=n>=8;$('s-erro').textContent='';
  if(A){const l=horasAgua();$('s-quais').textContent=l.length?(l.length>1?'Os avisos chegam às ':'O aviso chega às ')+l.join(', ').replace(/, ([^,]*)$/,' e $1')+'. Param quando a meta for cumprida.':'O horário final precisa ser depois do inicial.'}}
function abrirS(x,tp,w,title=''){edit=x?.id||null;tipoS=x?.tipo||tp;const A=tipoS==='agua',R=tipoS==='remedio';$('dst').textContent=A?'Beber água':(x?'Editar ':'Novo ')+TIPOS[tipoS][0].toLowerCase();
  $('s-who').innerHTML=ordem().map(q=>`<option value="${q}">${esc(nm(q))}</option>`).join('')+(x&&tipoS!=='exercicio'?'':`<option value="ab">${tipoS==='exercicio'?'Nós dois, juntos':'Nós dois'}</option>`);$('s-who').value=x?.who||w;$('s-who').disabled=!!x&&A;
  $('s-title').value=x?.title||title;$('s-title').placeholder=R?'Nome do remédio':'Caminhada, musculação';$('s-note').value=x?.note||'';$('s-notel').textContent=R?'Quanto tomar':'Anotação';$('s-note').placeholder=R?'1 comprimido, depois do almoço':'Treino de pernas, na praça';
  $('s-horas').innerHTML='';if(!A)(x?listaH(x):['']).forEach(campoH);$('s-rep').value=x?.rep||1;dsS=x?.sem||'';$('s-ini').value=x?.ini||today();$('s-fim').value=x?.fim||'';$('s-aviso').checked=x?.aviso??true;$('s-dnv').checked=x?.dnv??true;$('s-disc').checked=!!x?.disc;
  $('s-un').value=x?.un||'';$('s-med').value=x?.un?x.med:'';$('s-alvo').value=x?.alvo||'';$('s-meta').value=x?.meta||8;$('s-de').value=A&&x?listaH(x)[0]:'08:00';$('s-ate').value=x?.ate||'20:00';$('s-cada').value=x?.cada||120;verS();$('ds').querySelector('.del').hidden=!x;$('ds').showModal()}
function proximoS(x){for(let i=0;i<9;i++){const s=add(x.ini>today()?x.ini:today(),i);if(temNoDia(x,s))for(const h of listaH(x))if(s>today()||h>horaJa())return when(s)+' às '+h}return ''}
$('s-dias').innerHTML=DS;$('s-dias').onclick=e=>{const d=e.target.closest('button')?.dataset.ds;if(d){dsS=trocaDs(dsS,d);verS()}};
for(const i of['s-rep','s-aviso','s-de','s-ate','s-cada','s-un'])$(i).onchange=verS;
$('s-mais').onclick=()=>{campoH('');verS();$('s-horas').lastElementChild.firstElementChild.focus()};$('s-horas').onclick=e=>{const b=e.target.closest('button');if(b){b.parentElement.remove();verS()}};
$('fs').onsubmit=e=>{e.preventDefault();const A=tipoS==='agua',X=tipoS==='exercicio',old=saude.find(x=>x.id===edit),rep=A?1:Number($('s-rep').value),erro=t=>{$('s-erro').textContent=t},n=i=>Math.min(9999,Math.max(0,Number($(i).value)||0));
  const horas=A?horasAgua():[...new Set([...$('s-horas').querySelectorAll('input')].map(i=>i.value).filter(Boolean))].sort(),title=A?'Água':$('s-title').value.trim(),un=X?$('s-un').value:'';
  if(!title)return erro('Escreva o nome.');if(!horas.length)return erro(A?'O horário final precisa ser depois do inicial.':'Coloque pelo menos um horário.');if(rep===7&&!dsS)return erro('Escolha pelo menos um dia da semana.');if(un&&!n('s-med'))return erro('Diga quanto faz hoje, para acompanhar o progresso.');
  const ini=A?old?.ini||today():$('s-ini').value||today(),fim=A?'':$('s-fim').value;if(fim&&fim<ini)return erro('O último dia precisa ser depois do primeiro.');if(!ready)return save();
  const w=$('s-who').value,d={tipo:tipoS,title,note:A?'':$('s-note').value.trim(),horas:horas.join(','),rep,sem:rep===7?dsS:'',ini,fim,aviso:$('s-aviso').checked,dnv:tipoS==='remedio'&&$('s-dnv').checked,disc:!A&&$('s-disc').checked,...(A?{meta:Math.min(30,Math.max(1,Math.round(Number($('s-meta').value))||8)),ate:$('s-ate').value,cada:Number($('s-cada').value)}:{}),...(X?{un,med:un?n('s-med'):0,alvo:un?n('s-alvo'):0,base:un?(old?.un===un?old.base:n('s-med')):0}:{})};
  // remédio e água "para nós dois" viram um para cada, porque cada um marca o seu
  const p=d.aviso&&proximoS(d),msg=p?'Salvo. Próximo aviso '+p+'.':'Salvo.';for(const q of w==='ab'&&!X?ordem():[w]){const a=old||(A&&saude.find(x=>x.tipo==='agua'&&x.who===q));put('saude',{...(a||{id:uid(),created:Date.now(),by:me}),...d,who:q},msg)}
  $('ds').close();if(d.aviso)verAviso()};
$('ds').querySelector('.del').onclick=()=>{const x=saude.find(o=>o.id===edit);$('ds').close();if(x)save('saude/'+x.id).then(ok=>ok&&toast(x.tipo==='agua'?'Avisos de água apagados.':TIPOS[x.tipo][0]+' apagado.',()=>save('saude/'+x.id,strip(x),true),10000))};
$('saude').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.sc)marcarS(d.sc,d.h);else if(d.se)abrirS(saude.find(x=>x.id===d.se));else if(d.sn)abrirS(null,d.sn,d.w);else if(d.si)abrirS(null,'exercicio','ab',d.si);else if(d.sb)chamarBeber(b,d.sb);else if(d.sa)beber(d.sa,Number(d.q));else if(d.sp)evoluir(d.sp,Number(d.q));else if(b.id==='s-liga')abrirAvisos()};
setInterval(()=>{if(!document.hidden&&saude.length&&!document.querySelector('dialog[open]')&&(view==='saude'||devendo()!==Number($('gente').querySelector('.sd b')?.textContent||0)))render()},3e4);

// ---------- lista de compras: a mesma para os dois, separada pelas partes do mercado ----------
const SACOLA='<path d="M5 8.5h14l1 12H4zM8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5M9 13l2 2 4-4"/>';
const SETORES=[['feira','Frutas e verduras','abacate abacaxi abobora abobrinha acelga agriao alface alho ameixa banana batata berinjela beterraba brocolis cebola cebolinha cenoura chuchu coentro couve espinafre fruta gengibre goiaba hortela kiwi laranja limao maca mamao mandioca manga maracuja melancia melao mexerica milho morango pepino pera pessego pimentao quiabo repolho rucula salsa salsinha tangerina tomate uva vagem verdura'],['carnes','Carnes e peixes','acem alcatra bacon bife calabresa camarao carne costela coxa file frango hamburguer linguica maminha patinho peito peixe picanha porco salmao salsicha sobrecoxa tilapia'],['padaria','Padaria','bisnaguinha bolo pao paes torrada'],['frios','Frios e laticínios','iogurte leite manteiga margarina mortadela mucarela mussarela ovo ovos parmesao peito-de-peru presunto queijo requeijao ricota'],['mercearia','Mercearia','acucar arroz atum aveia azeite azeitona biscoito bolacha cafe canela catchup cereal chocolate ervilha extrato farinha feijao fermento fuba gelatina geleia granola ketchup lentilha macarrao maionese massa mel molho mostarda oleo oregano pimenta pipoca polvilho sal sardinha tapioca tempero vinagre'],['bebidas','Bebidas','agua cerveja cha energetico refrigerante suco vinho'],['limpeza','Limpeza','alvejante amaciante bombril desinfetante detergente esponja lustra multiuso saco sabao vassoura'],['higiene','Higiene e farmácia','absorvente algodao barbeador condicionador cotonete creme curativo desodorante escova fio hidratante pasta protetor remedio sabonete shampoo xampu'],['outros','Outros','']];
const semAc=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const CERTOS=[['papel hig','higiene'],['papel toalha','limpeza'],['leite condensado','mercearia'],['leite de coco','mercearia'],['creme de leite','mercearia'],['peito de peru','frios'],['oleo de','mercearia'],['saco de lixo','limpeza'],['agua sanitaria','limpeza'],['sabao em','limpeza'],['batata palha','mercearia'],['pao de queijo','padaria'],['molho de','mercearia'],['milho de pipoca','mercearia'],['extrato de','mercearia'],['racao','outros'],['areia','outros']];
function setorDe(t){const s=semAc(t).trim(),ja=compras.find(c=>semAc(c.title)===s);if(ja)return ja.setor;const c=CERTOS.find(c=>s.startsWith(c[0]));if(c)return c[1];
  for(const p of s.split(/[^a-z]+/))for(const r of SETORES){const l=r[2].split(' ');if(p&&(l.includes(p)||l.includes(p.replace(/s$/,''))||l.includes(p.replace(/oes$/,'ao'))||l.includes(p.replace(/es$/,''))))return r[0]}return 'outros'}
// "leite, 2 kg de arroz, pão" vira três itens; a vírgula de "1,5 kg" não separa
function lerCompras(t){return t.split(/(?<!\d),|,(?!\d)|[;\n]/).map(p=>p.trim()).filter(Boolean).map(p=>{const m=/^(\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l|litros?|un|unidades?|cx|caixas?|pcts?|pacotes?|latas?|garrafas?|dz|d[uú]zias?|x)?)\s+(?:de\s+)?(\S.*)$/i.exec(p),n=(m?m[2]:p).trim().slice(0,80);return {title:n.replace(/^./,c=>c.toUpperCase()),qtd:m?m[1].trim().slice(0,30):''}})}
const naLista=()=>compras.filter(c=>!c.fora),faltam=()=>compras.filter(c=>!c.fora&&!c.done);
function porItem({title,qtd}){const s=semAc(title),a=compras.find(c=>semAc(c.title)===s);if(a&&!a.fora&&!a.done){if(qtd&&qtd!==a.qtd)put('compras',{...a,qtd});return false}
  put('compras',a?{...a,qtd,done:false,doneT:0,fora:false,created:Date.now(),by:me||a.by}:{id:uid(),title,qtd,setor:setorDe(title),done:false,fora:false,created:Date.now(),...(me?{by:me}:{})});return true}
const linhaC=c=>`<li class="${c.done?'ok':''}"><button class="ck" data-k="cc${esc(c.id)}" data-cc="${esc(c.id)}" aria-pressed="${c.done}" aria-label="Comprado: ${esc(c.title)}">${CK}</button><button class="ed" data-k="ce${esc(c.id)}" data-ce="${esc(c.id)}"><span>${esc(c.title)}</span>${c.qtd?`<small>${esc(c.qtd)}</small>`:''}</button><button class="lixo" data-k="cx${esc(c.id)}" data-cx="${esc(c.id)}" aria-label="Tirar ${esc(c.title)} da lista">${LIXO}</button></li>`;
function pintarCompras(){const f=faltam(),ok=naLista().filter(c=>c.done).sort((a,b)=>b.doneT-a.doneT),v=compras.filter(c=>c.fora).sort((a,b)=>b.doneT-a.doneT).slice(0,12);
  $('m-sub').textContent=failed||(!ready?'Abrindo a lista…':f.length?plu(f.length,'item para comprar','itens para comprar'):ok.length?'Tudo comprado!':'O que está faltando em casa?');
  $('m-lista').innerHTML=!ready?'':SETORES.map(r=>{const l=f.filter(c=>c.setor===r[0]).sort((a,b)=>a.created-b.created);return l.length?`<section><h3>${r[1]}</h3><ul class="list">${l.map(linhaC).join('')}</ul></section>`:''}).join('')||(ok.length?'':'<p class="empty">A lista está vazia. Escreva um item ou vários, separados por vírgula.</p>');
  $('m-ok').innerHTML=ok.length?`<div class="kt"><h3>Já no carrinho</h3><button data-k="klimpa" id="m-limpa">Limpar comprados</button></div><ul class="list">${ok.map(linhaC).join('')}</ul>`:'';
  $('m-velhos').innerHTML=v.length?`<h3>Comprar de novo</h3><div class="ideas">${v.map(c=>`<button data-k="cn${esc(c.id)}" data-cn="${esc(c.id)}">${esc(c.title)}</button>`).join('')}</div>`:''}
$('m-form').onsubmit=e=>{e.preventDefault();const l=lerCompras($('m-novo').value);if(!l.length)return $('m-novo').focus();if(!ready)return save();const n=l.filter(porItem).length;$('m-novo').value='';$('m-novo').focus();if(n<l.length)toast(l.length===1?l[0].title+' já está na lista.':'Alguns itens já estavam na lista.')};
$('compras').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,x=compras.find(c=>c.id===(d.cc||d.ce||d.cx||d.cn));
  if(b.id==='m-limpa'){const l=naLista().filter(c=>c.done);l.forEach(c=>put('compras',{...c,fora:true}));toast(plu(l.length,'item saiu da lista.','itens saíram da lista.'),()=>l.forEach(c=>put('compras',c)),10000)}
  else if(!x)return;else if(d.cc)put('compras',{...x,done:!x.done,doneT:x.done?0:Date.now()});else if(d.cn)porItem({title:x.title,qtd:x.qtd||''});else if(d.cx)tirarC(x);
  else{edit=x.id;$('m-title').value=x.title;$('m-qtd').value=x.qtd||'';$('m-setor').value=x.setor;$('dm').showModal()}};
function tirarC(x){save('compras/'+x.id).then(ok=>ok&&toast(x.title+' saiu da lista.',()=>save('compras/'+x.id,strip(x),true),10000))}
$('m-setor').innerHTML=SETORES.map(r=>`<option value="${r[0]}">${r[1]}</option>`).join('');
$('fm').onsubmit=e=>{e.preventDefault();const x=compras.find(c=>c.id===edit),title=$('m-title').value.trim();if(!title)return;if(x)put('compras',{...x,title,qtd:$('m-qtd').value.trim(),setor:$('m-setor').value});$('dm').close()};
$('dm').querySelector('.del').onclick=()=>{const x=compras.find(c=>c.id===edit);$('dm').close();if(x)tirarC(x)};

// ---------- individual: os cuidados de cada um. Só chegam aos aparelhos do dono e nunca viram notificação ----------
const CUIDAR=[['Beber água',1],['Protetor solar',1],['Cuidar da pele',1],['Alongar',1],['Hidratar o cabelo',7],['Fazer a barba',7],['Cortar as unhas',15],['Cortar o cabelo',30]];
let dsK='',lembrou=false,saiu=0;
function cuidei(id){const t=cuidados.find(x=>x.id===id);if(!t)return;const volta=()=>put('cuidados',t);if(t.done)return put('cuidados',{...t,done:false});
  if(t.rep>0){const ds=diasDe(t),due=ds?cairEm(ds,add(t.due>today()?t.due:today(),1)):add(today(),t.rep);return put('cuidados',{...t,due,lastDone:Date.now()},'Feito! Volta '+when(due)+'.',volta)}
  put('cuidados',{...t,done:true,lastDone:Date.now()},'Feito!',volta)}
function linhaK(t){const ok=!open(t),b=[];if(ok&&t.lastDone)b.push('feito '+when(iso(new Date(t.lastDone))));if(!t.done&&t.due&&days(t.due)>0)b.push((resting(t)?'volta ':'')+when(t.due));if(t.rep>0)b.push(repTxt(t));
  return `<li class="${ok?'ok':''}"><button class="ck" data-k="kc${esc(t.id)}" data-kt="${esc(t.id)}" aria-pressed="${ok}" aria-label="Marcar ${esc(t.title)}" ${resting(t)?'disabled':''}>${CK}</button><button class="ed" data-k="ke${esc(t.id)}" data-ke="${esc(t.id)}"><span>${esc(t.title)}</span><small>${esc(b.join(', '))}</small></button><button class="lixo" data-k="kl${esc(t.id)}" data-kd="${esc(t.id)}" aria-label="Apagar ${esc(t.title)}">${LIXO}</button></li>`}
function pintarIndividual(){const l=[...cuidados].sort(porPrazo),h=l.filter(agora),pr=l.filter(futura),rs=l.filter(resting),dn=l.filter(t=>t.done).slice(-20),bloco=(t,a)=>a.length?`<h3>${t}</h3><ul class="list">${a.map(linhaK).join('')}</ul>`:'',tem=new Set(l.filter(t=>!t.done).map(t=>t.title.toLowerCase()));
  $('i-rosto').innerHTML=me?CARA[tipoCara(me)]:'';$('i-novo').hidden=!me;$('i-sub').textContent=me?nm(me)+', só você vê esta lista. Os lembretes aparecem ao abrir o app.':'Diga quem usa este aparelho para ver os seus cuidados.';
  $('i-lista').innerHTML=!me?'<button class="go" data-kq="1">Escolher quem sou eu</button>':!ready?`<p class="empty">${esc(failed||'Abrindo…')}</p>`:(h.length?bloco('Para hoje',h):`<p class="empty">${l.length?'Nada para hoje.':'Adicione um cuidado ou toque em uma ideia abaixo.'}</p>`)+bloco('Próximos',pr)+bloco('Em dia',rs)+bloco('Feitos',dn)+`<h3>Ideias</h3><div class="ideas">${CUIDAR.filter(c=>!tem.has(c[0].toLowerCase())).map(c=>`<button data-ki="${esc(c[0])}">${esc(c[0])}, ${REP[c[1]]}</button>`).join('')}</div>`}
function lerK(){const old=cuidados.find(t=>t.id===edit),h=today(),rep=Number($('k-rep').value),sem=rep===7?dsK:'',ini=$('k-due').value;let due=ini||h;
  if(sem&&!(old&&old.due===ini&&diasDe(old)===sem)){let de=ini>h?ini:h;if(old?.lastDone&&old.due===ini)de=iso(new Date(old.lastDone))===h?add(h,1):h;due=cairEm(sem,de)}
  return{...(old||{id:uid(),dono:me,done:false,created:Date.now()}),title:$('k-title').value.trim(),rep,sem,due}}
function verK(){const s=$('k-rep').value==='7';$('l-ksem').hidden=!s;marcaDs('k-sem',dsK);$('k-duel').textContent=Number($('k-rep').value)?'A partir de':'Para quando';$('k-dica').textContent=''}
function abrirK(t,title='',rep=1){if(semDono())return;edit=t?.id||null;$('dkt').textContent=t?'Editar cuidado':'Novo cuidado';$('k-title').value=t?.title||title;$('k-rep').value=t?t.rep||0:rep;$('k-due').value=t?.due||'';dsK=t?diasDe(t):'';verK();$('dk').querySelector('.del').hidden=!t;$('dk').showModal()}
const apagarK=id=>{const t=cuidados.find(x=>x.id===id);if(t)save('cuidados/'+id).then(ok=>ok&&toast('Cuidado apagado.',()=>save('cuidados/'+id,strip(t),true),10000))};
$('k-sem').innerHTML=DS;$('k-sem').onclick=e=>{const d=e.target.closest('button')?.dataset.ds;if(d){dsK=trocaDs(dsK,d);verK()}};$('k-rep').onchange=()=>{if($('k-rep').value==='7'&&!dsK&&$('k-due').value)dsK=String(diaSem($('k-due').value));verK()};
$('i-novo').onclick=()=>abrirK();$('dk').querySelector('.del').onclick=()=>{$('dk').close();apagarK(edit)};
$('fk').onsubmit=e=>{e.preventDefault();if(!$('k-title').value.trim())return;if($('k-rep').value==='7'&&!dsK){$('k-dica').textContent='Escolha pelo menos um dia da semana.';return $('k-sem').firstElementChild.focus()}if(!ready)return save();const t=lerK();put('cuidados',t,t.due>today()?'Salvo. Começa '+when(t.due)+'.':'Salvo.');lembrou=true;$('dk').close()};
$('i-lista').onclick=$('lemb').onclick=e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;if(d.kt)cuidei(d.kt);else if(d.kd)apagarK(d.kd);else if(d.ke)abrirK(cuidados.find(t=>t.id===d.ke));else if(d.ki){abrirK(null,d.ki,CUIDAR.find(c=>c[0]===d.ki)[1]);$('k-rep').focus()}else if(d.kq)openCfg();else if(d.kf){$('lemb').hidden=true}};
// o lembrete é um cartão na tela, ao abrir o app. Volta a aparecer se o app ficou fechado por um tempo ou se o dia virou
function lembrarCuidados(){const l=me&&ready?cuidados.filter(agora).sort(porPrazo):[],c=$('lemb');
  if(!lembrou&&ready&&me&&!document.hidden&&!document.querySelector('dialog[open]')){lembrou=today();if(l.length&&view!=='individual')c.hidden=false}
  if(c.hidden)return;if(!l.length||view==='individual')return c.hidden=true;
  $('l-tit').textContent=nm(me)+', seus cuidados de hoje';$('l-lista').innerHTML=l.slice(0,5).map(t=>`<li><span>${esc(t.title)}</span><button data-k="lk${esc(t.id)}" data-kt="${esc(t.id)}" aria-label="Fiz: ${esc(t.title)}">Fiz</button></li>`).join('')+(l.length>5?`<li class="soft">e mais ${l.length-5}</li>`:'')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)saiu=Date.now();else if(Date.now()-saiu>12e5||(lembrou&&lembrou!==true&&lembrou!==today()))lembrou=false});

// ---------- agenda ----------
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const LEM={0:'lembrete na hora',10:'lembrete 10 min antes',30:'lembrete 30 min antes',60:'lembrete 1 h antes',120:'lembrete 2 h antes',1440:'lembrete 1 dia antes',10080:'lembrete 1 semana antes','-1':'sem lembrete'},REPE={semana:'toda semana',mes:'todo mês',ano:'todo ano'};
const dt=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},fimMes=d=>new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
function cai(e,s){if(s<e.date)return false;if(!e.rep)return s===e.date;const a=dt(e.date),b=dt(s);if(e.rep==='semana')return a.getDay()===b.getDay();
  return b.getDate()===Math.min(a.getDate(),fimMes(b))&&(e.rep==='mes'||a.getMonth()===b.getMonth())}
const hora=(a,b)=>(a.time||'').localeCompare(b.time||'')||(a.created||0)-(b.created||0);
function doDia(s){const h=today();return{ev:events.filter(e=>cai(e,s)).sort(hora),ta:tasks.map(t=>t.due===s?t:preve(t,s)).filter(Boolean).sort(hora),pl:plants.filter(p=>{const n=next(p);return n===s||(s===h&&n<h)}).sort(hora)}}
const porExtenso=s=>{const d=dt(s);return SEM[d.getDay()]+', '+d.getDate()+' de '+MES[d.getMonth()]+(s.slice(0,4)===today().slice(0,4)?'':' de '+s.slice(0,4))};
const linhaEv=(e,s)=>`<li><time>${esc(e.time)||'dia todo'}</time><button class="ed" data-k="v${esc(e.id)}${s}" data-ev="${esc(e.id)}"><span>${esc(e.title)}</span><small>${[esc(nm(e.who)),REPE[e.rep],LEM[e.lem],esc(e.note)].filter(Boolean).join(', ')}</small></button></li>`;
function pintarAgenda(){
  const h=today();dia=dia||h;mes=mes||dia.slice(0,7);const p=dt(mes+'-01'),n=fimMes(p),ini=add(mes+'-01',-p.getDay()),tot=Math.ceil((p.getDay()+n)/7)*7;
  $('g-mes').textContent=MES[p.getMonth()][0].toUpperCase()+MES[p.getMonth()].slice(1)+' '+p.getFullYear();
  $('g-gr').innerHTML=Array.from({length:tot},(_,i)=>{const s=add(ini,i),{ev,ta,pl}=doDia(s),q=[...ev.map(e=>['c',(e.time?e.time+' ':'')+e.title]),...pl.map(p=>['p','Regar '+p.name]),...ta.map(t=>['t'+(t.done?' f':''),t.title,t.who==='ab'?'':cara(t.who)])],v=q.length>3?q.slice(0,2):q;
    const rot=porExtenso(s)+(ev.length?', '+plu(ev.length,'compromisso','compromissos'):'')+(ta.length?', '+plu(ta.length,'tarefa','tarefas'):'')+(pl.length?', '+plu(pl.length,'rega','regas'):'');
    return `<button data-dia="${s}" data-k="d${s}" class="${s.slice(0,7)===mes?'':'fora'} ${s===h?'hj':''}" aria-pressed="${s===dia}" aria-label="${rot}"><i>${Number(s.slice(8))}</i><div>${v.map(x=>`<span class="${x[0]}">${x[2]||''}${esc(x[1])}</span>`).join('')}</div>${q.length>v.length?`<small>mais ${q.length-v.length}</small>`:''}</button>`}).join('');
  const x=porExtenso(dia),{ev,ta,pl}=doDia(dia);$('g-dia').textContent=(dia===h?'Hoje, ':dia===add(h,1)?'Amanhã, ':'')+(dia===h||dia===add(h,1)?x:x[0].toUpperCase()+x.slice(1));
  const prox=[];for(let i=1;i<=45&&prox.length<6;i++){const s=add(h,i);if(s!==dia)doDia(s).ev.forEach(e=>prox.length<6&&!prox.some(x=>x[1].id===e.id)&&prox.push([s,e]))}
  $('g-lista').innerHTML=(!ready?`<p class="empty">${esc(failed||'Abrindo a agenda…')}</p>`:ev.length+ta.length+pl.length?`<ul class="list">${ev.map(e=>linhaEv(e,dia)).join('')}${pl.map(p=>`<li><time>${esc(p.time||'09:00')}</time><button class="ed" data-k="q${esc(p.id)}" data-pl="${esc(p.id)}"><span>Regar ${esc(p.name)}</span><small>${esc(rn(p.room))}</small></button>${dia<=add(h,1)?`<button data-k="w${esc(p.id)}" data-wt="${esc(p.id)}">Reguei</button>`:''}</li>`).join('')}${ta.map(row).join('')}</ul>`:'<p class="empty">Nada marcado neste dia.</p>')
    +(prox.length?`<h3>Próximos compromissos</h3><ul class="list">${prox.map(([s,e])=>`<li><time>${s.slice(8)}/${s.slice(5,7)}</time><button class="ed" data-k="x${esc(e.id)}${s}" data-ev="${esc(e.id)}"><span>${esc(e.title)}</span><small>${SEM[dt(s).getDay()]}${e.time?' às '+esc(e.time):''}, ${esc(nm(e.who))}</small></button></li>`).join('')}</ul>`:'')}
const irMes=n=>{const d=dt(mes+'-01');d.setMonth(d.getMonth()+n);mes=iso(d).slice(0,7);dia=mes===today().slice(0,7)?today():mes+'-01';render()};
$('g-ant').onclick=()=>irMes(-1);$('g-prox').onclick=()=>irMes(1);$('g-hoje').onclick=()=>{dia=today();mes='';render()};
$('g-gr').onclick=e=>{const b=e.target.closest('button');if(!b)return;const ja=dia===b.dataset.dia;dia=b.dataset.dia;mes=dia.slice(0,7);render();if(ja&&ready&&!Object.values(doDia(dia)).flat().length)openEvent();else if(innerWidth<=860)$('g-dia').scrollIntoView({block:'nearest'})};
$('g-gr').onkeydown=e=>{const n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key],s=e.target.dataset?.dia;if(!n||!s)return;e.preventDefault();dia=add(s,n);mes=dia.slice(0,7);render();document.querySelector(`[data-k="d${dia}"]`)?.focus()};
function openEvent(e){edit=e?.id||null;$('det').textContent=e?'Editar compromisso':'Novo compromisso';$('e-title').value=e?.title||'';$('e-date').value=e?.date||dia||today();$('e-time').value=e?.time||'';$('e-who').value=e?.who||'ab';$('e-lem').value=e?.lem??60;$('e-rep').value=e?.rep||'';$('e-note').value=e?.note||'';$('de').querySelector('.del').hidden=!e;dica();$('de').showModal()}
function dica(){const d=$('e-date').value,l=Number($('e-lem').value),h=$('e-time').value;let t='';if(d&&l>=0){const[a,b]=(h||'09:00').split(':').map(Number),q=dt(d);q.setHours(a,b-l);
  t=q<Date.now()&&!$('e-rep').value?'O horário desse lembrete já passou. Escolha outro para ele tocar.':'O lembrete toca '+(q<Date.now()?'na próxima repetição':'em '+iso(q).slice(8)+'/'+iso(q).slice(5,7)+' às '+String(q.getHours()).padStart(2,'0')+':'+String(q.getMinutes()).padStart(2,'0'))+(h?'.':'. Sem horário marcado, ele conta a partir das 9h.')}$('e-dica').textContent=t}
for(const i of['e-date','e-time','e-lem','e-rep'])$(i).oninput=dica;
$('g-ev').onclick=()=>openEvent();$('g-ta').onclick=()=>openTask(null);
$('fe').onsubmit=e=>{e.preventDefault();const title=$('e-title').value.trim();if(!title)return;if(!ready)return save();
  put('events',{...(events.find(x=>x.id===edit)||{id:uid(),created:Date.now(),by:me}),title,date:$('e-date').value,time:$('e-time').value,who:$('e-who').value,lem:Number($('e-lem').value),rep:$('e-rep').value,note:$('e-note').value.trim()},'Compromisso salvo.');
  dia=$('e-date').value;mes=dia.slice(0,7);$('de').close();render()};
// ---------- a planta do casal, que cresce a cada rega no prazo ----------
const FASES=[[0,'Semente'],[1,'Brotinho','nascer o brotinho'],[4,'Mudinha de jiboia','virar mudinha'],[10,'Jiboia jovem','virar jiboia jovem'],[20,'Jiboia cheia','ficar cheia'],[35,'Jiboia pendente','os ramos descerem pelo vaso'],[50,'Cascata dourada','virar uma cascata dourada']],CICLO=70;
// a jiboia-dourada: primeiro as folhas de cima, depois os ramos que descem do vaso. Cada rega muda alguma coisa
const TUFO=[[1,-34,11,.36],[1,30,13,.4],[3,-4,18,.4],[4,-62,13,.42],[6,60,14,.44],[8,-24,23,.46],[9,22,25,.46],[11,-82,12,.42],[12,80,13,.42],[14,0,30,.48],[15,-48,22,.48],[17,46,23,.48],[19,-12,14,.44],[21,14,12,.42]];
// ramos: quando nasce, lado, largura do arco, comprimento, balanço. A direção vira aos poucos, como um galho mole
const RAMOS=[[10,1,30,96,.4],[14,-1,28,88,2.1],[20,1,18,84,3.6],[25,-1,17,94,5],[31,1,10,66,1.2],[36,-1,9,74,2.9]];
const suave=l=>l.reduce((d,p,i)=>{if(!i)return'M'+p.map(v=>v.toFixed(1)).join(' ');const a=l[i-2]||l[i-1],b=l[i-1],c=l[i+1]||p,f=(q,r,k)=>(q+r*k/6).toFixed(1);return d+`C${f(b[0],p[0]-a[0],1)} ${f(b[1],p[1]-a[1],1)} ${f(p[0],b[0]-c[0],1)} ${f(p[1],b[1]-c[1],1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`},'');
function ramo(lado,arco,L,bal){const l=[[60+lado*3,58]];let x=60+lado*3,y=58;for(let t=1;t<=L;t++){const cai=1-Math.exp(-Math.pow(t/arco,1.6)),ponta=Math.max(0,1-(L-t)/12),a=(38-126*cai+24*Math.sin(t/8.5+bal)*Math.min(1,t/22)+38*ponta*ponta)*Math.PI/180;x+=lado*Math.cos(a);y=Math.min(131,y-Math.sin(a));l.push([x,y])}return l}
function jiboia(n,chao=true){
  n=Math.min(n,CICLO);const uso=(k,x,y,a,s)=>`<use href="#jb${k}" x="-18" y="-8" width="36" height="44" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})rotate(${a.toFixed(0)})scale(${s.toFixed(2)})"/>`;
  const idade=(d,i)=>d<3?0:d<8?1:(i*7+3)%40<n-48?4:i%2?3:2,talo=(d,l,c='#7c9a3c')=>`<path d="${d}" stroke="${c}" stroke-width="${l}" fill="none" stroke-linecap="round"/>`;
  const banco='<ellipse cx="60" cy="136" rx="32" ry="3.5" fill="#0002"/><path d="M42 92 36 135M78 92 84 135" stroke="#7a4f2d" stroke-width="4.5" stroke-linecap="round"/><path d="M40 113H80" stroke="#94683f" stroke-width="3"/><rect x="33" y="88" width="54" height="6" rx="2.5" fill="#a5754a"/><path d="M33 92H87" stroke="#0002"/>';
  const vaso='<path d="M41 62H79L74 88H46Z" fill="#c46f43"/><path d="M66 62H79L74 88H67Z" fill="#0002"/><rect x="38" y="57" width="44" height="8" rx="2.5" fill="#d07d50"/>',terra='<ellipse cx="60" cy="58" rx="19" ry="3" fill="#5a3a20"/>';
  if(n<1)return (chao?banco:'')+vaso+terra+'<ellipse cx="60" cy="55.5" rx="4.6" ry="3.4" fill="#d8b98a"/><path d="M57.5 54.5q2.5-1.6 5 0" stroke="#94683f" fill="none"/>';
  let tras='',folhas='',frente='';
  TUFO.forEach(([ini,ang,alt,tam],i)=>{if(n<ini)return;const d=n-ini,g=Math.min(1,.5+d*.09),r=ang*Math.PI/180,x=60+Math.sin(r)*alt*g*1.25,y=57-Math.cos(r)*alt*g;tras+=talo(`M60 58C${(60+(x-60)*.1).toFixed(1)} ${(58-(58-y)*.6).toFixed(1)} ${(60+(x-60)*.55).toFixed(1)} ${(y-2).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`,1.2);folhas+=uso(idade(d,i),x,y,ang*1.3+180,tam*g)});
  RAMOS.forEach(([ini,lado,arco,max,bal],k)=>{if(n<ini)return;const L=Math.min(chao?max:arco+16,8+(n-ini)*2.6),l=ramo(lado,arco,L,bal);
    let f='';for(let j=0,t=13;t<=L-3;j++,t+=8){const d=(L-t)/2.6,[x,y]=l[Math.round(t)],v=j%2?1:-1,px=x-v*2.6,py=y+2.4;f=talo(`M${x.toFixed(1)} ${y.toFixed(1)}Q${(x-v*2.4).toFixed(1)} ${(y-.4).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`,.9)+uso(idade(d,j+k*9),px,py,v*(34+7*Math.sin(j*2.3+k)),Math.min(.43,.2+d*.028))+f}
    const [x,y]=l[l.length-1];frente+=`<g class="ramo" style="animation-delay:-${(k*1.7).toFixed(1)}s">`+talo(suave(l.filter((_,i)=>i%5===0||i===l.length-1)),1.4)+f+uso(0,x,y,lado*-26,.24)+'</g>'});
  return (chao?banco:'')+tras+vaso+terra+folhas+frente}
const planta=n=>n<10?'22 26 76 64':'0 0 120 90',quadro=n=>n<10?'30 22 60 70':n<20?'15 6 90 105':'0 0 120 140',ehJiboia=p=>/jiboia|epipremnum|pothos/.test(semAcento(p.name));
function desenho(n){
  const vaso='<ellipse cx="60" cy="136" rx="34" ry="4" fill="#0002"/><path d="M34 106H86L80 136H40Z" fill="#c46f43"/><path d="M68 106H86L80 136H70Z" fill="#0002"/><rect x="30" y="99" width="60" height="10" rx="3" fill="#d07d50"/><ellipse cx="60" cy="100" rx="26" ry="4" fill="#5a3a20"/>';
  if(n<1)return vaso+'<ellipse cx="60" cy="97" rx="6" ry="4.5" fill="#d8b98a"/><path d="M57 95.5q3-2 6 0" stroke="#94683f" fill="none"/>';
  const h=10+56*(1-Math.exp(-n/15)),P=t=>[60+Math.sin(t*3.2)*h*.06,100-h*t],pt=t=>P(t).map(v=>v.toFixed(1)).join(' ');
  const folha=(x,y,a,s,c)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})rotate(${a.toFixed(0)})scale(${s.toFixed(2)})"><path d="M0 0C-9-6-10-20 0-32 10-20 9-6 0 0Z" fill="${c}"/><path d="M0 0V-27" stroke="#0003" stroke-width="1.2"/></g>`;
  const cores=['#456a3f','#5c7f4b','#6d9457'],q=Math.min(20,2+Math.floor(n*.55));let f='',flor='';
  for(let i=0;i<q;i++){const t=q<3?.95:.16+.84*i/(q-1),[x,y]=P(t),l=i%2?1:-1,s=(.42+Math.min(.62,n/45))*(1.12-.45*t);f+=folha(x,y,l*(78-34*t),s,cores[i%3])}
  f+=folha(...P(1),4,.4+Math.min(.45,n/60),'#7fa765');
  const galhos=[[.92,-26,-14],[.78,30,-6],[.62,-34,4],[1,3,-22],[.5,34,10]],b=Math.min(5,n<35?0:1+Math.floor((n-35)/4)),fl=Math.min(5,n<50?0:1+Math.floor((n-50)/4));
  for(let i=0;i<b;i++){const[t,dx,dy]=galhos[i],[x,y]=P(t),X=x+dx,Y=y+dy;f+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${(x+dx*.6).toFixed(1)} ${y.toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}" stroke="#5c7f4b" stroke-width="2" fill="none"/>`;
    flor+=i<fl?`<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)})">${[0,72,144,216,288].map(a=>`<ellipse cy="-6" rx="4.2" ry="6" transform="rotate(${a})" fill="${i%2?'#e9a13b':'#d9624a'}"/>`).join('')}<circle r="3.4" fill="#f6d58a"/></g>`:`<ellipse cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" rx="3.6" ry="5" fill="#d9624a"/>`}
  return `<path d="M60 100Q${pt(.35)} ${pt(.6)}T${pt(1)}" stroke="#5c7f4b" stroke-width="${(2.2+Math.min(2.4,n/18)).toFixed(1)}" fill="none" stroke-linecap="round"/>${f}${flor}${vaso}`}
// a janela da descrição: a jiboia sai do vaso e se enrola na moldura, ora na frente, ora atrás. As folhas nunca chegam ao texto
const vista=cel=>`<svg class="vista" viewBox="${cel?'0 0 320 46':'0 0 120 200'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--sky)"/><stop offset="1" stop-color="var(--sky2)"/></linearGradient><rect width="320" height="200" fill="url(#ceu)"/>${cel?'<circle cx="236" cy="17" r="8" fill="#f6d58a"/><path d="M0 34Q60 14 120 28T230 24T320 26V46H0Z" fill="var(--hill)"/><path d="M0 40Q80 28 170 38T320 34V46H0Z" fill="#6b8c5d"/>':'<circle cx="80" cy="92" r="14" fill="#f6d58a"/><path d="M0 142Q30 112 66 132T120 122V200H0Z" fill="var(--hill)"/><path d="M0 170Q40 148 78 164T120 156V200H0Z" fill="#6b8c5d"/>'}</svg>`;
function contorno(x,y,w,h,r){const l=[],passo=2,reta=(x1,y1,x2,y2,nx,ny)=>{const c=Math.hypot(x2-x1,y2-y1);for(let t=0;t<c;t+=passo)l.push([x1+(x2-x1)*t/c,y1+(y2-y1)*t/c,nx,ny])},canto=(cx,cy,de)=>{for(let t=0;t<r*Math.PI/2;t+=passo){const a=de+t/r;l.push([cx+r*Math.cos(a),cy+r*Math.sin(a),Math.cos(a),Math.sin(a)])}},P=Math.PI;
  reta(x+r,y,x+w-r,y,0,-1);canto(x+w-r,y+r,-P/2);reta(x+w,y+r,x+w,y+h-r,1,0);canto(x+w-r,y+h-r,0);reta(x+w-r,y+h,x+r,y+h,0,1);canto(x+r,y+h-r,P/2);reta(x,y+h-r,x,y+r,-1,0);canto(x+r,y+r,P);return l}
let heraD='',plantaH='';
function hera(){
  const s=$('jardim'),o=$('hera'),j=s.querySelector('.jan'),v=s.querySelector('.pl');if(!j||!s.clientWidth)return;
  const n=(jardim.n||0)%CICLO,R=s.getBoundingClientRect(),a=j.getBoundingClientRect(),b=v.getBoundingClientRect(),cel=innerWidth<=700,e=cel?9:12,tam=cel?.44:.56,onda=cel?46:58,A=e/2+(cel?3:4),x=a.left-R.left+e/2,y=a.top-R.top+e/2,w=a.width-e,h=a.height-e,f=v=>v.toFixed(1);
  const vidro=s.querySelector('.vista'),q=vidro.clientWidth&&vidro.getBoundingClientRect();
  let moldura=`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="3" fill="none" stroke="#8a5a34" stroke-width="${e}"/><rect x="${f(x-e/2+1.5)}" y="${f(y-e/2+1.5)}" width="${f(w+e-3)}" height="${f(h+e-3)}" rx="3" fill="none" stroke="#a5754a" stroke-width="3"/><rect x="${f(x-e)}" y="${f(y+h+e/2-2)}" width="${f(w+2*e)}" height="${cel?8:10}" rx="3" fill="#a5754a"/><path d="M${f(x-e+2)} ${f(y+h+e/2+(cel?5:7))}h${f(w+2*e-4)}" stroke="#0002" stroke-width="2"/>`;
  if(q)moldura+=cel?`<path d="M${f(x)} ${f(q.bottom-R.top+3)}h${f(w)}" stroke="#8a5a34" stroke-width="6"/><path d="M${f(x+w/2)} ${f(y)}V${f(q.bottom-R.top)}" stroke="#8a5a34" stroke-width="5"/>`:`<path d="M${f(q.left-R.left-4)} ${f(y)}v${f(h)}" stroke="#8a5a34" stroke-width="8"/>`;
  const c=contorno(x,y,w,h,cel?12:16),N=c.length,perto=(px,py)=>c.reduce((m,p,i)=>Math.hypot(p[0]-px,p[1]-py)<Math.hypot(c[m][0]-px,c[m][1]-py)?i:m,0),vx=b.left-R.left,vy=b.top-R.top;
  // sai da terra, passa por cima da borda e chega à moldura já na direção em que vai seguir. No celular, o vaso fica em cima da janela
  const[qx,qy,qw]=(cel?planta(n):quadro(n)).split(' ').map(Number),esc1=b.width/qw,vaso=(px,py)=>[vx+(px-qx)*esc1,vy+(py-qy)*esc1],[ax,ay]=vaso(68,58),[bx0,by0]=vaso(cel?52:64,58),fy=y+h*.56,gy=y+h*.7;
  const saidas=cel?[[ax,ay,ax+17*esc1,ay-6,x+w*.5+30*esc1,y,1,3],[bx0,by0,bx0-17*esc1,by0-6,x+w*.5-30*esc1,y,-1,9]]:[[ax,ay,x-10,Math.max(ay,fy)+44,x,fy,1,3],[bx0,by0,x-14,gy-26,x,gy,-1,20]];
  let atras='',frente='',folhas='';
  for(const[sx,sy,px,py,fx,fy,dir,ini]of saidas){if(n<ini)continue;const i0=perto(fx,fy),D=Math.hypot(fx-sx,fy-sy),pts=[];
    for(let t=0;t<D;t+=2){const k=t/D,m=1-k;pts.push([m*m*sx+2*m*k*px+k*k*fx,m*m*sy+2*m*k*py+k*k*fy,0,-1,0])}
    const chega=pts.length,volta=Math.floor(N*(cel?.5:dir>0?.56:.42))-(cel?18:6);for(let i=0;i<volta;i++)pts.push([...c[(i0+dir*i+N*2)%N],1]);
    const L=Math.min(pts.length-1,Math.floor(pts.length*Math.pow((n-ini+1)/(66-ini),.9))),fase=i=>(i-chega)*2*2*Math.PI/onda,no=i=>{const[px,py,nx,ny,q]=pts[i],d=q?A*Math.sin(fase(i))*Math.min(1,(i-chega)/12):0;return[px+nx*d,py+ny*d]};
    const trecho=(l,at)=>{const d=`<path d="${suave(l)}" stroke="#7c9a3c" stroke-width="${cel?2.2:2.8}" fill="none" stroke-linecap="round"/>`;at?atras+=d:frente+=d};
    let l=[],at=false;for(let i=0;i<=L;i++){const z=pts[i][4]?Math.cos(fase(i))<0:false;if(z!==at&&l.length){l.push(no(i));trecho(l,at);l=[];at=z}if(i%4===0||i===L||!l.length)l.push(no(i))}if(l.length>1)trecho(l,at);
    // na moldura, as folhas saem dos pontos em que o ramo está mais para fora ou mais para dentro
    const lugares=[];for(let i=cel?6:10;i<chega-9;i+=cel?11:16)lugares.push(i);for(let i=chega+onda/8,k=0;i<L-2;i+=onda/4,k++){lugares.push(Math.round(i));if((L-i)*2>90+(k*53)%170)lugares.push(Math.round(i+onda/8)+.5)}  // nas partes mais antigas, mais folhas
    lugares.forEach((u,k)=>{const i=Math.floor(u),extra=u>i;if(i>=L-2)return;const[,,nx,ny,q]=pts[i],[X,Y]=no(i),lado=extra?(k%3?.45:-.2):q?Math.sign(Math.sin(fase(i))):k%2?1:-1,z=extra?(k%2?.9:-.9):k%4<2?.45:-.35;
      let dx=q?nx*lado*.9-ny*dir*z:lado*.7,dy=q?ny*lado*.9+nx*dir*z+.55:1;const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;const d=L-i,idade=d<14?0:d<34?1:(k*7+dir*3+43)%40<n-48?4:k%2?3:2,bx=X+dx*4,by=Y+dy*4;
      folhas+=`<path d="M${f(X)} ${f(Y)}L${f(bx)} ${f(by)}" stroke="#7c9a3c" stroke-width="1.6"/><use href="#jb${idade}" x="-18" y="-8" width="36" height="44" transform="translate(${f(bx)} ${f(by)})rotate(${(Math.atan2(-dx,dy)*180/Math.PI).toFixed(0)})scale(${(tam*Math.min(extra?.8:1,.42+d/70)).toFixed(2)})"/>`});
    const[X,Y]=no(L),[X0,Y0]=no(Math.max(0,L-4));folhas+=`<use href="#jb0" x="-18" y="-8" width="36" height="44" transform="translate(${f(X)} ${f(Y)})rotate(${(Math.atan2(-(X-X0),Y-Y0)*180/Math.PI).toFixed(0)})scale(${(tam*.5).toFixed(2)})"/>`}
  const d=atras+moldura+frente+folhas;o.setAttribute('viewBox',`0 0 ${f(R.width)} ${f(R.height)}`);if(heraD!==d)o.innerHTML=heraD=d}
new ResizeObserver(()=>hera()).observe($('jardim'));
let vistoN=null;
function pintarJardim(){
  const n=jardim.n||0,c=Math.floor(n/CICLO),r=n%CICLO,i=FASES.reduce((m,f,k)=>r>=f[0]?k:m,0),prox=FASES[i+1]?.[0]??CICLO,ini=FASES[i][0],cresceu=vistoN!==null&&n>vistoN;vistoN=n;
  const quem=[['a',jardim.a],['b',jardim.b]].filter(x=>x[1]).map(([w,q])=>esc(nm(w))+' '+Number(q)).join(', ');
  const cel=innerWidth<=700,html=`<div class="pl"><svg viewBox="${cel?planta(r):quadro(r)}" class="${cresceu?'cresceu':''}" role="img" aria-label="Planta do casal: ${FASES[i][1]}">${jiboia(r,!cel)}</svg></div><div class="jan"><div class="txt"><h3>${FASES[i][1]}</h3><p>${n?plu(n,'rega no prazo','regas no prazo')+(quem?' ('+quem+')':''):'A jiboia-dourada de vocês cresce a cada rega feita no prazo.'}</p>
  <div class="barra" role="progressbar" aria-valuemin="${ini}" aria-valuemax="${prox}" aria-valuenow="${r}" aria-label="Progresso até a próxima fase"><i style="width:${Math.max(4,(r-ini)/(prox-ini)*100).toFixed(0)}%"></i></div>
  <p>${prox-r===1?'Falta 1 rega':'Faltam '+(prox-r)+' regas'} para ${FASES[i+1]?.[2]||'completar e começar outra'}.${c?' '+plu(c,'planta completa','plantas completas')+' até agora.':''}</p></div>${vista(cel)}</div>`,s=$('jardim');
  if(plantaH!==html){s.querySelectorAll('.pl,.jan').forEach(e=>e.remove());s.insertAdjacentHTML('afterbegin',html);plantaH=html}hera()}
addEventListener('resize',()=>view==='plantas'&&pintarJardim());

// ---------- informações da planta ----------
let mexeu=false,vendo='',buscandoId='',erroFicha='';const tentou=new Set();
async function pedirGuia(d){const r=await fetch('/api/planta',{method:'POST',headers:{Authorization:'Bearer '+codigo,'Content-Type':'application/json'},body:JSON.stringify(d),signal:AbortSignal.timeout(90000)});const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.erro||'A busca não respondeu. Tente de novo.');return j}
const calor=()=>{const m=new Date().getMonth();return m>=9||m<=2},prazoDe=g=>calor()?g.dias:g.frio||g.dias,semRede=e=>/fetch|network|abort|timed|timeout/i.test(e.name+' '+e.message);
async function buscarGuia(id,denovo){const p=plants.find(x=>x.id===id);if(!p||buscandoId)return;tentou.add(id);buscandoId=id;erroFicha='';if(vendo===id)pintarFicha();
  try{const g=await pedirGuia({nome:p.name,id,denovo:!!denovo});if(g.origem==='falhou')erroFicha='A busca não conseguiu montar o resumo agora. Tente de novo em alguns minutos.';await sincronizar()}catch(e){erroFicha=semRede(e)?'Sem resposta da internet. Tente de novo daqui a pouco.':e.message}
  buscandoId='';if(vendo===id)pintarFicha();else if(vendo&&!guias[vendo]&&!tentou.has(vendo))buscarGuia(vendo)}
function verPlanta(id){vendo=id;erroFicha='';pintarFicha();$('dg').showModal();$('dg').scrollTop=0;if(!guias[id]&&!fora)buscarGuia(id)}
$('dg').onclose=()=>vendo='';
function pintarFicha(){const p=plants.find(x=>x.id===vendo);if(!p)return $('dg').open&&$('dg').close();const g=guias[p.id],d=days(next(p)),i=$('g-foto'),buscando=buscandoId===p.id;
  const temFoto=!!g?.foto&&/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(g.foto);i.onerror=()=>i.hidden=true;if(temFoto){if(i.src!==g.foto){i.hidden=false;i.src=g.foto}i.alt='Foto de '+(g.cient||p.name)}else{i.hidden=true;i.removeAttribute('src')}
  const itens=g?[['Melhor lugar',g.lugar],['Luz',g.luz],['Terra',g.terra],['Adubo',g.adubo],['Rega',[g.rega,g.dias?`Em média, a cada ${plu(g.dias,'dia','dias')} no calor${g.frio&&g.frio!==g.dias?` e ${g.frio} no frio`:''}.`:''].filter(Boolean).join(' ')],['Cuidado importante',g.cuidados],['Crianças e animais',g.perigo]].filter(x=>x[1]):[],s=g&&prazoDe(g);
  const nota=!g?'':g.origem==='guia'?'Guia do próprio aplicativo. O prazo muda com o vaso, o clima e a luz da casa: na dúvida, sinta a terra com o dedo.':g.origem==='ia'?'Resumo feito por inteligência artificial'+(g.fontes?.length?' com base na Wikipédia':'')+'. Pode ter erros: em caso de dúvida, confira, principalmente se a planta é tóxica.':g.origem==='wiki'?'Encontrei a planta, mas não os cuidados. Defina o prazo de rega em Editar.':'';
  $('g-c').innerHTML=`<div><h3 id="g-nome">${esc(p.name)}</h3>${g?.cient?`<p class="soft"><i>${esc(g.cient)}</i></p>`:''}</div>
  <div class="prox"><b>${d<0?'Rega atrasada: era '+esc(when(next(p))):'Próxima rega: '+esc(when(next(p))+asH(p))}</b>A cada ${plu(Number(p.every),'dia','dias')}, ${esc(rn(p.room))}. ${p.bom?plu(p.bom,'rega no prazo','regas no prazo')+'.':''}${p.note?'<br>'+esc(p.note):''}
  ${p.hist?.length?`<ul class="hist" aria-label="Últimas regas">${p.hist.slice(0,6).map(h=>`<li class="${h.ok?'ok':''}">${esc(h.d.slice(8)+'/'+h.d.slice(5,7))}${h.w?' '+esc(nm(h.w)):''}${h.ok?', no prazo':''}</li>`).join('')}</ul>`:''}</div>
  <div class="act" style="justify-content:flex-start"><button class="go" data-f="regar">Reguei</button><button data-f="editar">Editar</button><button data-f="fechar">Fechar</button></div>
  ${s&&s!==Number(p.every)?`<button data-f="prazo">Usar o prazo sugerido: a cada ${plu(s,'dia','dias')}</button>`:''}
  ${buscando?'<p role="status">Buscando informações sobre a planta…</p>':erroFicha?`<p role="status">${esc(erroFicha)}</p>`:g?.origem==='nada'?'<p>Não encontrei uma planta com esse nome. Em Editar, confira o nome ou use o científico.</p>':!g?`<p class="soft">${fora?'Sem internet agora. As informações aparecem quando a conexão voltar.':'Ainda sem informações desta planta.'}</p>`:''}
  ${g?.resumo?`<p>${esc(g.resumo)}</p>`:''}${itens.length?`<dl>${itens.map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>`:''}
  ${nota?`<p class="soft fontes">${nota}</p>`:''}${g?.fontes?.length?`<p class="fontes">Fonte${temFoto?' e foto':''}: ${g.fontes.filter(f=>/^https:\/\/(pt|en)\.wikipedia\.org\//.test(f.u)).map(f=>`<a href="${esc(f.u)}" target="_blank" rel="noopener noreferrer">${esc(f.t)}</a>`).join(', ')}</p>`:''}
  ${!buscando&&!fora?`<div class="act" style="justify-content:flex-start"><button data-f="buscar">${g?'Buscar de novo':'Buscar informações'}</button></div>`:''}`}
$('g-c').onclick=e=>{const f=e.target.closest('button')?.dataset.f,p=plants.find(x=>x.id===vendo);if(!f||!p)return;
  if(f==='fechar')$('dg').close();else if(f==='regar')water(p.id);else if(f==='buscar')buscarGuia(p.id,1);
  else if(f==='editar'){$('dg').close();openPlant(p)}else if(f==='prazo'){const q={...p,every:prazoDe(guias[p.id])};put('plants',q,'Prazo mudado. Próxima rega: '+when(next(q))+asH(q)+'.',()=>put('plants',p))}};
$('p-every').addEventListener('input',()=>mexeu=true);
$('p-busca').onclick=async()=>{const nome=$('p-name').value.trim(),b=$('p-busca'),i=$('p-info');if(!nome)return $('p-name').focus();b.disabled=true;i.textContent='Buscando “'+nome+'”…';
  try{const g=await pedirGuia({nome}),d=prazoDe(g);i.textContent=g.origem==='nada'?'Não encontrei uma planta com esse nome. Confira ou use o nome científico. Você pode salvar mesmo assim.':g.origem==='falhou'?'A busca não respondeu agora. Salve assim mesmo e tente de novo depois.':'Encontrei: '+g.nome+(g.cient?' ('+g.cient+')':'')+'.'+(d?' Regar a cada '+plu(d,'dia','dias')+(calor()?' no calor.':' no frio.'):'')+' Os cuidados completos ficam na ficha da planta.';
    if(d&&!mexeu)$('p-every').value=d}catch(e){i.textContent=semRede(e)?'Sem internet agora. Salve assim mesmo: a busca é feita depois.':e.message}b.disabled=false};
// plantas cadastradas antes de a busca existir ganham a ficha aos poucos
setInterval(()=>{if(document.hidden||fora||!ready||document.querySelector('dialog[open]'))return;const p=plants.find(x=>!guias[x.id]&&!tentou.has(x.id));if(p)buscarGuia(p.id)},7000);
function openTask(t,title='',pre={}){edit=t?.id||null;$('dtt').textContent=t?'Editar tarefa':'Nova tarefa';$('t-title').value=t?t.title:title;$('t-room').value=t?t.room:view==='agenda'?'geral':view[1]==='-'?$('qr').value:view;$('t-time').value=t?.time||'';const x=t||{rep:novo.sem?7:pre.rep||0,sem:novo.sem,due:novo.due||(view==='agenda'?dia:''),who:novoDe,rev:novo.rev};$('t-due').value=x.due||'';$('t-rep').value=x.rep||0;dsT=x.rep===7?x.sem||(t||x.due?diasDe(x):''):'';donos();$('t-who').value=(x.rep>0&&x.rev&&x.who!=='ab'?'r':'')+x.who;verTarefa();$('dt').querySelector('.del').hidden=!t;$('dt').showModal()}
function openPlant(p){edit=p?.id||null;$('dpt').textContent=p?'Editar planta':'Nova planta';$('p-name').value=p?.name||'';$('p-room').value=p?.room||'sala';$('p-every').value=p?.every||7;$('p-last').value=p?.last||today();$('p-time').value=p?.time||'09:00';$('p-info').textContent='';mexeu=!!p;$('p-note').value=p?.note||'';$('dp').querySelector('.del').hidden=!p;$('dp').showModal()}
function openCfg(){eu();$('c-a').value=nm('a');$('c-b').value=nm('b');$('c-me').value=me;$('dc').showModal()}

// ---------- quando: na janela da tarefa e no botão ao lado de Adicionar ----------
let dsT='';$('t-sem').innerHTML=$('qds').innerHTML=DS;
function lerTarefa(){const old=tasks.find(t=>t.id===edit),h=today(),v=$('t-who').value,rev=v[0]==='r',rep=Number($('t-rep').value),sem=rep===7?dsT:'',time=$('t-time').value,ini=$('t-due').value;let due=ini||(rep||time?h:'');
  if(sem&&!(old&&old.due===ini&&diasDe(old)===sem)){let de=ini>h?ini:h;if(old?.lastDone&&old.due===ini)de=iso(new Date(old.lastDone))===h?add(h,1):h;due=cairEm(sem,de)}
  return{...(old||newTask('',view)),title:$('t-title').value.trim(),room:$('t-room').value,who:rev?v.slice(1):v,rep,rev,sem,time,due}}
function verTarefa(){const s=Number($('t-rep').value)===7,d=$('t-dica');$('l-sem').hidden=!s;marcaDs('t-sem',dsT);$('t-duel').textContent=s?'A partir de':'Para quando';d.className='soft';
  if(!s){d.textContent='';return}if(!dsT){d.textContent='Escolha pelo menos um dia da semana.';return}
  const t=lerTarefa(),l=[];for(let q=t.due;l.length<4;q=cairEm(dsT,add(q,1)))l.push(q.slice(8)+'/'+q.slice(5,7)+(t.rev?' '+nm(vezDe(t,q)):''));
  d.textContent=todaSemana(dsT).replace(/^./,c=>c.toUpperCase())+(t.rev||t.who==='ab'?'':', com '+nm(t.who))+'. No calendário: '+l.join(', ')+' e assim por diante.'}
$('t-sem').onclick=e=>{const d=e.target.closest('button')?.dataset.ds;if(d){dsT=trocaDs(dsT,d);verTarefa()}};
$('t-rep').onchange=()=>{if($('t-rep').value==='7'&&!dsT&&$('t-due').value)dsT=String(diaSem($('t-due').value));donos();verTarefa()};
$('t-who').onchange=$('t-due').onchange=verTarefa;
const verNovo=()=>{marcaDs('qds',novo.sem);$('qdd').value=novo.due;$('qdp').querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',!novo.sem&&(b.dataset.q?novo.due===add(today(),Number(b.dataset.q)):!novo.due)));pintarGente()};
$('qd').onclick=()=>{verNovo();$('qdp').showPopover();junto($('qdp'),$('qd'))};$('qdok').onclick=()=>{$('qdp').hidePopover();$('q').focus()};
$('qdd').onchange=()=>{novo={due:$('qdd').value,sem:'',rev:false};verNovo()};
$('qdp').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.ds){const sem=trocaDs(novo.sem,d.ds);novo={due:'',sem,rev:!!sem&&novo.rev};verNovo()}else if(d.q!==undefined){novo={due:d.q?add(today(),Number(d.q)):'',sem:'',rev:false};verNovo();$('qdp').hidePopover();$('q').focus()}};

$('quick').onsubmit=e=>{e.preventDefault();const v=$('q').value.trim();if(!v)return $('q').focus();if(!ready)return save();$('q').value='';const n=novo,due=n.sem?cairEm(n.sem,today()):n.due,x={who:novoDe,due,...(n.sem?{rep:7,sem:n.sem,rev:n.rev&&novoDe!=='ab'}:{})};novo={due:'',sem:'',rev:false};
  put('tasks',newTask(v,view[1]==='-'?$('qr').value:view,x),due&&'Agendada: '+(n.sem?todaSemana(n.sem)+', a partir de ':'')+when(due)+', com '+(novoDe==='ab'?'vocês dois':nm(novoDe))+(x.rev?', revezando por semana':'')+'.')};
$('mais').onclick=()=>{openTask(null,$('q').value.trim());$('q').value='';novo={due:'',sem:'',rev:false};pintarGente()};
$('esc').onclick=e=>{const w=e.target.closest('button')?.dataset.w;if(!w)return;$('esc').hidePopover();aoEscolher?.(w)};
$('esc').onkeydown=e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();const l=[...$('esc').querySelectorAll('button')],i=l.indexOf(document.activeElement);l[(i+(e.key==='ArrowDown'?1:-1)+l.length)%l.length].focus()};
$('qw').onclick=()=>abrirEscolha($('qw'),novoDe,novo.sem?novo.rev&&novoDe!=='ab':null,w=>{if(w==='rev'){novo.rev=!(novo.rev&&novoDe!=='ab');if(novo.rev&&novoDe==='ab')novoDe=me||ordem()[0]}else novoDe=w;pintarGente();$('q').focus()},true);
$('qr').innerHTML='<option value="geral">Sem cômodo</option>'+$('p-room').innerHTML;
$('novap').onclick=()=>openPlant();$('cfg').onclick=openCfg;$('filtro').onchange=render;
$('lista').onclick=$('g-lista').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.del)apagar(d.del);else if(d.who)trocarDono(b,d.who);else if(d.tog)toggle(d.tog);else if(d.ed)openTask(tasks.find(t=>t.id===d.ed));else if(d.pl)verPlanta(d.pl);else if(d.wt)water(d.wt);else if(d.ev)openEvent(events.find(x=>x.id===d.ev));
  else if(d.idea){const i=ROOMS.find(r=>r[0]===view)[3].find(x=>x[0]===d.idea);openTask(null,i[0],{rep:i[1]});$('t-rep').focus();novo={due:'',sem:'',rev:false};pintarGente()}};
document.querySelectorAll('dialog .x').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('ft').onsubmit=e=>{e.preventDefault();const title=$('t-title').value.trim();if(!title)return;if(!ready)return save();
  if($('t-rep').value==='7'&&!dsT){$('t-dica').className='erro';return $('t-sem').firstElementChild.focus()}
  const t=lerTarefa();put('tasks',t,t.sem&&t.due>today()?'Agendada: '+todaSemana(t.sem)+', a partir de '+when(t.due)+'.':'Tarefa salva.');$('dt').close()};
$('fp').onsubmit=e=>{e.preventDefault();const name=$('p-name').value.trim();if(!name)return;if(!ready)return save();
  const old=plants.find(p=>p.id===edit),p={...(old||{id:uid()}),name,room:$('p-room').value,every:Number($('p-every').value),time:$('p-time').value,last:$('p-last').value,note:$('p-note').value.trim()};
  put('plants',p,'Planta salva. Próxima rega: '+when(next(p))+asH(p)+'.');if(!old||old.name!==name)setTimeout(()=>buscarGuia(p.id),900);$('dp').close()};
$('fc').onsubmit=async e=>{e.preventDefault();const a=$('c-a').value.trim(),b=$('c-b').value.trim();if(!a||!b)return;
  const antes=me;me=$('c-me').value;try{localStorage.setItem('eu',me)}catch{}
  if(antes!==me&&base){base={...base,v:-1,docs:Object.fromEntries(Object.entries(base.docs||{}).filter(([p])=>!PESSOAL.test(p)))};LS.por('base',base);mostrar()}  // trocou de pessoa: os cuidados da outra saem deste aparelho
  if((names?.a===a&&names?.b===b)||await save('config/casa',{a,b})){$('dc').close();aoTrocarNome()}};
const del=(dlg,col,list,msg)=>$(dlg).querySelector('.del').onclick=async()=>{const o=list().find(x=>x.id===edit);$(dlg).close();if(o&&await save(col+'/'+o.id))toast(msg,()=>save(col+'/'+o.id,strip(o),true),10000)};
$('dt').querySelector('.del').onclick=()=>{$('dt').close();apagar(edit)};del('de','events',()=>events,'Compromisso apagado.');del('dp','plants',()=>plants,'Planta apagada.');

function route(){receber();const h=location.hash.slice(1),sd=/^saude(?:-(exercicio|remedio|agua))?$/.exec(h);if(sd?.[1])abaS=sd[1];const v=sd?'saude':h==='agenda'||h==='compras'||h==='casal'||h==='individual'||h==='p-a'||h==='p-b'||ALL.some(r=>r[0]===h)?h:'inicio',ch=v!==view;view=v;if(v==='saude')verAviso();if(ch)novoDe=v[1]==='-'?v[2]:'ab';render();if(ch){scrollTo(0,0)}abrirMenu(false)}
// ---------- menu da plantinha ----------
function abrirMenu(sim,foco){const m=$('menu');if(m.hidden===!sim)return;m.hidden=!sim;$('mn').setAttribute('aria-expanded',!!sim);if(sim&&foco)(m.querySelector('[aria-current]')||m.querySelector('a')).focus()}
$('mn').onclick=e=>abrirMenu($('menu').hidden,e.detail===0);
$('menu').onclick=e=>{if(e.target.closest('a'))abrirMenu(false)};
addEventListener('pointerdown',e=>{if(!$('menu').hidden&&!e.target.closest('#menu,#mn'))abrirMenu(false)});
addEventListener('keydown',e=>{if($('menu').hidden)return;if(e.key==='Escape'){abrirMenu(false);$('mn').focus()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const l=[...$('menu').querySelectorAll('a')],i=l.indexOf(document.activeElement);l[(i+(e.key==='ArrowDown'?1:-1)+l.length)%l.length].focus()}});
addEventListener('hashchange',route);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
const LS={ler(k,p){try{return JSON.parse(localStorage.getItem(k))??p}catch{return p}},por(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let codigo=LS.ler('codigo',''),base=LS.ler('base',null),fora=false,ocupado=false,denovo=false,ws=null,pedido=null;
let dev=LS.ler('dev','')||uid()+uid(),pc=LS.ler('pc',0);LS.por('dev',dev);  // pc: aberto pelo programa do computador, que cuida dos avisos
// o link de convite traz o código depois do #, que o navegador não envia a nenhum servidor
function receber(){const m=/^#c=([\w-]{20,80})(?:&d=([\w-]{8,60}))?$/.exec(location.hash);if(!m)return;history.replaceState(null,'','/');
  if(m[2]){dev=m[2];pc=1;LS.por('dev',dev);LS.por('pc',1)}
  if(m[1]!==codigo){codigo=m[1];LS.por('codigo',codigo);failed='';if(ws)ws.close();setTimeout(()=>{sincronizar();abrirWs()})}}
const PESSOAL=/^cuidados\//;
const filaDe=()=>LS.ler('fila',[]);
function aplicarOp(docs,o){if(o.patch===null)delete docs[o.path];else if(docs[o.path]||o.novo){const d={...docs[o.path]};for(const[k,v]of Object.entries(o.patch))if(v===null)delete d[k];else d[k]=v;docs[o.path]=d}}
function visao(){const docs={...base?.docs};filaDe().forEach(o=>aplicarOp(docs,o));return docs}
function mostrar(){const docs=visao();tasks=[];plants=[];events=[];desejos=[];cuidados=[];saude=[];compras=[];guias={};jardim=docs['config/jardim']||{};names=docs['config/casa']||null;
  for(const[p,d]of Object.entries(docs)){const[c,id]=p.split('/');if(c==='tasks')tasks.push(rolar({...d,id}));else if(c==='plants'&&/^\d{4}-\d\d-\d\d$/.test(d.last))plants.push({...d,id});else if(c==='events'&&/^\d{4}-\d\d-\d\d$/.test(d.date))events.push({...d,id});else if(c==='desejos')desejos.push({...d,id});else if(c==='cuidados'&&me&&d.dono===me)cuidados.push(rolar({...d,id}));else if(c==='saude'&&d.horas)saude.push({...d,id});else if(c==='compras')compras.push({...d,id});else if(c==='guias')guias[id]=d}
  ready=!!base&&!!codigo;if(ready&&!failed.startsWith('Este aparelho'))failed='';people();render();
  const n=filaDe().length,s=$('st');s.hidden=!(fora&&ready);s.textContent=n?'Sem internet. '+plu(n,'mudança guardada','mudanças guardadas')+' para enviar quando a conexão voltar.':'Sem internet. Mostrando a última lista recebida.'}
function anotar(path,data,volta){const antes=visao()[path];let patch=null;
  if(data){patch={};for(const k in data)if(!antes||antes[k]!==data[k])patch[k]=data[k];if(antes)for(const k in antes)if(!(k in data))patch[k]=null;if(antes&&!Object.keys(patch).length)return}
  LS.por('fila',[...filaDe(),{id:uid()+uid(),path,patch,...(antes||!data?{}:{novo:true}),...(volta?{volta:true}:{}),...(PESSOAL.test(path)?{who:me}:{})}]);mostrar();sincronizar()}
db={doc:path=>({set:async(d,volta)=>anotar(path,d,volta),delete:async()=>anotar(path,null)})};
const api=(rota,d)=>fetch('/api/'+rota,{method:'POST',headers:{Authorization:'Bearer '+codigo,'Content-Type':'application/json'},body:typeof d==='string'?d:JSON.stringify(d),signal:AbortSignal.timeout(20000)});
async function sincronizar(){
  if(!codigo){failed='Este aparelho ainda não entrou. Abra o link de convite da casa.';return mostrar()}
  if(ocupado){denovo=true;return}ocupado=true;
  const ops=filaDe().slice(0,150),corpo=JSON.stringify({dev,who:me,v:base?.v,ops});
  try{const r=await api('sync',corpo);
    if(r.status===401){failed='Este aparelho perdeu o acesso. Abra o link de convite novo.';base=null;LS.por('base',null)}
    else if(!r.ok)throw Error(r.status);
    else{const d=await r.json(),idos=new Set(ops.map(o=>o.id));if(d.docs){base=d;LS.por('base',base)}LS.por('fila',filaDe().filter(o=>!idos.has(o.id)));
      fora=false;failed='';if(filaDe().length)denovo=true;boasVindas()}
  }catch{fora=true;if(!base)failed='Sem internet. Tente de novo quando a conexão voltar.';if(ops.length)guardarParaDepois(corpo)}
  ocupado=false;mostrar();if(denovo){denovo=false;if(!fora&&codigo)sincronizar()}}
// se a pessoa fechar o app sem internet, o Android envia a fila sozinho quando a conexão voltar
async function guardarParaDepois(corpo){try{const r=await navigator.serviceWorker.ready;await(await caches.open('fila')).put('/fila',new Response(JSON.stringify({codigo,corpo})));await r.sync.register('fila')}catch{}}
function abrirWs(){if(!codigo||document.hidden||(ws&&ws.readyState<2))return;
  const w=ws=new WebSocket('wss://'.replace('wss',location.protocol==='https:'?'wss':'ws')+location.host+'/api/ws',['casa',codigo]);let vivo=true;
  const t=setInterval(()=>{if(!vivo)return w.close();vivo=false;try{w.send('ping')}catch{}},40000);
  w.onmessage=e=>{vivo=true;if(e.data!=='pong'&&Number(e.data)!==base?.v)sincronizar()};
  w.onclose=()=>{clearInterval(t);if(ws===w){ws=null;setTimeout(abrirWs,8000)}}}
const acordar=()=>{if(!document.hidden){sincronizar();abrirWs()}};
addEventListener('online',acordar);document.addEventListener('visibilitychange',acordar);addEventListener('offline',()=>{fora=true;mostrar()});
setInterval(()=>{if(!document.hidden&&(fora||!ws))acordar()},20000);
addEventListener('storage',e=>{if(e.key==='base'||e.key==='fila'){base=LS.ler('base',null);mostrar()}});

// ---------- quem usa o aparelho ----------
function eu(){for(const[k,o]of[['a',1],['b',2]])$('c-me').options[o].text=$('c-'+k).value.trim()||nm(k)}
$('c-a').oninput=$('c-b').oninput=eu;$('c-me').required=true;
function boasVindas(){if(LS.ler('bv',0)||me||document.querySelector('dialog[open]'))return;LS.por('bv',1);setTimeout(()=>{mostrar();openCfg()})}
function aoTrocarNome(){sincronizar();if(pc)return;registrarAviso().catch(()=>{});if('Notification'in self&&Notification.permission==='default'&&!LS.ler('avq',0)){LS.por('avq',1);abrirAvisos()}}

// ---------- avisos ----------
const temAviso=()=>'serviceWorker'in navigator&&'PushManager'in self&&'Notification'in self;
const assinatura=async()=>(await navigator.serviceWorker.ready).pushManager.getSubscription();
async function registrarAviso(){if(pc||!temAviso()||!codigo||Notification.permission!=='granted')return false;const s=await assinatura();if(!s)return false;
  return(await api('avisos',{sub:s.toJSON(),dev,who:me})).ok}
async function abrirAvisos(){
  if(pc){$('a-txt').textContent='Este computador avisa mesmo com a janela fechada. Para desligar ou testar, clique com o botão direito no ícone da casinha, perto do relógio.';$('a-on').hidden=$('a-off').hidden=$('a-teste').hidden=true;return $('da').showModal()}
  let on=false;try{on=temAviso()&&Notification.permission==='granted'&&!!await assinatura()}catch{}
  const neg=temAviso()&&Notification.permission==='denied';
  $('a-txt').textContent=!temAviso()?'Este navegador não recebe avisos. No celular, abra pelo Chrome.':neg?'Os avisos estão bloqueados. Libere as notificações deste app nas configurações do aparelho.':on?'Os avisos estão ligados.':'Os avisos estão desligados.';
  $('a-on').hidden=on||neg||!temAviso();$('a-off').hidden=$('a-teste').hidden=!on;if(!$('da').open)$('da').showModal();verAviso()}
$('av').onclick=abrirAvisos;$('atu').onclick=()=>{location.href='nossacasa:atualizar';toast('Abrindo a atualização. Se nada aparecer, este computador ainda precisa do instalador 2.7, uma última vez.',null,9000)};
$('a-on').onclick=async()=>{try{if(await Notification.requestPermission()!=='granted')return abrirAvisos();
  const r=await api('chave',{});if(!r.ok)throw 0;const c=(await r.json()).chave.replace(/-/g,'+').replace(/_/g,'/');
  await(await navigator.serviceWorker.ready).pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(c),x=>x.charCodeAt(0))});
  if(!await registrarAviso())throw 0;toast('Avisos ligados neste aparelho.')}catch{toast('Não deu para ligar os avisos. Confira a internet e tente de novo.')}abrirAvisos()};
$('a-off').onclick=async()=>{try{const s=await assinatura();if(s){await api('avisos',{sub:s.toJSON(),sair:true}).catch(()=>{});await s.unsubscribe()}}catch{}abrirAvisos()};
$('a-teste').onclick=async()=>{let ok=false;try{ok=(await(await api('teste',{dev})).json()).ok}catch{}toast(ok?'Teste enviado. Ele deve aparecer em instantes.':'O teste não saiu. Desligue e ligue os avisos de novo.')};

// ---------- convite e instalação ----------
const link=()=>location.origin+'/#c='+codigo;
$('rede').onclick=()=>{if(!codigo)return toast('Este aparelho ainda não entrou na casa.');const q=qrcode(0,'M');q.addData(link());q.make();$('r-qr').innerHTML=q.createSvgTag({cellSize:5,margin:15,scalable:true});$('dr').showModal()};
$('r-copia').onclick=async()=>{try{await navigator.clipboard.writeText(link());toast('Link copiado.')}catch{toast('Não deu para copiar. Use o código QR.')}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedido=e;$('inst').hidden=false});addEventListener('appinstalled',()=>$('inst').hidden=true);
$('inst').onclick=()=>{pedido?.prompt();$('inst').hidden=true};
if('serviceWorker'in navigator){navigator.serviceWorker.register('/sw.js').catch(()=>{});
  // versão nova no ar: recarrega sozinho, se ninguém estiver escrevendo
  let tinha=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha&&!document.querySelector('dialog[open]')&&!$('q').value)location.reload();tinha=true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{})});navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.nova)return e.ports[0]?.postMessage(1);if(typeof e.data?.ir==='string')location.hash=e.data.ir||'#inicio'})}
people();route();mostrar();acordar();registrarAviso().catch(()=>{});
if(pc&&temAviso())assinatura().then(async s=>{if(s){await api('avisos',{sub:s.toJSON(),sair:true}).catch(()=>{});await s.unsubscribe()}}).catch(()=>{});  // o programa já avisa: sem avisos em dobro
}
