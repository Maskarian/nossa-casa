exec(open('t.py').read().split("print('código errado'")[0])
import datetime as D
H=D.datetime.now(D.timezone(D.timedelta(hours=-3))).date();d=lambda n:str(H+D.timedelta(n));K=aux()['sub']['keys']
with sync_playwright() as p:
    b=p.chromium.launch()
    def ap(w,h,esc='light',eu=None):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=esc,locale='pt-BR',timezone_id='America/Sao_Paulo');g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' else 0);g.goto(U+'/#c='+C);g.wait_for_timeout(1300)
        if eu: g.select_option('#c-me',eu);g.click('#fc .go');g.wait_for_timeout(300)
        else: g.click('#dc .x')
        if g.is_visible('#da'): g.click('#da .x')
        return g
    a=ap(1100,860);a.click('#cfg');print('nomes já preenchidos:',a.input_value('#c-a'),a.input_value('#c-b'));a.select_option('#c-me','a');a.click('#fc .go');a.wait_for_timeout(300)
    z=ap(390,844,eu='b')
    da,dz=[json.loads(x.evaluate("localStorage.dev")) for x in (a,z)]
    for dv,w,n in((da,'a','gui'),(dz,'b','carol')): post('avisos',{'sub':{'endpoint':'https://fcm.googleapis.com/fcm/send/'+n,'keys':K},'dev':dv,'who':w})
    a.evaluate("location.hash='#cozinha'");a.wait_for_timeout(200)
    a.click('#qw');a.wait_for_timeout(200);a.click('#esc [data-w=b]');a.fill('#q','Limpar o fogão');a.press('#q','Enter')
    a.click('#qw');a.click('#esc [data-w=ab]');a.fill('#q','Descongelar a geladeira');a.press('#q','Enter')
    a.click('#mais');a.fill('#t-title','Lavar a louça');a.select_option('#t-rep','1');print('revezar:',a.locator('#t-who option').all_inner_texts());a.select_option('#t-who','ra');a.screenshot(path='/home/claude/t/f1.png');a.click('#ft .go');a.wait_for_timeout(600)
    print(a.inner_text('#lista').replace('\n',' | ')[:260]);print([(l['para'],l['titulo'],l['texto']) for l in aux()['log']])
    a.click('.list li:has-text("fogão") .quem');a.wait_for_timeout(250);a.screenshot(path='/home/claude/t/f2.png');a.click('#esc [data-w=a]');a.wait_for_timeout(500);print(a.inner_text('#toast'));print([(l['para'],l['titulo'],l['texto']) for l in aux()['log']])
    z.click('#gente a >> nth=0');z.wait_for_timeout(300);print('Carol abre a página do',z.inner_text('#rname'),z.url[-4:]);print(z.inner_text('#lista').replace('\n',' | ')[:330]);z.screenshot(path='/home/claude/t/f3.png')
    z.click('.list li:has-text("louça") .ck');z.wait_for_timeout(700);print(z.inner_text('#toast'));print([(l['para'],l['titulo'],l['texto']) for l in aux()['log']])
    z.click('#toast button');z.wait_for_timeout(500);print('desfeito, volta para',[t['who'] for t in post('sync',{})['docs'].values() if t.get('title')=='Lavar a louça'],[l['titulo'] for l in aux()['log']]);z.click('.list li:has-text("louça") .ck');z.wait_for_timeout(500)
    z.click('#gente a >> nth=1');z.wait_for_timeout(200);z.fill('#q','Ligar para o dentista');z.press('#q','Enter');z.wait_for_timeout(400);print('na Carol:',z.inner_text('#rname'),z.inner_text('#lista').replace('\n',' | ')[:300]);z.screenshot(path='/home/claude/t/f4.png')
    a.evaluate("location.hash='#inicio'");a.wait_for_timeout(300);a.screenshot(path='/home/claude/t/f5.png');print(a.inner_text('#gente').replace('\n',' '))
    n=ap(360,740,'dark',eu='b');n.evaluate("location.hash='#cozinha'");n.wait_for_timeout(300);n.click('.list li:has-text("louça") .quem');n.wait_for_timeout(250);print(n.inner_text('#esc').replace('\n',' | '));n.screenshot(path='/home/claude/t/f6.png');n.click('#esc [data-w=rev]');n.wait_for_timeout(300);print(n.inner_text('#toast'),'larg',n.evaluate('document.documentElement.scrollWidth'))
    q=b.new_page(viewport={'width':620,'height':320});q.set_content('<body style="margin:0;background:#f6f4ee;display:flex">'+''.join(f'<svg viewBox="0 0 64 64" width="300" height="300">{a.evaluate("document.querySelectorAll(%r)[%d].innerHTML"%("#gente svg",i))}</svg>' for i in(0,1)));q.screenshot(path='/home/claude/t/f7.png')
