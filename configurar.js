const $=i=>document.getElementById(i),manda=(r,d={})=>fetch(r,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});
let tela='escolha',fim=false,li=false,modo='',antes='';
document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>manda('/link',{qual:b.dataset.l}));
function erro(t){if(!t)antes='';$('erro').textContent=t;$('erro').hidden=!t}
function ir(t){tela=t;erro('');pintar('inicio')}
function pintar(fase){const parado=fase!=='andando'&&fase!=='pronto';for(const t of['escolha','entrar','criar','nova','emdia'])$(t).hidden=!parado||t!==tela;$('andando').hidden=fase!=='andando';$('pronto').hidden=fase!=='pronto'}
$('e-entrar').onclick=()=>{ir('entrar');$('convite').focus()};$('e-criar').onclick=()=>ir('criar');
document.querySelectorAll('.volta').forEach(b=>b.onclick=()=>ir('escolha'));
$('f').onsubmit=async e=>{e.preventDefault();erro('');const r=await manda('/publicar',{chave:$('chave').value,windows:$('w2').checked,trocar:$('trocar').checked,guardar:$('guardar').checked});if(r.status===400)return erro('Esta chave parece incompleta. Copie de novo e cole inteira.');$('chave').value='';olhar()};
$('agora').onclick=async()=>{erro('');await manda('/publicar',{lembrada:true,windows:$('w2').checked});olhar()};
$('fe').onsubmit=async e=>{e.preventDefault();erro('');const r=await manda('/convite',{convite:$('convite').value,windows:$('w1').checked});if(r.status===400)return erro('Este link não parece um convite. Copie de novo, inteiro, pelo botão Convidar.');olhar()};
for(const[b,r]of[['n-sim','/atualizar'],['n-nao','/depois'],['d-abrir','/depois'],['d-de-novo','/procurar']])$(b).onclick=async()=>{erro('');await manda(r);olhar()};
$('abrir').onclick=async()=>{erro('');await manda('/abrir');olhar()};
async function olhar(){if(fim)return;try{const s=await(await fetch('/estado')).json();fim=s.fase==='pronto'||s.fase==='mudou';if(s.fase==='mudou')return location.replace(s.url);
  if(s.modo!==modo){modo=s.modo;tela={nova:'nova',emdia:'emdia',chave:'criar'}[modo]||'escolha'}const v=s.nova;if(modo==='nova'&&!v&&tela==='nova')tela='emdia';
  if(v){$('n-tit').textContent='Versão '+v.versao+' disponível';$('n-lista').replaceChildren(...v.novidades.map(t=>Object.assign(document.createElement('li'),{textContent:t})));$('n-sim').hidden=v.instalador;$('n-pagina').hidden=!v.instalador}
  $('d-tit').textContent='Você está com a versão '+s.versao+(s.fase==='erro'?'':', a mais nova');$('falta').hidden=modo!=='chave';pintar(s.fase);$('texto').textContent=s.texto;
  if(!li){li=true;$('w1').checked=$('w2').checked=s.windows}const dona=s.ja&&s.dona;$('t-criar').textContent=dona?'Atualizar a nossa casa':'Criar a nossa casa';$('d-criar').textContent=dona?'Traz as novidades desta versão. As tarefas e o convite continuam os mesmos.':'Só uma pessoa faz isto, uma vez. Depois é só convidar a outra.';$('s1').hidden=dona;document.querySelectorAll('.num').forEach(n=>n.hidden=dona);$('l-trocar').hidden=!dona;$('rapido').hidden=!(dona&&s.lembrada);
  $('abrir').textContent=s.fase==='erro'?'Tentar abrir':'Abrir sem atualizar';$('abrir').hidden=!(s.ja&&(s.fase==='erro'||s.fase==='inicio'))||tela==='nova'||tela==='emdia';if(s.fase!==antes){erro(s.erro);antes=s.fase}}catch{erro('Esta janela perdeu a conexão com o programa. Feche e abra o Nossa casa de novo.')}}
olhar();setInterval(olhar,2000);
