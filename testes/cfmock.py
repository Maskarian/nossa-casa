import json,email,re
from http.server import *
st={'sub':None,'scripts':{},'log':[]}
class H(BaseHTTPRequestHandler):
    def log_message(s,*a):0
    def r(s,c,d): b=json.dumps(d).encode(); s.send_response(c); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
    def go(s):
        b=s.rfile.read(int(s.headers.get('Content-Length') or 0)); p=s.path.split('?')[0]; m=s.command; print(m,p,s.headers.get('User-Agent'),flush=True)
        ok=lambda x:s.r(200,{'success':True,'result':x})
        if s.headers['Authorization']!='Bearer '+'k'*40: return s.r(403,{'success':False,'errors':[{'code':9109,'message':'Invalid access token'}]})
        if p=='/accounts': return ok([{'id':'acc1','name':'x'}])
        if p.endswith('/workers/subdomain'):
            if m=='PUT': st['sub']=json.loads(b)['subdomain']; return ok({'subdomain':st['sub']})
            return ok({'subdomain':st['sub']}) if st['sub'] else s.r(404,{'success':False,'errors':[{'code':10007,'message':'no subdomain'}]})
        if p.endswith('/workers/scripts'): return ok([{'id':k} for k in st['scripts']])
        if p.endswith('/scripts/nossa-casa') and m=='PUT':
            msg=email.message_from_bytes(b'Content-Type: '+s.headers['Content-Type'].encode()+b'\r\n\r\n'+b); ps={x.get_param('name',header='content-disposition'):x for x in msg.get_payload()}
            meta=json.loads(ps['metadata'].get_payload()); cod=ps['worker.js'].get_payload(decode=True); meta['bindings'][1]['text']='***'
            print(json.dumps(meta),ps['worker.js'].get_content_type(),cod==open('/home/claude/nv/out/worker.js','rb').read(),flush=True); st['scripts']['nossa-casa']=1; return ok({})
        if p.endswith('/nossa-casa/subdomain'): print(b.decode(),flush=True); return ok({})
        s.r(404,{'success':False,'errors':[{'code':7003,'message':'rota'}]})
    do_GET=do_PUT=do_POST=go
ThreadingHTTPServer(('127.0.0.1',8810),H).serve_forever()
