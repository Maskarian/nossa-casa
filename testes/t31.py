# botão Beba agora: chega só para o outro, com limite de um por minuto
exec(open('t.py').read().split("print('código errado'")[0]);K=aux()['sub']['keys']
logs=lambda:[(l['para'],l['titulo'],l['texto'],l['url'],l['tipo']) for l in aux()['log'] if l.get('tag')=='beba']
with sync_playwright() as p:
    b=p.chromium.launch();E=[];ctx=[]
    def ap(eu):
        c=b.new_context(viewport={'width':390,'height':844},locale='pt-BR',timezone_id='America/Sao_Paulo');ctx.append(c);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto(U+'/#c='+C);g.wait_for_timeout(1300)
        if g.is_hidden('#dc'): g.click('#cfg')
        g.select_option('#c-me',eu);g.click('#fc .go');g.wait_for_timeout(400);g.click('#da .x') if g.is_visible('#da') else 0;g.evaluate("location.hash='#saude-agua'");g.wait_for_timeout(300);return g
    a=ap('a');z=ap('b');T=lambda g:(g.wait_for_timeout(700),g.inner_text('#toast span'))[1]
    pc=post('novos',{'dev':'pc-carol'});post('sync',{'dev':'pc-carol','who':'b'});post('sync',{'dev':'pc-gui','who':'a'})
    assert a.locator('.beba').count()==1 and a.inner_text('.beba')=='Beba agora, Carol!' and z.inner_text('.beba')=='Beba agora, Guilherme!'
    z.click('.beba');t=T(z);print(t);assert 'Guilherme ainda não ligou' in t
    for g,w,n in((a,'a','gui'),(z,'b','carol')): post('avisos',{'sub':{'endpoint':'https://fcm.googleapis.com/fcm/send/'+n,'keys':K},'dev':json.loads(g.evaluate('localStorage.dev')),'who':w})
    a.click('[data-sn=agua][data-w=b]');a.click('#fs .go');a.wait_for_timeout(600);a.click('[data-k=sapb]');a.wait_for_timeout(500);logs()
    a.click('.beba');t=T(a);l=logs();print(t,l);assert t=='Aviso enviado para Carol.' and l==[('b','Guilherme chamou: beba água agora!','1 de 8 copos hoje.','/#saude-agua','lembrete')]
    a.click('.beba');t=T(a);print(t);assert 'Espere' in t and logs()==[]
    f=lambda d:[x['titulo'] for x in post('novos',{'dev':d,'desde':pc['n']})['avisos']];print('computadores:',f('pc-carol'),f('pc-gui'));assert 'Guilherme chamou: beba água agora!' in f('pc-carol') and 'Guilherme chamou: beba água agora!' not in f('pc-gui')
    ctx[0].set_offline(True);a.click('.beba');assert 'Sem internet' in T(a);assert a.is_enabled('.beba')
    print('erros',E);assert not E;print('OK')
