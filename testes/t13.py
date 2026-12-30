import sys,os,threading,time,json
os.environ['LOCALAPPDATA']='/tmp/m6';sys.path.insert(0,'app');import casa as M,types
guard={};sys.modules['cofre']=types.SimpleNamespace(fechar=lambda t:t[::-1].encode(),abrir=lambda b:b.decode()[::-1])
M.CF='http://127.0.0.1:8810';ab=[];M.abrir_janela=lambda u:ab.append(u);real=M.pedir
def pedir(m,u,h=None,b=None,t=60):
    if '.workers.dev' in u: u='http://127.0.0.1:8800'+u.split('.workers.dev')[1];h={'Authorization':'Bearer codigo-de-teste-1234567890'}
    return real(m,u,h,b,t)
M.pedir=pedir
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    def tela():
        M.ESTADO.update(fase='inicio',texto='',erro='');n=len(ab);threading.Thread(target=M.configurar,daemon=True).start();time.sleep(1);g=b.new_page(viewport={'width':1000,'height':900});g.on('pageerror',lambda e:print('ERR',e));g.goto(ab[n]);g.wait_for_timeout(700);return g
    g=tela();g.click('#e-criar');g.fill('#chave','k'*40);g.check('#guardar');g.click('#f .go');g.wait_for_timeout(5000);print('pronto',g.is_visible('#pronto'),'guardou',M.COFRE.exists());c1=M.ler_config()['codigo']
    print('precisa atualizar?',M.falta_configurar())
    g=tela();print(g.inner_text('#t-criar'));g.click('#e-criar');g.wait_for_timeout(300);g.screenshot(path='/home/claude/t/k1.png');g.click('#agora');g.wait_for_timeout(5000);print('um clique:',g.is_visible('#pronto'),'mesmo convite',M.ler_config()['codigo']==c1)
    M.lembrar('x'*40);g=tela();g.click('#e-criar');g.click('#agora');g.wait_for_timeout(3000);print(g.inner_text('#erro'),'| apagou',not M.COFRE.exists(),'| caixa sumiu',g.is_hidden('#rapido'),'| passos visíveis',g.is_visible('#criar'))
