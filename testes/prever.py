# mostra a aba Plantas com qualquer número de regas, sem servidor
import sys,json
from playwright.sync_api import sync_playwright
R='/home/claude/nossa-casa/'
def paginas(b,w,h,esc='light',mov='reduce',esp=1):
    c=b.new_context(viewport={'width':w,'height':h},color_scheme=esc,reduced_motion=mov,device_scale_factor=esp,service_workers='block');g=c.new_page()
    g.on('pageerror',lambda e:print('ERR',e))
    js=open(R+'src/app.js',encoding='utf-8').read().rstrip();k=js.rindex('}');js=js[:k]+"\n;globalThis.__eval=c=>eval(c);globalThis.__n=(n,extra=[])=>{ready=true;failed='';codigo='x';names={a:'Guilherme',b:'Carol'};jardim={n,a:Math.ceil(n*.55),b:Math.floor(n*.45)};const h=today();plants=[{id:'1',name:'Jiboia da sala',room:'sala',every:7,last:add(h,-7),time:'09:00',bom:Math.min(20,Math.floor(n/3))},{id:'2',name:'Espada de São Jorge',room:'sala',every:14,last:add(h,-3),time:'09:00',bom:2}];view='plantas';document.querySelectorAll('dialog[open]').forEach(d=>d.close());render()}\n"+js[k:]
    def r(x):
        u=x.request.url.split('casa.test')[1].split('?')[0]
        if u=='/': return x.fulfill(content_type='text/html',body=open(R+'src/index.html',encoding='utf-8').read())
        if u=='/app.js': return x.fulfill(content_type='text/javascript',body=js)
        for a,n in(('/karla.woff2','karla-latin-wght-normal.woff2'),('/rokkitt.woff2','rokkitt-latin-wght-normal.woff2')):
            if u==a: return x.fulfill(content_type='font/woff2',body=open(R+'app/'+n,'rb').read())
        return x.fulfill(status=404,body='')
    c.route('**/*',r);g.goto('https://casa.test/');g.wait_for_timeout(500);return g
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch();g=paginas(b,1100,560);z=paginas(b,390,844)
        for n in map(int,sys.argv[1].split(',')):
            for q,s in((g,'d'),(z,'m')): q.evaluate('n=>__n(n)',n);q.wait_for_timeout(250);q.locator('#jardim').screenshot(path=f'/home/claude/t/w{s}{n}.png')
