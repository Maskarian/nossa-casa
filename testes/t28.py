# alguma folha encosta no texto? compara retângulos das folhas da moldura com os das linhas de texto
import sys;sys.path.insert(0,'testes');from prever import *
M="""()=>{const T=[];document.querySelectorAll('.txt h3,.txt p').forEach(e=>{const r=document.createRange();r.selectNodeContents(e);for(const q of r.getClientRects())T.push(q)});T.push(document.querySelector('.barra').getBoundingClientRect());
let min=1e9,t=0;const pts=[[0,0],[-15,5],[15,5],[-13,12],[13,12],[-7,24],[7,24],[0,33]];for(const u of document.querySelectorAll('#hera use')){const m=u.getScreenCTM(),x=+u.getAttribute('x'),y=+u.getAttribute('y');for(const[a,b]of pts){const X=m.a*a+m.c*b+m.e,Y=m.b*a+m.d*b+m.f;for(const q of T){const d=Math.hypot(Math.max(q.left-X,0,X-q.right),Math.max(q.top-Y,0,Y-q.bottom));if(d<min)min=d;if(d===0)t++}}}
const J=document.querySelector('#jardim').getBoundingClientRect();return{min:Math.round(min*10)/10,t,alt:Math.round(J.height),larg:document.documentElement.scrollWidth,txt:[...document.querySelectorAll('.txt')].map(e=>Math.round(e.clientWidth))[0],folhas:document.querySelectorAll('#hera use').length}}"""
with sync_playwright() as p:
    b=p.chromium.launch();pior=1e9
    for w in(320,360,390,430,600,700,701,820,900,901,1024,1100,1366,1920):
        g=paginas(b,w,800);r=[]
        for n in(0,1,4,8,10,20,35,50,60,69): g.evaluate('n=>__n(n)',n);g.wait_for_timeout(60);r.append(g.evaluate(M))
        k=min(r,key=lambda x:x['min']);pior=min(pior,k['min']);print(w,'menor distância',k['min'],'toques',sum(x['t'] for x in r),'altura',r[0]['alt'],r[-1]['alt'],'texto',k['txt'],'folhas',r[-1]['folhas'],'larg',max(x['larg'] for x in r));g.close()
    print('pior',pior);assert pior>=4
