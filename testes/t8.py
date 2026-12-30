exec(open('t.py').read().split("print('código errado'")[0])
import datetime as D
Z=D.timezone(D.timedelta(hours=-3)); agora=lambda:D.datetime.now(Z); H=agora().date(); d=lambda n:str(H+D.timedelta(n))
post('sync',{'dev':'s','who':'a','quieto':True,'ops':[{'id':'c','path':'config/casa','novo':True,'patch':{'a':'Ana','b':'Beto'}}]})
with sync_playwright() as p:
    b=p.chromium.launch()
    def ap(w,h,n,esc='light',eu='a'):
        c=b.new_context(viewport={'width':w,'height':h},timezone_id='America/Sao_Paulo',locale='pt-BR',color_scheme=esc);g=c.new_page();g.on('pageerror',lambda e:print('ERR',n,e));g.on('console',lambda m:print('C',n,m.text[:150]) if m.type=='error' and 'ERR_' not in m.text else 0)
        g.goto(U+'/#c='+C);g.wait_for_timeout(1300);g.select_option('#c-me',eu);g.click('#fc .go');g.wait_for_timeout(400);return g
    a=ap(1100,900,'A');z=ap(390,844,'B',eu='b')
    a.evaluate("location.hash='#plantas'");z.evaluate("location.hash='#plantas'")
    a.click('#novap');a.fill('#p-name','Jiboia');a.click('#p-busca');a.wait_for_timeout(900);print(a.inner_text('#p-info'),'| dias',a.input_value('#p-every'));a.fill('#p-last',d(-7))
    alvo=(agora()+D.timedelta(seconds=80)).strftime('%H:%M');a.fill('#p-time',alvo);a.screenshot(path='/home/claude/t/p1.png');a.click('#fp .go');a.wait_for_timeout(2500)
    for nome,l,h in(('Manacá-da-serra',-3,alvo),('Samambaia',-1,'08:00'),('Cadeira',-9,'09:00')):
        a.click('#novap');a.fill('#p-name',nome);a.click('#p-busca');a.wait_for_timeout(700);a.fill('#p-last',d(l));a.fill('#p-time',h);a.click('#fp .go');a.wait_for_timeout(1500)
    print('info cadeira');z.wait_for_timeout(500);print('B vê:',z.inner_text('#lista'));z.screenshot(path='/home/claude/t/p2.png')
    z.click('.ed >> text=Manacá');z.wait_for_timeout(500);print('FICHA:',z.inner_text('#g-c'));z.screenshot(path='/home/claude/t/p3.png');z.click('[data-f=fechar]')
    a.click('.ed >> text=Jiboia');a.wait_for_timeout(500);a.screenshot(path='/home/claude/t/p4.png');a.click('[data-f=fechar]')
    a.click('#cal');a.wait_for_timeout(200);print('AGENDA:',a.inner_text('#g-lista'));a.screenshot(path='/home/claude/t/p5.png')
    falta=(D.datetime.strptime(str(H)+' '+alvo,'%Y-%m-%d %H:%M').replace(tzinfo=Z)-agora()).total_seconds();time.sleep(max(0,falta)+2)
    print('AVISO NA HORA:',[x for x in post('novos',{'dev':'k','desde':0})['avisos'] if x.get('tipo')])
    z.click('[aria-label="Reguei Jiboia"]');z.wait_for_timeout(200);print(z.inner_text('#toast'));a.evaluate("location.hash='#plantas'");a.wait_for_timeout(700);print('A vê:',a.inner_text('#jardim'),'|',a.inner_text('.list li >> text=Jiboia >> xpath=ancestor::li'))
    print('aviso:',post('novos',{'dev':'k','desde':0})['avisos'][-1])
    # ficha offline
    z.context.set_offline(True);z.reload();z.wait_for_timeout(800);z.click('.ed >> text=Manacá');z.wait_for_timeout(300);print('offline tem ficha:','Terra vegetal' in z.inner_text('#g-c'));z.context.set_offline(False)
    # crescimento
    g=b.new_page(viewport={'width':1300,'height':330});g.set_content('<body style="background:#c3c9ae;margin:0;display:flex">'+''.join(f'<div style="width:125px;text-align:center;font:14px sans-serif"><svg viewBox="0 0 120 140" width="120">{s}</svg>{n}</div>' for n,s in a.evaluate("""async()=>{const t=await(await fetch('/app.js')).text();const i=t.indexOf('function desenho(n){'),j=t.indexOf('let vistoN');const f=new Function(t.slice(i,j)+';return desenho');try{return [0,1,4,10,20,30,38,50,58,69].map(n=>[n,f()(n)])}catch(e){return [[String(e),'']]}}""")))if False else None
    n=ap(390,844,'N','dark');n.evaluate("location.hash='#plantas'");n.wait_for_timeout(400);n.screenshot(path='/home/claude/t/p6.png');print('larg',n.evaluate('document.documentElement.scrollWidth'))
