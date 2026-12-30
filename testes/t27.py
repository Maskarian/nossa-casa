# o programa 2.7 instalado baixa o pacote de verdade que vai ser publicado
src=open('t24.py').read();exec(src[:src.index('with sync_playwright() as p:')])
V=json.load(open('/home/claude/nossa-casa/versao.json'));F='/home/claude/nossa-casa/atualizacoes'
for n in os.listdir(F): shutil.copy(f'{F}/{n}',R+'/feed')
with sync_playwright() as p:
    b=p.chromium.launch();noar(json.load(open(app+'/versao.json'))['servidor'])
    P=pc('gui',True,'k'*40);abre(P,'--atualizar');g=b.new_page(viewport={'width':1000,'height':700});g.goto(janela(P));g.wait_for_selector('#n-sim',state='visible');print(g.inner_text('#n-tit'),'|',g.inner_text('#n-lista').replace('\n',' | '));g.screenshot(path='/home/claude/t/v4.png')
    g.click('#n-sim');g.wait_for_selector('#pronto',state='visible',timeout=60000);ok('Guilherme: um clique e foi para a internet',open(R+'/noar').read()==str(V['servidor']) and f"VERSAO {V['versao']}" in L(P),L(P))
    C=pc('carol',False);abre(C,'--atualizar');g=b.new_page();g.goto(janela(C));g.wait_for_selector('#emdia',state='visible');ok('computador da Carol: nada a fazer',True)
print(sum(conf),'de',len(conf));sys.exit(not all(conf))
