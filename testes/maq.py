# simula um computador: python maq.py pasta quem
import sys,os,json,threading,time
os.environ['LOCALAPPDATA']=sys.argv[1]; sys.path.insert(0,'app'); import casa as M
M.DADOS.mkdir(parents=True,exist_ok=True)
M.abrir_janela=lambda u:print('JANELA',u,flush=True)
real=M.pedir
def pedir(m,u,h=None,b=None,t=60):
    if '.workers.dev' in u:
        u='http://127.0.0.1:8800'+u.split('.workers.dev')[1]
        if h and h['Authorization']!='Bearer '+'errado'*5: h={'Authorization':'Bearer codigo-de-teste-1234567890'}
    return real(m,u,h,b,t)
M.pedir=pedir; F=M.Fio; M.Fio=lambda e,c:F('http://127.0.0.1:8800','codigo-de-teste-1234567890'); M.CF='http://127.0.0.1:8810'
import fio; fio.SILENCIO=3
if len(sys.argv)>2 and sys.argv[2]=='vigia': M.vigiar(lambda *a,**k:print('AVISO',a,k,flush=True))
M.configurar(); print('CONFIG',json.dumps(M.ler_config()),flush=True)
if len(sys.argv)<=2: M.vigiar(lambda *a,**k:print('AVISO',a,k,flush=True))
