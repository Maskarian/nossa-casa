import subprocess,time,json,re,os,shutil,threading,zipfile,io,hashlib,http.server,functools,email,sys
from playwright.sync_api import sync_playwright
R='/tmp/u';shutil.rmtree(R,ignore_errors=True);os.makedirs(R+'/feed')
app=os.environ.get('APP','/home/claude/nv/app'); noar=lambda n:open(R+'/noar','w').write(str(n))
def pacote(v,serv,muda=None,extra=None,**k):
    arq={n:open(f'{app}/{n}','rb').read() for n in os.listdir(app) if n!='main.py' and os.path.isfile(f'{app}/{n}')}
    V=json.loads(arq['versao.json']);V.update(versao=v,servidor=serv,novidades=['Novidade da '+v,'<b>texto</b> puro']);arq['versao.json']=json.dumps(V).encode();arq['worker.js']=re.sub(rb'const SERVIDOR = \d+',b'const SERVIDOR = %d'%serv,arq['worker.js']);arq.update(muda or {})
    b=io.BytesIO()
    with zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED) as z:
        for n,c in {**arq,**(extra or {})}.items(): z.writestr(n,c)
    b=b.getvalue();open(f'{R}/feed/nossa-casa-{v}.zip','wb').write(b);json.dump({'versao':v,'programa':v,'minimo':'2.7','servidor':serv,'arquivo':f'nossa-casa-{v}.zip','tamanho':len(b),'sha256':hashlib.sha256(b).hexdigest(),'novidades':V['novidades'],**k},open(R+'/feed/ultima.json','w'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):0
feed=http.server.ThreadingHTTPServer(('127.0.0.1',8820),functools.partial(Q,directory=R+'/feed'));threading.Thread(target=feed.serve_forever,daemon=True).start()
class CF(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):0
    def r(s,c,d): b=json.dumps(d).encode();s.send_response(c);s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
    def go(s):
        b=s.rfile.read(int(s.headers.get('Content-Length') or 0));p=s.path.split('?')[0];ok=lambda x:s.r(200,{'success':True,'result':x})
        if s.headers['Authorization']!='Bearer '+'k'*40: return s.r(403,{'success':False,'errors':[{'code':9109,'message':'x'}]})
        if p=='/accounts': return ok([{'id':'a'}])
        if p.endswith('/workers/subdomain'): return ok({'subdomain':'casa-x'})
        if p.endswith('/scripts'): return ok([{'id':'nossa-casa'}])
        if p.endswith('/scripts/nossa-casa'): noar(int(re.search(rb'const SERVIDOR = (\d+)',b)[1]));open(R+'/codigo','w').write(re.search(rb'"CODIGO", "text": "([^"]+)',b)[1].decode())
        ok({})
    do_GET=do_PUT=do_POST=go
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8821),CF).serve_forever,daemon=True).start()
def pc(nome,dona,chave=None):
    P=f'{R}/{nome}';D=P+'/NossaCasa';os.makedirs(D);shutil.copytree(app,P+'/base');json.dump({'endereco':'https://nossa-casa.casa-x.workers.dev','codigo':'c'*30,'dona':dona,'dev':'pc-'+nome},open(D+'/config.json','w'));open(P+'/log','w')
    if chave: open(D+'/chave.bin','w').write(chave[::-1])
    return P
def abre(P,*a):
    open(P+'/log','w');return subprocess.Popen([sys.executable,'t24r.py',P,*a],stderr=open(P+'/err','w'))
L=lambda P:open(P+'/log').read()
def janela(P,t=15):
    for _ in range(t*5):
        m=re.findall('JANELA (.*)',L(P))
        if m: return m[-1]
        time.sleep(.2)
    raise SystemExit('sem janela '+L(P)+open(P+'/err').read())
