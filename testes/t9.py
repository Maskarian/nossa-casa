exec(open('t.py').read().split("print('código errado'")[0])
import datetime as D,random
H=D.datetime.now(D.timezone(D.timedelta(hours=-3))).date(); d=lambda n:str(H+D.timedelta(n))
from PIL import Image,ImageDraw
im=Image.new('RGB',(640,480),(120,150,100));dr=ImageDraw.Draw(im)
for i in range(60): x,y=random.randrange(640),random.randrange(480);dr.ellipse((x,y,x+90,y+60),fill=(60+random.randrange(50),100+random.randrange(60),60))
im.save('/tmp/f.jpg')
n=[0]
def S(ops,who):
    for i in range(0,len(ops),100): post('sync',{'dev':'s','who':who,'quieto':True,'ops':[{'id':f'{time.time_ns()}{j}',**o} for j,o in enumerate(ops[i:i+100])]})
S([{'path':'config/casa','novo':True,'patch':{'a':'Ana','b':'Beto'}},{'path':'plants/x','novo':True,'patch':{'name':'Jiboia da sala','room':'sala','every':1,'last':d(-60),'time':'08:00'}},{'path':'plants/y','novo':True,'patch':{'name':'Orquídea','room':'quarto-casal','every':7,'last':d(-5),'time':'09:00'}}],'a')
for k in range(1,55): S([{'path':'plants/x','patch':{'last':d(-60+k),'by':'ab'[k%2],'regou':k}}],'ab'[k%2])
S([{'path':'plants/x','patch':{'every':7}}],'a')
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':1100,'height':820},timezone_id='America/Sao_Paulo',locale='pt-BR');g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' else 0)
    c.route('**/*.wikimedia.org/**',lambda r:r.fulfill(path='/tmp/f.jpg',content_type='image/jpeg'))
    g.goto(U+'/#c='+C);g.wait_for_timeout(1300);g.select_option('#c-me','a');g.click('#fc .go');g.evaluate("location.hash='#plantas'");g.wait_for_timeout(500);print(g.inner_text('#jardim'));g.screenshot(path='/home/claude/t/g1.png')
    g.click('.ed >> text=Jiboia');g.wait_for_timeout(1500);g.screenshot(path='/home/claude/t/g2.png');print('foto',g.is_visible('#g-foto'),g.evaluate("document.querySelector('#g-foto').naturalWidth"));g.click('[data-f=fechar]')
    src=g.evaluate("fetch('/app.js').then(r=>r.text())");i=src.index('function desenho(n){');j=src.index('// a janela da descrição')
    q=b.new_page(viewport={'width':1300,'height':190});q.set_content('<body style="background:#c3c9ae;margin:0;display:flex"></body>');q.evaluate("(f)=>{const desenho=new Function(f+';return desenho')();document.body.innerHTML=[0,1,4,10,20,30,38,46,54,69].map(n=>`<div style='width:130px;text-align:center;font:14px sans-serif'><svg viewBox='0 0 120 140' width='125'>${desenho(n)}</svg>${n}</div>`).join('')}",src[i:j]);q.screenshot(path='/home/claude/t/g3.png')
