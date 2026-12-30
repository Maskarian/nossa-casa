from playwright.sync_api import sync_playwright
import json,urllib.request,urllib.error,time
U='http://127.0.0.1:8800';C='codigo-de-teste-1234567890'
def post(r,d,c=C):
    try: return json.load(urllib.request.urlopen(urllib.request.Request(U+'/api/'+r,json.dumps(d).encode(),{'Authorization':'Bearer '+c,'Content-Type':'application/json'})))
    except urllib.error.HTTPError as e: return e.code
aux=lambda:json.load(urllib.request.urlopen('http://127.0.0.1:8801/'))
print('código errado',post('sync',{},'x'*30)); K=aux()['sub']['keys']
print('endereço estranho',post('avisos',{'sub':{'endpoint':'https://mal.com/x','keys':K},'dev':'z'}))
with sync_playwright() as p:
    b=p.chromium.launch()
    def ap(w,h,n):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script("Object.defineProperty(Notification,'permission',{get:()=>'default'})");g=c.new_page();g.on('pageerror',lambda e:print('ERR',n,e));g.on('console',lambda m:print('C',n,m.text) if m.type=='error' and 'ERR_INTERNET' not in m.text else 0);return c,g
    ca,a=ap(390,844,'A');cb,z=ap(390,844,'B')
    z.goto(U);z.wait_for_timeout(500);print('sem convite:',z.inner_text('#resumo'))
    a.goto(U+'/#c='+C);a.wait_for_timeout(1500);print('url',a.url,'boas-vindas',a.is_visible('#dc'))
    a.fill('#c-a','Ana');a.fill('#c-b','Beto');a.select_option('#c-me','a');a.screenshot(path='/home/claude/t/n1.png');a.click('#fc .go');a.wait_for_timeout(500);print('oferece avisos',a.is_visible('#da'));a.screenshot(path='/home/claude/t/n2.png');a.click('#da .x')
    z.goto(U+'/#c='+C);z.wait_for_timeout(1500);print('B vê nomes',z.input_value('#c-a'));z.select_option('#c-me','b');z.click('#fc .go');z.wait_for_timeout(300)
    if z.is_visible('#da'): z.click('#da .x')
    da,dz=[json.loads(x.evaluate("localStorage.dev")) for x in (a,z)]
    for d,w,n in((da,'a','ana'),(dz,'b','beto'),('velho','b','morto')): print(post('avisos',{'sub':{'endpoint':'https://fcm.googleapis.com/fcm/send/'+n,'keys':K},'dev':d,'who':w}),end=' ')
    a.evaluate("location.hash='#cozinha'");z.evaluate("location.hash='#cozinha'")
    a.fill('#q','Lavar panela');a.press('#q','Enter');z.wait_for_timeout(1200);print('\nB viu:',z.inner_text('.list'));print(aux()['log'])
    print('--- B sem internet'); cb.set_offline(True); z.click('.list .ck');z.fill('#q','Comprar gás');z.press('#q','Enter');z.wait_for_timeout(700);print(z.inner_text('#st'),'|',z.inner_text('#lista')[:40]);z.screenshot(path='/home/claude/t/n3.png')
    a.click('.list .ed');a.fill('#t-title','Lavar panela grande');a.click('#ft .go');a.wait_for_timeout(600);aux()
    z.reload();z.wait_for_timeout(800);print('abre offline:',z.inner_text('#st'),z.inner_text('#rsub'))
    cb.set_offline(False);z.evaluate("dispatchEvent(new Event('online'))");z.wait_for_timeout(2500)
    print('A vê:',a.inner_text('#lista')[:60].replace('\n',' / '),a.inner_text('summary'));a.click('summary');print(a.inner_text('details .list'));print('aviso oculto',z.is_hidden('#st'))
    print([(l['para'],l['titulo'],l['texto'],l['jwt'],l['url']) for l in aux()['log']])
    print('--- repetição da mesma op'); op={'id':'dup','path':'tasks/d1','novo':True,'patch':{'title':'Dup','room':'sala','who':'ab','due':'2026-01-01','rep':0,'done':False,'created':1}}
    v1=post('sync',{'dev':'q','ops':[op]})['v'];v2=post('sync',{'dev':'q','ops':[op]})['v'];print(v1==v2, post('sync',{'dev':'q','v':v2,'ops':[{'id':'z1','path':'tasks/naoexiste','patch':{'done':True}}]}))
    a.evaluate("location.hash='#inicio'");a.click('#rede');a.wait_for_timeout(300);a.screenshot(path='/home/claude/t/n4.png')
    print(post('teste',{'dev':da}),aux()['log'][-1])
