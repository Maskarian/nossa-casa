# atualizar da 2.6, e agendar sem internet
exec(open('t.py').read().split("print('código errado'")[0])
import subprocess,shutil,datetime as D
H=D.datetime.now(D.timezone(D.timedelta(hours=-3))).date();P=[];shutil.rmtree('/tmp/dop',ignore_errors=True);shutil.rmtree('/tmp/perfil',ignore_errors=True)
def liga(a): [y.terminate() for y in P];time.sleep(1);P.append(subprocess.Popen(['node','srvq.mjs',a],stdout=open('/tmp/q.log','w'),stderr=subprocess.STDOUT));time.sleep(7)
try:
  liga('out/v28.js')
  with sync_playwright() as p:
    c=p.chromium.launch_persistent_context('/tmp/perfil',viewport={'width':1100,'height':700},locale='pt-BR',timezone_id='America/Sao_Paulo');g=c.pages[0];g.goto(U+'/#c='+C);g.wait_for_timeout(2500)
    if g.is_visible('#dc'): g.select_option('#c-me','a');g.click('#fc .go');g.wait_for_timeout(400)
    if g.is_visible('#da'): g.click('#da .x')
    g.evaluate("location.hash='#cozinha'");g.wait_for_timeout(200);g.click('[data-idea="Limpar o fogão"]');g.click('#t-sem [data-ds="%d"]'%((H.weekday()+1)%7));g.click('#ft .go');g.wait_for_timeout(700);print('na 2.6:',g.inner_text('.list small'),g.locator('.lixo').count())
    liga('out/worker.js');g.wait_for_timeout(1000);h=c.new_page();h.goto(U+'/#c='+C);h.wait_for_timeout(10000);print('atualizou:','Versão '+json.load(open('versao.json'))['versao'] in h.content())
    i=c.new_page();E=[];i.on('pageerror',lambda e:E.append(str(e)));i.goto(U+'/#cozinha');i.wait_for_timeout(1800);print('na 2.7:',i.inner_text('.list small'),'lixeiras',i.locator('.lixo').count());assert 'toda terça' in i.inner_text('.list small') or H.weekday()!=1
    i.click('.list .ck');i.wait_for_timeout(500);t=[x for x in post('sync',{})['docs'].values() if x.get('title')=='Limpar o fogão'][0];assert t['due']==str(H+D.timedelta(7)),t
    c.set_offline(True);i.fill('#q','Sem rede');i.click('#qd');i.click('#qds [data-ds="3"]');i.click('#qdok');i.click('#quick .go');i.wait_for_timeout(500);i.click('.list li:has-text("fogão") .lixo');i.wait_for_timeout(400);print(i.inner_text('#st'));c.set_offline(False);i.evaluate("dispatchEvent(new Event('online'))");i.wait_for_timeout(2500)
    d={x['title']:x for x in post('sync',{})['docs'].values() if 'title' in x};print(list(d),d['Sem rede']['sem']);assert list(d)==['Sem rede'] and d['Sem rede']['sem']=='3' and not E,E;c.close()
  print('OK')
finally: [y.terminate() for y in P]
