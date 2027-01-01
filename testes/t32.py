# lista de compras: dois aparelhos, vários itens, setores, repetidos, limpar, comprar de novo e sem internet
exec(open('t.py').read().split("print('código errado'")[0])
docs=lambda:[x for p,x in post('sync',{})['docs'].items() if p.startswith('compras/')]
with sync_playwright() as p:
    b=p.chromium.launch();E=[];ctx=[]
    def ap(eu,w):
        c=b.new_context(viewport={'width':w,'height':844},locale='pt-BR',timezone_id='America/Sao_Paulo');ctx.append(c);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto(U+'/#c='+C);g.wait_for_timeout(1300)
        if g.is_hidden('#dc'): g.click('#cfg')
        g.select_option('#c-me',eu);g.click('#fc .go');g.wait_for_timeout(400);g.click('#da .x') if g.is_visible('#da') else 0
        g.click('#mn');g.click('#menu a:has-text("Lista de compras")');g.wait_for_timeout(400);assert g.is_visible('#compras') and g.is_hidden('#menu');return g
    a=ap('a',390);z=ap('b',1100);aux()
    def por(g,t): g.fill('#m-novo',t);g.press('#m-novo','Enter');g.wait_for_timeout(700)
    por(a,'leite, 2 kg de arroz, pães, 1,5 kg de carne moída, papel higiênico, limões, água sanitária, 12 ovos, pilha')
    d={x['title']:(x['qtd'],x['setor']) for x in docs()};print(d)
    assert d=={'Leite':('','frios'),'Arroz':('2 kg','mercearia'),'Pães':('','padaria'),'Carne moída':('1,5 kg','carnes'),'Papel higiênico':('','higiene'),'Limões':('','feira'),'Água sanitária':('','limpeza'),'Ovos':('12','frios'),'Pilha':('','outros')}
    assert '9 itens' in z.inner_text('#m-sub')
    por(z,'LEITE');assert 'já está' in z.inner_text('#toast') and len(docs())==9
    z.click('#m-lista .ck[aria-label="Comprado: Leite"]');z.click('#m-lista .ck[aria-label="Comprado: Arroz"]');z.wait_for_timeout(700);assert '7 itens' in a.inner_text('#m-sub') and 'Leite' in a.inner_text('#m-ok')
    a.click('#m-limpa');a.wait_for_timeout(600);assert 'Leite' not in z.inner_text('#m-ok') and 'Leite' in z.inner_text('#m-velhos');a.click('#toast button');a.wait_for_timeout(600);assert 'Leite' in z.inner_text('#m-ok')
    a.click('#m-limpa');a.wait_for_timeout(600);z.click('#m-velhos button:text-is("Arroz")');z.wait_for_timeout(600);assert 'Arroz' in a.inner_text('#m-lista') and len(docs())==9
    a.click('#m-lista .ed:has-text("Pilha")');a.fill('#m-qtd','4 pilhas AA');a.select_option('#m-setor','mercearia');a.click('#fm .go');a.wait_for_timeout(600);assert '4 pilhas AA' in z.inner_text('#m-lista')
    z.click('.lixo[aria-label="Tirar Pilha da lista"]');z.wait_for_timeout(500);assert len(docs())==8;z.click('#toast button');z.wait_for_timeout(500);assert len(docs())==9
    ctx[0].set_offline(True);por(a,'café');assert 'Café' in a.inner_text('#m-lista');ctx[0].set_offline(False);a.evaluate("dispatchEvent(new Event('online'))");a.wait_for_timeout(2500);assert 'Café' in z.inner_text('#m-lista')
    por(a,'<b>x</b>');assert '<b>x</b>' in z.inner_text('#m-lista')
    n=len([1 for l in aux()['log']]);print('avisos mandados',n,'erros',E);assert n==0 and not E;print('OK')
