# aba Casal e cuidados individuais, com dois aparelhos
exec(open('t.py').read().split("print('código errado'")[0]);K=aux()['sub']['keys']
import datetime as D
H=D.datetime.now(D.timezone(D.timedelta(hours=-3))).date()
logs=lambda:[(l['para'] if l['para'] in('gui','carol') else '?',l['titulo'],l['texto']) for l in aux()['log']]
de=lambda w:[(p,x) for p,x in post('sync',{'who':w} if w else {})['docs'].items()]
with sync_playwright() as p:
    b=p.chromium.launch();E=[];ctx=[]
    def ap(w,h,eu):
        c=b.new_context(viewport={'width':w,'height':h},locale='pt-BR',timezone_id='America/Sao_Paulo');ctx.append(c);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto(U+'/#c='+C);g.wait_for_timeout(1300)
        if g.is_hidden('#dc'): g.click('#cfg')
        g.select_option('#c-me',eu);g.click('#fc .go');g.wait_for_timeout(400);g.click('#da .x') if g.is_visible('#da') else 0;return g
    a=ap(1100,860,'a');z=ap(390,844,'b')
    for g,w,n in((a,'a','gui'),(z,'b','carol')): post('avisos',{'sub':{'endpoint':'https://fcm.googleapis.com/fcm/send/'+n,'keys':K},'dev':json.loads(g.evaluate('localStorage.dev')),'who':w})
    a.click('#gente .cs');a.wait_for_timeout(200);assert a.url.endswith('#casal') and a.is_visible('#casal');logs()
    # massagem: precisa escolher quem faz
    a.click('[data-de="0"]');a.click('#w-manda');assert a.is_visible('#dw') and 'Escolha quem faz' in a.inner_text('#w-erro')
    a.click('#w-quem [data-f=b]');a.fill('#w-note','Pode ser nos ombros');a.click('#w-manda');a.wait_for_timeout(700);l=logs();print(l);assert l==[('carol','Guilherme tem um desejo','Massagem: você faz, Guilherme recebe. “Pode ser nos ombros”')]
    print('selo na Carol:',z.inner_text('#gente .cs b'),'| em mim:',a.is_hidden('#gente .cs b') if a.locator('#gente .cs b').count() else 'nenhum')
    # banho juntos, com aviso discreto
    a.click('[data-de="1"]');assert a.is_hidden('#w-par');a.check('#w-disc');a.click('#w-manda');a.wait_for_timeout(600);l=logs();print(l);assert l==[('carol','Guilherme tem um desejo','Abra a aba Casal para ver.')]
    # a Carol responde
    z.click('#gente .cs');z.wait_for_timeout(300);z.locator('.dj:has-text("Massagem") [data-dj=sim]').click();z.wait_for_timeout(600);l=logs();print(l);assert l==[('gui','Carol também quer','Massagem')] and 'Carol também quer' in a.inner_text('.dj:has-text("Massagem")')
    z.locator('.dj:has-text("Banho") [data-dj=depois]').click();z.wait_for_timeout(600);l=logs();print(l);assert l==[('gui','Carol prefere outro dia','Abra a aba Casal para ver.')]
    # outro desejo, dela, um para o outro
    z.click('[data-de=outro]');z.fill('#w-title','Dançar na sala');z.click('#w-livre [data-t=faz]');z.click('#w-quem [data-f=b]');z.click('#w-manda');z.wait_for_timeout(600);l=logs();print(l);assert l==[('gui','Carol tem um desejo','Dançar na sala: Carol faz, você recebe')]
    # realizar, desfazer, apagar o próprio e desfazer sem avisar de novo
    a.locator('.dj:has-text("Massagem") [data-dj=feito]').click();a.wait_for_timeout(600);l=logs();print(l);assert l==[('carol','Guilherme marcou um desejo como realizado','Massagem')] and 'Realizados (1)' in z.inner_text('#d-lista')
    a.click('#toast button');a.wait_for_timeout(500);assert a.locator('details').locator('visible=true').count()==0;logs()
    a.locator('.dj:has-text("Banho") .lixo').click();a.wait_for_timeout(500);assert 'Banho' not in z.inner_text('#d-lista');a.click('#toast button');a.wait_for_timeout(500);assert logs()==[] and 'Banho' in z.inner_text('#d-lista')
    assert z.locator('.dj:has-text("Banho") .lixo').count()==0
    # individual
    a.click('#d-ind');a.wait_for_timeout(200);a.click('[data-ki="Protetor solar"]');a.click('#fk .go');a.wait_for_timeout(400)
    a.click('#i-novo');a.fill('#k-title','Segredo do Gui');a.select_option('#k-rep','7');a.click('#fk .go');assert 'Escolha pelo menos' in a.inner_text('#k-dica');a.click(f'#k-sem [data-ds="{(H.weekday()+1)%7}"]');a.click('#fk .go');a.wait_for_timeout(500);print(a.inner_text('#i-lista').split('Ideias')[0].replace('\n',' | '))
    assert logs()==[];n=[len([1 for q,_ in de(w) if q.startswith('cuidados/')]) for w in('a','b','')];print('cuidados que o servidor entrega a Guilherme, Carol e sem nome:',n);assert n==[2,0,0]
    z.wait_for_timeout(500);assert 'Segredo' not in z.evaluate("JSON.stringify(localStorage)") and 'Segredo' in a.evaluate("JSON.stringify(localStorage)")
    # a Carol não consegue mexer no cuidado dele
    i=[q for q,_ in de('a') if q.startswith('cuidados/')][0];post('sync',{'who':'b','ops':[{'id':'mal1','path':i,'patch':None},{'id':'mal2','path':i,'patch':{'title':'x'}},{'id':'mal3','path':'cuidados/novo','novo':True,'patch':{'title':'y','dono':'a'}}]});assert len([1 for q,x in de('a') if q.startswith('cuidados/') and x['title'] not in('x','y')])==2
    # lembrete na tela ao abrir
    a.evaluate("location.hash='#inicio'");a.wait_for_timeout(200);a.reload();a.wait_for_timeout(1500);print('ao abrir:',a.inner_text('#lemb').replace('\n',' | '));assert a.is_visible('#lemb') and 'Segredo do Gui' in a.inner_text('#lemb');a.screenshot(path='/home/claude/t/d1.png')
    z.reload();z.wait_for_timeout(1300);assert z.is_hidden('#lemb')
    a.click('#lemb li:has-text("Protetor") button');a.wait_for_timeout(400);assert 'Protetor' not in a.inner_text('#l-lista');a.click('#lemb li button');a.wait_for_timeout(400);assert a.is_hidden('#lemb');t=[x for q,x in de('a') if q.startswith('cuidados/')];print([(x['title'],x['due']) for x in t]);assert {x['title']:x['due'] for x in t}=={'Protetor solar':str(H+D.timedelta(1)),'Segredo do Gui':str(H+D.timedelta(7))}
    a.reload();a.wait_for_timeout(1300);assert a.is_hidden('#lemb')
    # trocar de pessoa no aparelho tira os cuidados da outra; e volta ao destrocar
    a.click('#cfg');a.select_option('#c-me','b');a.click('#fc .go');a.wait_for_timeout(900);assert 'Segredo' not in a.evaluate("JSON.stringify(localStorage)");a.click('#da .x') if a.is_visible('#da') else 0
    a.click('#cfg');a.select_option('#c-me','a');a.click('#fc .go');a.wait_for_timeout(900);assert 'Segredo' in a.evaluate("JSON.stringify(localStorage)");a.click('#da .x') if a.is_visible('#da') else 0
    # sem internet
    ctx[1].set_offline(True);z.evaluate("location.hash='#casal'");z.wait_for_timeout(300);z.click('[data-de="2"]');z.click('#w-manda');z.wait_for_timeout(300);z.evaluate("location.hash='#individual'");z.click('[data-ki="Alongar"]');z.click('#fk .go');z.wait_for_timeout(300);logs();ctx[1].set_offline(False);z.evaluate("dispatchEvent(new Event('online'))");z.wait_for_timeout(2500);l=logs();print('depois da internet voltar:',l);assert l==[('gui','Carol tem um desejo','Tempo ao ar livre')] and len([1 for q,_ in de('b') if q.startswith('cuidados/')])==1
    print('erros',E);assert not E;print('OK')
