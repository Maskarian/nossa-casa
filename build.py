import base64,re,hashlib,json,shutil,subprocess
A='app/'; V=json.load(open('versao.json',encoding='utf-8'))
def rep(s,a,b):
    assert s.count(a)==1,(s.count(a),a[:70]); return s.replace(a,b)
h=rep(open('src/index.html',encoding='utf-8').read(),'__VERSAO__',V['versao']); js=open('src/app.js',encoding='utf-8').read()
ids=re.findall(r'\sid="([^"]+)"',h); assert len(ids)==len(set(ids)),('id repetido na tela',sorted({i for i in ids if ids.count(i)>1}))
sw=open('src/sw.js',encoding='utf-8').read()
qr=open('node_modules/qrcode-generator/dist/qrcode.js',encoding='utf-8').read()
man=json.dumps({"name":"Nossa casa","short_name":"Nossa casa","description":"Tarefas da casa e plantas","lang":"pt-BR","id":"/","start_url":"/","scope":"/","display":"standalone","background_color":"#c3c9ae","theme_color":"#c3c9ae","icons":[{"src":"/icone.png","sizes":"512x512","type":"image/png"},{"src":"/icone-cheio.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},ensure_ascii=False)
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
arq={'/':{'c':'text/html; charset=utf-8','t':h},'/app.js':{'c':'text/javascript; charset=utf-8','t':js},'/qr.js':{'c':'text/javascript; charset=utf-8','t':qr},
'/app.webmanifest':{'c':'application/manifest+json','t':man},'/karla.woff2':{'c':'font/woff2','b':b(A+'karla-latin-wght-normal.woff2')},'/rokkitt.woff2':{'c':'font/woff2','b':b(A+'rokkitt-latin-wght-normal.woff2')},
'/icone.png':{'c':'image/png','b':b(A+'icone.png')},'/icone-cheio.png':{'c':'image/png','b':b('src/icone-cheio.png')}}
ver=hashlib.sha256((json.dumps(arq)+sw).encode()).hexdigest()[:10]
arq['/sw.js']={'c':'text/javascript; charset=utf-8','t':sw.replace('__VERSAO__',ver)}
w=rep(open('src/worker.js',encoding='utf-8').read(),'__SERVIDOR__',str(V['servidor']))
w=rep(w,'import { ARQUIVOS } from "./arquivos.js";','const ARQUIVOS = '+json.dumps(arq,ensure_ascii=False)+';')
w=rep(w,'//GUIA\n',open('src/guia.js',encoding='utf-8').read())
open('out/worker.js','w',encoding='utf-8').write(w); print(ver,len(w))
