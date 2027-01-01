exec(open('t.py').read().split("print('código errado'")[0]);K=aux()['sub']['keys']
import datetime as D
H=D.datetime.now(D.timezone(D.timedelta(hours=-3))).date();sd=lambda d:(d.weekday()+1)%7
def prox(n,de=H):
    while sd(de)!=n: de+=D.timedelta(1)
    return de
doc=lambda t:([x for x in post('sync',{})['docs'].values() if x.get('title')==t] or [None])[0];br=lambda d:d.strftime('%d/%m')
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    def ap(w,h,eu,esc='light',dev=None):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=esc,locale='pt-BR',timezone_id='America/Sao_Paulo');g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto(U+'/#c='+C);g.wait_for_timeout(1300)
        if g.is_hidden('#dc'): g.click('#cfg')
        g.select_option('#c-me',eu);g.click('#fc .go');g.wait_for_timeout(300)
        if g.is_visible('#da'): g.click('#da .x')
        return g
    ir=lambda g,h:(g.evaluate("h=>location.hash='#'+h",h),g.wait_for_timeout(250))
    foto=lambda g,n:g.screenshot(path=f'/home/claude/t/{n}.png')
    a=ap(1100,860,'a');z=ap(390,844,'b')
    for g,w,n in((a,'a','gui'),(z,'b','carol')): post('avisos',{'sub':{'endpoint':'https://fcm.googleapis.com/fcm/send/'+n,'keys':K},'dev':json.loads(g.evaluate('localStorage.dev')),'who':w})
    # 1. ideia com dia, pessoa e revezamento
    ir(a,'cozinha');a.click('[data-idea="Limpar o fogão"]');a.wait_for_timeout(200);print('ideia abre:',a.input_value('#t-title'),a.input_value('#t-rep'),'|',a.inner_text('#t-dica'))
    a.click('#ft .go');assert a.is_visible('#dt') and 'erro' in a.get_attribute('#t-dica','class')
    a.click('#t-sem [data-ds="2"]');a.select_option('#t-who','ra');print(a.inner_text('#t-dica'));foto(a,'k1');a.click('#ft .go');a.wait_for_timeout(500)
    t=doc('Limpar o fogão');ter=prox(2);print({k:t[k] for k in('rep','sem','rev','who','due')},[(l['para'],l['titulo'],l['texto']) for l in aux()['log']]);assert (t['sem'],t['rev'],t['who'],t['due'])==('2',True,'a',str(ter))
    # 2. calendário mostra as próximas terças, alternando
    ir(a,'agenda')
    def lista(g,d):
        g.click('#g-hoje')
        while g.locator(f'[data-dia="{d}"]').count()==0: g.click('#g-prox')
        g.click(f'[data-dia="{d}"]');g.wait_for_timeout(80);g.click('#de .x') if g.is_visible('#de') else 0;return g.inner_text('#g-lista').split('Próximos comp')[0]
    r=[('Guilherme' if 'Guilherme' in x else 'Carol' if 'Carol' in x else '?') for x in(lista(a,ter+D.timedelta(7*i)) for i in range(8))];print('próximas terças:',r);assert r==['Guilherme','Carol']*4
    assert 'fogão' not in lista(a,ter+D.timedelta(8));foto(a,'k2')
    # 3. adição rápida com o botão de dia, no celular
    ir(z,'sala');z.fill('#q','Regar a horta');z.click('#qd');z.wait_for_timeout(200);z.click('#qds [data-ds="4"]');z.click('#qds [data-ds="1"]');foto(z,'k3');z.click('#qdok');print('botão:',z.inner_text('#qd'));z.click('#qw');z.click('#esc [data-w=rev]');z.wait_for_timeout(100);foto(z,'k4');z.click('#quick .go');z.wait_for_timeout(600);print(z.inner_text('#toast'));t=doc('Regar a horta');print({k:t.get(k) for k in('rep','sem','rev','who','due')});assert t['sem']=='14' and t['rev'] and t['who']=='b' and t['due']==str(min(prox(1),prox(4)));assert z.inner_text('#qd')=='Sem dia'
    z.fill('#q','Comprar pão');z.click('#qd');z.click('#qdp [data-q="1"]');z.wait_for_timeout(100);z.press('#q','Enter');z.wait_for_timeout(500);assert doc('Comprar pão')['due']==str(H+D.timedelta(1))
    z.fill('#q','Sem data');z.press('#q','Enter');z.wait_for_timeout(500);assert doc('Sem data')['due']=='' and doc('Sem data')['rep']==0
    print(z.inner_text('#lista').replace('\n',' | ')[:420]);foto(z,'k5')
    # 4. concluir: vai para a outra terça, com a outra pessoa
    ir(a,'cozinha');aux();a.click('.list li:has-text("fogão") .ck');a.wait_for_timeout(600);t=doc('Limpar o fogão');print(a.inner_text('#toast').split('\n')[0],t['due'],t['who'],[(l['titulo'],l['texto']) for l in aux()['log']]);assert (t['due'],t['who'])==(str(ter+D.timedelta(7)),'b')
    # 5. trocar o dia de uma tarefa já feita hoje
    a.click('.list li:has-text("fogão") .ed');a.wait_for_timeout(200);assert a.input_value('#t-who')=='rb';a.click('#t-sem [data-ds="2"]');a.click('#t-sem [data-ds="6"]');print(a.inner_text('#t-dica'));a.click('#ft .go');a.wait_for_timeout(500);t=doc('Limpar o fogão');assert (t['sem'],t['due'])==('6',str(prox(6,H+D.timedelta(1)))),t
    # 6. apagar pela lixeira, desfazer, apagar pela janela
    aux();z.wait_for_timeout(300);z.click('.list li:has-text("Sem data") .lixo');z.wait_for_timeout(500);print(z.inner_text('#toast').replace('\n',' / '));assert doc('Sem data') is None;z.click('#toast button');z.wait_for_timeout(500);assert doc('Sem data') and aux()['log']==[];z.click('.list li:has-text("Sem data") .lixo');z.wait_for_timeout(400);assert doc('Sem data') is None
    a.click('.list li:has-text("fogão") .ed');a.click('#dt .del');a.wait_for_timeout(500);print(a.inner_text('#toast').replace('\n',' / '));assert doc('Limpar o fogão') is None;a.click('#toast button');a.wait_for_timeout(500);t=doc('Limpar o fogão');assert t['sem']=='6' and t['rev']
    # 7. dia no meio da semana sem revezar, escolhido pela data da agenda
    ir(a,'agenda');lista(a,prox(5));a.click('#g-ta');a.fill('#t-title','Feira');a.select_option('#t-rep','7');a.select_option('#t-who','b');print(a.inner_text('#t-dica'));a.click('#ft .go');a.wait_for_timeout(400);t=doc('Feira');assert (t['sem'],t['due'],t['rev'],t['who'])==('5',str(prox(5)),False,'b')
    n=ap(360,740,'b','dark');ir(n,'cozinha');n.click('.list li:has-text("fogão") .ed');n.wait_for_timeout(250);foto(n,'k6');n.click('#dt .x');ir(n,'sala');foto(n,'k7');print('larg',n.evaluate('document.documentElement.scrollWidth'));ir(n,'agenda');foto(n,'k8')
    # 8. passa o tempo sem ninguém concluir: a vez muda sozinha
    r=[]
    for d in(0,1,7,14):
        c=b.new_context(locale='pt-BR',timezone_id='America/Sao_Paulo');g=c.new_page();q=prox(6,H+D.timedelta(1))+D.timedelta(d);g.clock.install(time=D.datetime(q.year,q.month,q.day,12,tzinfo=D.timezone(D.timedelta(hours=-3))));g.goto(U+'/#c='+C);g.clock.run_for(1500);g.wait_for_timeout(1200);g.clock.run_for(500);g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='#cozinha'");g.wait_for_timeout(300);r.append((br(q),g.inner_text('.list li:has-text("fogão") small')))
    for x in r: print(x)
    print('erros',E);assert not E;print('OK')
