# a jiboia do casal cresce a cada rega e aparece igual nos dois aparelhos
exec(open('t.py').read().split("print('código errado'")[0])
import datetime as D
H=D.datetime.now(D.timezone(D.timedelta(hours=-3))).date();ont=str(H-D.timedelta(7))
post('sync',{'quieto':True,'ops':[{'id':f'p{i}','path':f'plants/p{i}','novo':True,'patch':{'name':n,'room':'sala','every':7,'last':ont,'note':'','bom':b}} for i,(n,b) in enumerate((('Jiboia da sala',0),('Espada de São Jorge',7)))]})
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    def ap(w,h,eu,esc='light'):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=esc,locale='pt-BR',timezone_id='America/Sao_Paulo');g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto(U+'/#c='+C);g.wait_for_timeout(1300)
        if g.is_hidden('#dc'): g.click('#cfg')
        g.select_option('#c-me',eu);g.click('#fc .go');g.wait_for_timeout(300);g.click('#da .x') if g.is_visible('#da') else 0;g.evaluate("location.hash='#plantas'");g.wait_for_timeout(400);return g
    a=ap(1100,860,'a');z=ap(390,844,'b','dark');print(a.inner_text('#jardim').replace('\n',' | '));assert 'Semente' in a.inner_text('#jardim') and 'nascer o brotinho' in a.inner_text('#jardim')
    m=lambda g,n:g.locator(f'.list li:has-text("{n}") .mini use').count();print('miniaturas com folha de jiboia:',m(a,'Jiboia da sala'),m(a,'Espada'));assert m(a,'Espada')==0
    z.click('[aria-label="Reguei Jiboia da sala"]');z.wait_for_timeout(900);print('nos dois:',a.inner_text('#jardim h3'),z.inner_text('#jardim h3'),a.locator('#jardim use').count());assert a.inner_text('#jardim h3')==z.inner_text('#jardim h3')=='Brotinho' and a.locator('#jardim use').count()==2 and m(a,'Jiboia da sala')>0
    a.screenshot(path='/home/claude/t/v1.png')
    # regas de verdade até a cascata, em lotes, olhando as fases nos dois aparelhos
    k=1;hoje=str(H)
    for alvo,nome in((4,'Mudinha de jiboia'),(10,'Jiboia jovem'),(20,'Jiboia cheia'),(35,'Jiboia pendente'),(44,'Jiboia pendente'),(50,'Cascata dourada'),(69,'Cascata dourada'),(71,'Brotinho')):
        ids=[f'q{x}' for x in range(k,alvo)];post('sync',{'quieto':True,'ops':[{'id':'n'+i,'path':'plants/'+i,'novo':True,'patch':{'name':'Vaso '+i,'room':'sala','every':7,'last':ont,'note':''}} for i in ids]})
        post('sync',{'quieto':True,'who':'a','ops':[{'id':'r'+i,'path':'plants/'+i,'patch':{'last':hoje,'by':'a','regou':int(time.time()*1000)}} for i in ids]});k=alvo;a.wait_for_timeout(900)
        t=' '.join(a.inner_text('#jardim').split());print('  ',alvo,t);assert a.inner_text('#jardim h3')==z.inner_text('#jardim h3')==nome,t
        if alvo in(44,): 
            for g,n in((z,'v2'),(a,'v3')): g.evaluate('scrollTo(0,0)');g.wait_for_timeout(1200);g.screenshot(path=f'/home/claude/t/{n}.png')
    print('larg',z.evaluate('document.documentElement.scrollWidth'),E);assert not E and z.evaluate('document.documentElement.scrollWidth')<=390
    # cada rega muda o desenho
    j=open('src/app.js',encoding='utf-8').read();fn=j[j.index('const FASES='):j.index(',ehJiboia')]+';';g=b.new_page()
    r=g.evaluate("()=>{"+fn+"const d=[];for(let n=0;n<70;n++)d.push(jiboia(n));return{iguais:d.map((x,i)=>i&&x===d[i-1]?i:0).filter(Boolean),ruim:d.filter(x=>/NaN|undefined/.test(x)).length,maior:Math.max(...d.map(x=>x.length))}}")
    print('regas sem mudança visível:',r);assert r['ruim']==0 and len(r['iguais'])<=4;print('OK')
