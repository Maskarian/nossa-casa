# faz o papel do computador: python t24r.py PASTA [argumentos do programa]
import sys,os,json,importlib,types,subprocess
P=sys.argv[1]; os.environ['LOCALAPPDATA']=P; base=P+'/base'; sys.argv=[base+'/main.py',*sys.argv[2:]]; sys.path.insert(0,base)
sys.modules['cofre']=types.SimpleNamespace(fechar=lambda t:t[::-1].encode(),abrir=lambda b:b.decode()[::-1])
log=lambda *a:print(*a,file=open(P+'/log','a'),flush=True)
real=importlib.import_module
def imp(n,*a):
    m=real(n,*a)
    if n=='casa':
        log('VERSAO',m.VERSAO,sys.argv[1:]); m.CF='http://127.0.0.1:8821'; m.atualizar.FONTE='http://127.0.0.1:8820/'; m.abrir_janela=lambda u:log('JANELA',u); m.com_windows=lambda l=None:True
        m.chamar=lambda *x:subprocess.Popen([sys.executable,'/home/claude/nv/t24r.py',P,*x]); m.ficar_no_relogio=lambda e=0:log('BANDEJA',m.VERSAO)
        ped=m.pedir
        def pedir(me,u,h=None,b=None,t=60):
            if '.workers.dev/api/versao' in u: return 200,json.dumps({'versao':int(open(P+'/../noar').read())}).encode()
            if '.workers.dev' in u: return 200,b'{"n":1,"avisos":[]}'
            return ped(me,u,h,b,t)
        m.pedir=pedir
    return m
importlib.import_module=imp; sub=subprocess.Popen
import main as B
B.subprocess=types.SimpleNamespace(Popen=lambda a,**k:sub([sys.executable,'/home/claude/nv/t24r.py',P,*a[3:]]))
B.main()