conf=[]
def ok(n,c,d=''): conf.append(c);print('ok ' if c else 'FALHOU',n,d if not c else '')
with sync_playwright() as p:
    b=p.chromium.launch()
    def tela(P): g=b.new_page(viewport={'width':1000,'height':820},locale='pt-BR');g.on('pageerror',lambda e:print('ERR',e));g.goto(janela(P));g.wait_for_timeout(500);return g
    def espera(g,s,t=40000): g.wait_for_selector(s,state='visible',timeout=t)
    # 1. Guilherme, chave lembrada: um clique
    noar(8);pacote('2.8',9);P=pc('gui',True,'k'*40);abre(P,'--atualizar');g=tela(P);espera(g,'#nova');ok('mostra a 2.8',g.inner_text('#n-tit')=='Versão 2.8 disponível' and '<b>texto</b> puro' in g.inner_text('#n-lista'));g.screenshot(path='/home/claude/t/u1.png')
    u=g.url;g.click('#n-sim');espera(g,'#pronto');ok('mesma janela, versão nova assumiu',g.url!=u and "VERSAO 2.8 ['--assumir=2.8']" in L(P),L(P));ok('foi para a internet',open(R+'/noar').read()=='9' and open(R+'/codigo').read()=='c'*30);time.sleep(9);ok('a versão antiga já fechou',subprocess.run(['pgrep','-fc','t24r.py /tmp/u/gui'],capture_output=True,text=True).stdout.strip()=='0')
    j=re.findall('JANELA (.*)',L(P));ok('abre o app',j[-1].startswith('https://nossa-casa.casa-x.workers.dev/#c='),j)
    abre(P);time.sleep(3);ok('próxima abertura já na 2.8','VERSAO 2.8 []' in L(P) and 'workers.dev' in janela(P),L(P))
    abre(P,'nossacasa:atualizar/');g=tela(P);espera(g,'#emdia');ok('já é a mais nova',g.inner_text('#d-tit')=='Você está com a versão 2.8, a mais nova',g.inner_text('#d-tit'));g.click('#d-abrir');espera(g,'#pronto')
    # 2. sem chave lembrada: pede só a chave
    noar(8);Q2=pc('semchave',True);abre(Q2,'--atualizar');g=tela(Q2);espera(g,'#n-sim');g.click('#n-sim');espera(g,'#falta');g.screenshot(path='/home/claude/t/u2.png',full_page=True);ok('pede a chave',g.is_visible('#chave') and g.is_hidden('#s1') and not g.is_checked('#guardar'));g.fill('#chave','k'*40);g.check('#guardar');g.click('#f .go');espera(g,'#pronto');ok('publicou e lembrou',open(R+'/noar').read()=='9' and os.path.exists(Q2+'/NossaCasa/chave.bin'))
    # 2b. chave guardada que não vale mais
    noar(8);Q3=pc('chaveruim',True,'z'*40);abre(Q3,'--atualizar');g=tela(Q3);espera(g,'#n-sim');g.click('#n-sim');espera(g,'#erro');g.wait_for_timeout(2500);ok('chave vencida pede outra','não vale mais' in g.inner_text('#erro') and g.is_visible('#chave'),g.inner_text('main'))
    # 3. Carol
    noar(9);pacote('2.8',9,programa='2.7');C=pc('carol',False);abre(C,'--atualizar');g=tela(C);espera(g,'#emdia');ok('Carol: mudou só a internet, nada a fazer',True)
    pacote('2.8',9);C2=pc('carol2',False);abre(C2,'--atualizar');g=tela(C2);espera(g,'#n-sim');g.click('#n-sim');espera(g,'#pronto');ok('Carol: um clique, sem chave','VERSAO 2.8' in L(C2))
    # 4. pacote adulterado, nomes perigosos, endereço fora do ar
    H=pc('ruins',True,'k'*40);pacote('2.8',9,sha256='0'*64);abre(H,'--atualizar');g=tela(H);espera(g,'#n-sim');g.click('#n-sim');espera(g,'#erro');ok('adulterado é recusado','Nada foi mudado' in g.inner_text('#erro') and not os.path.exists(H+'/NossaCasa/versoes/2.8'),g.inner_text('#erro'));g.screenshot(path='/home/claude/t/u3.png')
    pacote('2.8',9,extra={'../fora.py':b'x'});g.click('#n-sim');g.wait_for_timeout(3000);ok('nome perigoso é recusado',g.is_visible('#erro') and not os.path.exists(H+'/NossaCasa/fora.py') and os.listdir(H+'/NossaCasa/versoes')==[],os.listdir(H+'/NossaCasa'))
    pacote('2.8',9);g.click('#n-nao');espera(g,'#pronto');ok('Depois abre o app',L(H).strip().split('JANELA ')[-1].startswith('https'),L(H));time.sleep(7);abre(H);ok('não insiste no mesmo dia',janela(H).startswith('https'))
    c=json.load(open(H+'/NossaCasa/config.json'));c['adiada_ate']=0;json.dump(c,open(H+'/NossaCasa/config.json','w'));abre(H);ok('no outro dia lembra ao abrir','127.0.0.1' in janela(H))
    # 5. versão com defeito volta para a anterior
    for nome,v,mod in(('erro ao abrir','2.9',{'casa.py':open(app+'/casa.py','rb').read()+b'\ndef main():\n    raise RuntimeError("defeito")\n'}),('fecha de repente','2.10',{'casa.py':open(app+'/casa.py','rb').read()+b'\ndef main():\n    os._exit(3)\n'})):
        noar(9);pacote(v,9,muda=mod);X=pc('d'+v,True,'k'*40);abre(X,'--atualizar');g=tela(X);espera(g,'#n-sim');g.click('#n-sim')
        if v=='2.9': espera(g,'#emdia');ok(nome+': avisa e continua na 2.7','não abriu neste computador' in g.inner_text('#erro') and 'versão 2.7' in g.inner_text('#d-tit'),g.inner_text('main'));g.screenshot(path='/home/claude/t/u4.png')
        else:
            espera(g,'#erro',70000);ok(nome+': avisa',True)
            for _ in range(3): abre(X).wait()
        time.sleep(1);abre(X);ok(nome+': volta para a 2.7 e não oferece de novo','VERSAO 2.7' in (janela(X) and L(X)) and janela(X).startswith('https'),L(X))
    pacote('2.11',9);abre(X,'--atualizar');g=tela(X);espera(g,'#n-sim');g.click('#n-sim');espera(g,'#pronto');ok('a correção seguinte instala',"VERSAO 2.11" in L(X));time.sleep(21);ok('limpa as antigas',os.listdir(X+'/NossaCasa/versoes')==['2.11'],os.listdir(X+'/NossaCasa/versoes'))
    # 6. pede instalador; sem internet
    pacote('3.0',9,minimo='3.0');I=pc('inst',True,'k'*40);abre(I,'--atualizar');g=tela(I);espera(g,'#nova');ok('avisa que precisa do instalador',g.is_visible('#n-pagina') and g.is_hidden('#n-sim'))
    feed.shutdown();feed.server_close();O=pc('off',True,'k'*40);abre(O,'--atualizar');g=tela(O);espera(g,'#erro');ok('sem internet: explica','Confira a internet' in g.inner_text('#erro') and g.is_visible('#d-abrir'),g.inner_text('main'));g.click('#d-abrir');espera(g,'#pronto');O2=pc('off2',True,'k'*40);t=time.time();abre(O2);janela(O2);ok('abre normal sem internet',time.time()-t<4)
print(sum(conf),'de',len(conf));sys.exit(not all(conf))
