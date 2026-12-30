exec(open('t.py').read().split("print('código errado'")[0])
import datetime as D,subprocess,os; K=aux()['sub']['keys']
Z=D.timezone(D.timedelta(hours=-3)); agora=lambda:D.datetime.now(Z); hj=str(agora().date())
os.makedirs('/tmp/m3/NossaCasa',exist_ok=True); json.dump({'endereco':'https://x.workers.dev','codigo':C,'dev':'pc-agente-0001','dona':False},open('/tmp/m3/NossaCasa/config.json','w'))
pc=subprocess.Popen(['python3.12','maq.py','/tmp/m3','vigia'],stdout=open('/tmp/m3.log','w'),stderr=subprocess.STDOUT)
with sync_playwright() as p:
    b=p.chromium.launch()
    def ap(w,h,n,esc='light'):
        c=b.new_context(viewport={'width':w,'height':h},timezone_id='America/Sao_Paulo',locale='pt-BR',color_scheme=esc);c.add_init_script("Object.defineProperty(Notification,'permission',{get:()=>'default'})");g=c.new_page();g.on('pageerror',lambda e:print('ERR',n,e));g.on('console',lambda m:print('C',n,m.text) if m.type=='error' else 0);return g
    a=ap(1180,860,'A');z=ap(390,844,'B')
    a.goto(U+'/#c='+C);a.wait_for_timeout(1200);a.fill('#c-a','Ana');a.fill('#c-b','Beto');a.select_option('#c-me','a');a.click('#fc .go');a.wait_for_timeout(400);a.click('#da .x')
    z.goto(U+'/#c='+C);z.wait_for_timeout(1200);z.select_option('#c-me','b');z.click('#fc .go');z.wait_for_timeout(300);z.click('#da .x')
    da,dz=[json.loads(x.evaluate("localStorage.dev")) for x in (a,z)]
    for d,w,n in((da,'a','ana'),(dz,'b','beto')): post('avisos',{'sub':{'endpoint':'https://fcm.googleapis.com/fcm/send/'+n,'keys':K},'dev':d,'who':w})
    a.click('#cal');a.wait_for_timeout(200);print(a.url,a.inner_text('#g-mes'),'|',a.inner_text('#g-dia'))
    alvo=(agora()+D.timedelta(seconds=75)).strftime('%H:%M')
    a.click('#g-ev');a.fill('#e-title','Dentista');a.fill('#e-time',alvo);a.select_option('#e-lem','0');print(a.inner_text('#e-dica'));a.fill('#e-note','Levar <b>exame</b>');a.screenshot(path='/home/claude/t/e1.png');a.click('#fe .go')
    a.click('#g-ev');a.fill('#e-title','Só do Beto');a.fill('#e-time',alvo);a.select_option('#e-lem','0');a.select_option('#e-who','b');a.click('#fe .go')
    a.click('#g-ta');a.fill('#t-title','Comprar bolo');a.fill('#t-time',alvo);a.click('#ft .go');a.wait_for_timeout(300)
    for t,d,r,h in(('Aniversário da Ana','2025-12-31','ano',''),('Condomínio','2026-10-31','mes',''),('Feira','2026-12-05','semana','08:00')):
        a.click('#g-ev');a.fill('#e-title',t);a.fill('#e-date',d);a.fill('#e-time',h);a.select_option('#e-rep',r);a.select_option('#e-lem','1440');a.click('#fe .go');a.wait_for_timeout(100)
    a.click('#g-hoje');a.wait_for_timeout(900);print(a.inner_text('#g-lista'));a.screenshot(path='/home/claude/t/e2.png')
    print('avisos ao marcar',[(l['para'],l['titulo'],l['texto']) for l in aux()['log']][:4])
    z.click('#cal');z.wait_for_timeout(500);z.screenshot(path='/home/claude/t/e3.png');print('selo',z.inner_text('#cal b'))
    print('fevereiro:');[a.click('#g-prox') for _ in range(2)];a.wait_for_timeout(200);print([x.replace('\n',' ') for x in a.locator('#g-gr button:not(.fora)').all_inner_texts() if len(x)>3])
    falta=(D.datetime.strptime(hj+' '+alvo,'%Y-%m-%d %H:%M').replace(tzinfo=Z)-agora()).total_seconds();print('esperando',round(falta),'s');time.sleep(max(0,falta)+3)
    print('TOCOU',[(l['para'],l['titulo'],l['texto'],l.get('tipo')) for l in aux()['log']]);time.sleep(4);print('tocou de novo?',aux()['log'])
    print('PC:',open('/tmp/m3.log').read())
    # editar, remarcar, excluir
    z.click('[data-ev] >> text=Dentista');z.fill('#e-date',str(agora().date()+D.timedelta(3)));z.click('#fe .go');z.wait_for_timeout(600);z.click('[data-ev] >> text=Dentista');z.click('#de .del');z.wait_for_timeout(700)
    print([(l['para'],l['titulo'],l['texto']) for l in aux()['log']]);z.click('#toast button');z.wait_for_timeout(500);print('desfeito',[(l['para'],l['titulo']) for l in aux()['log']])
    n=ap(390,844,'N','dark');n.goto(U+'/#c='+C);n.wait_for_timeout(1000);n.click('#dc .x');n.click('#cal');n.wait_for_timeout(400);n.screenshot(path='/home/claude/t/e4.png');n.evaluate("location.hash='#inicio'");n.wait_for_timeout(300);print(n.inner_text('#resumo'),'larg',n.evaluate('document.documentElement.scrollWidth'))
pc.kill()
