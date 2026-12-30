exec(open('t.py').read().split("print('código errado'")[0]);K=aux()['sub']['keys']
docs=lambda t:[x for x in post('sync',{})['docs'].values() if x.get('title')==t][0]
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    def ap(w,h,eu,na=None,nb=None):
        c=b.new_context(viewport={'width':w,'height':h},locale='pt-BR',timezone_id='America/Sao_Paulo');g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto(U+'/#c='+C);g.wait_for_timeout(1300)
        if g.is_hidden('#dc'): g.click('#cfg')
        if na: g.fill('#c-a',na);g.fill('#c-b',nb)
        g.select_option('#c-me',eu);g.click('#fc .go');g.wait_for_timeout(300)
        if g.is_visible('#da'): g.click('#da .x')
        return c,g
    # nomes salvos na ordem contrária: a=Carol, b=Guilherme
    ca,a=ap(1100,860,'b','Carol','Guilherme');cb,z=ap(390,844,'a')
    print('ordem',a.inner_text('#gente').split());assert a.inner_text('#gente').split()==['Guilherme','Carol','Casal','Saúde']
    flor=lambda g,i:'#a98658' in g.locator('#gente a').nth(i).inner_html();assert not flor(a,0) and flor(a,1)
    for g,w,n in((a,'b','gui'),(z,'a','carol')): post('avisos',{'sub':{'endpoint':'https://fcm.googleapis.com/fcm/send/'+n,'keys':K},'dev':json.loads(g.evaluate('localStorage.dev')),'who':w})
    a.evaluate("location.hash='#sala'");a.wait_for_timeout(200);a.fill('#q','Varrer a sala');a.press('#q','Enter');a.wait_for_timeout(500);aux()
    a.click('.list li:has-text("Varrer") .quem');a.click('#esc [data-w=a]');a.wait_for_timeout(500);l=[(x['para'],x['titulo'],x['texto']) for x in aux()['log']];print(l);assert l==[('carol','Guilherme passou para você','Varrer a sala (Sala)')]
    a.click('.list li:has-text("Varrer") .quem');a.click('#esc [data-w=ab]');a.wait_for_timeout(500);assert aux()['log']==[] and docs('Varrer a sala')['who']=='ab'
    a.click('#toast button');a.wait_for_timeout(400);assert docs('Varrer a sala')['who']=='a';aux()
    # Guilherme conclui a tarefa que é da Carol
    a.click('.list li:has-text("Varrer") .ck');a.wait_for_timeout(500);t=docs('Varrer a sala');print('concluída por',t['doneBy'],'era de',t['who'],[(x['para'],x['titulo']) for x in aux()['log']]);assert t['done'] and t['doneBy']=='b'
    a.click('#toast button');a.wait_for_timeout(400)
    # sem internet: troca fica guardada e vai depois
    z.wait_for_timeout(500);cb.set_offline(True);z.evaluate("location.hash='#sala'");z.wait_for_timeout(300);z.click('.list li:has-text("Varrer") .quem');z.click('#esc [data-w=b]');z.wait_for_timeout(400);assert docs('Varrer a sala')['who']=='a';cb.set_offline(False);z.wait_for_timeout(4000);print('depois da internet voltar:',docs('Varrer a sala')['who']);assert docs('Varrer a sala')['who']=='b'
    a.wait_for_timeout(500);print('no outro aparelho:',a.inner_text('.list li:has-text("Varrer") small'))
    # teclado e esc no menu da carinha
    a.focus('.list li:has-text("Varrer") .quem');a.keyboard.press('Enter');a.wait_for_timeout(200);a.keyboard.press('ArrowDown');a.keyboard.press('Enter');a.wait_for_timeout(400);print('teclado ->',docs('Varrer a sala')['who']);assert docs('Varrer a sala')['who']=='a'
    a.click('.list li:has-text("Varrer") .quem');a.keyboard.press('Escape');a.wait_for_timeout(200);assert a.is_hidden('#esc')
    # nomes compridos / outros nomes em tela pequena
    a.evaluate("location.hash='#inicio'");a.wait_for_timeout(200);a.click('#cfg');a.fill('#c-a','Maximiliana Aparecida');a.fill('#c-b','Bartolomeu Henrique');a.click('#fc .go');a.wait_for_timeout(500);z.set_viewport_size({'width':320,'height':640});z.wait_for_timeout(500);print('320px larg',z.evaluate('document.documentElement.scrollWidth'));z.screenshot(path='/home/claude/t/g1.png');assert z.evaluate('document.documentElement.scrollWidth')<=320
    print('erros',E);assert not E;print('OK')
