import subprocess,time,json,re
from playwright.sync_api import sync_playwright
C='codigo-de-teste-1234567890';U='http://127.0.0.1:8800'
def liga(p,*x):
    f=open(p+'.log','w'); return subprocess.Popen(['python3.12','maq.py',p,*x],stdout=f,stderr=subprocess.STDOUT)
log=lambda p:open(p+'.log').read()
p1=liga('/tmp/m1');p2=liga('/tmp/m2');time.sleep(2)
with sync_playwright() as p:
    b=p.chromium.launch()
    def pg(url):
        c=b.new_context(viewport={'width':1000,'height':800});g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto(url);g.wait_for_timeout(600);return g
    a=pg(re.search('JANELA (.*)',log('/tmp/m1'))[1]);a.screenshot(path='/home/claude/t/c1.png')
    a.click('#e-criar');a.wait_for_timeout(2200);print('criar visível',a.is_visible('#criar'));a.fill('#chave','k'*40);a.click('#f .go');a.wait_for_timeout(5000);print('pronto 1',a.is_visible('#pronto'))
    c=pg(re.search('JANELA (.*)',log('/tmp/m2'))[1]);c.click('#e-entrar');c.wait_for_timeout(2300)
    c.fill('#convite','oi');c.click('#fe .go');c.wait_for_timeout(300);print(c.inner_text('#erro'))
    c.fill('#convite','https://nossa-casa.casa-x.workers.dev/#c='+'errado'*5);c.click('#fe .go');c.wait_for_timeout(3000);print(c.inner_text('#erro'),c.is_visible('#entrar'));c.screenshot(path='/home/claude/t/c2.png')
    c.fill('#convite','Oi amor! https://Nossa-casa.casa-x.workers.dev/#c='+C);c.click('#fe .go');c.wait_for_timeout(3500);print('pronto 2',c.is_visible('#pronto'))
    time.sleep(8)
    print(log('/tmp/m1'));print(log('/tmp/m2'))
    d1,d2=[json.loads(re.search('CONFIG (.*)',log(x))[1])['dev'] for x in('/tmp/m1','/tmp/m2')]
    w1=pg(U+f'/#c={C}&d={d1}');w1.wait_for_timeout(1000);w1.fill('#c-a','Ana');w1.fill('#c-b','Beto');w1.select_option('#c-me','a');w1.click('#fc .go');w1.wait_for_timeout(500);print('oferta de aviso no pc',w1.is_visible('#da'),w1.url)
    w2=pg(U+f'/#c={C}&d={d2}');w2.wait_for_timeout(1000);w2.select_option('#c-me','b');w2.click('#fc .go');w2.wait_for_timeout(600)
    w1.evaluate("location.hash='#cozinha'");w1.fill('#q','Lavar panela');w1.press('#q','Enter');w2.evaluate("location.hash='#cozinha'");w2.wait_for_timeout(1000)
    w2.click('.list .ck');w2.wait_for_timeout(1500)
    print('--1--',log('/tmp/m1').split('CONFIG')[1].split('\n',1)[1]);print('--2--',log('/tmp/m2').split('CONFIG')[1].split('\n',1)[1])
    print('=== computador 1 desligado'); p1.kill()
    for t in('Um','Dois','Três','Quatro'): w2.fill('#q',t);w2.press('#q','Enter');w2.wait_for_timeout(250)
    time.sleep(1);p1=liga('/tmp/m1','vigia');time.sleep(12);print('ao ligar:',log('/tmp/m1'))
    w2.fill('#q','Depois de 12 s');w2.press('#q','Enter');time.sleep(1.5);print('linha viva após pings:',log('/tmp/m1').splitlines()[-1])
    w1.evaluate("location.hash='#inicio'");w1.click('#av');w1.wait_for_timeout(300);w1.screenshot(path='/home/claude/t/c3.png')
p1.kill();p2.kill()
