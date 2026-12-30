# tarefas semanais: servidor e tela contra um cálculo independente em Python
import subprocess,json,datetime as D,random
src=open('src/worker.js',encoding='utf-8').read(); srv=src[src.index('const FUSO'):src.index('export class Casa')]
app=open('src/app.js',encoding='utf-8').read(); pega=lambda a,b:app[app.index(a):app.index(b,app.index(a))]
cli="let H='';const REP={},iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const today=()=>H,add=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n))};const outro=w=>w==='a'?'b':'a';"+pega('const SEM=','const DS=')
random.seed(9);cs=[];base=D.date(2026,12,1)
for _ in range(4000):
    due=base+D.timedelta(random.randrange(500));hoje=due+D.timedelta(random.randrange(-20,45));sem=''.join(sorted(random.sample('0123456',random.choice([1,1,1,2,3,7]))))
    if random.random()<.9:
        while str((due.weekday()+1)%7) not in sem: due+=D.timedelta(1)
    cs.append(dict(due=str(due),hoje=str(hoje),sem=sem,rep=7,rev=random.random()<.7,who=random.choice(['a','b','ab']),time='08:30',done=False,s=str(due+D.timedelta(random.randrange(-3,60))),ms=int((D.datetime(hoje.year,hoje.month,hoje.day,random.randrange(24),random.randrange(60),tzinfo=D.timezone(D.timedelta(hours=-3)))).timestamp()*1000)))
X=D.date.fromisoformat; seg=lambda d:d-D.timedelta(d.weekday())
def vez(c,d): return c['who'] if c['who']=='ab' or not c['rev'] or ((seg(d)-seg(X(c['due']))).days//7)%2==0 else 'ba'['ab'.index(c['who'])]
no=lambda c,d:str((d.weekday()+1)%7) in c['sem']
def rolar(c):
    d,h=X(c['due']),X(c['hoje']); r=d
    while d<=h:
        if no(c,d): r=max(r,d)
        d+=D.timedelta(1)
    return [str(r),vez(c,r)]
def prox(c):
    d=X(c['due']);k=d
    while True:
        t=int(D.datetime(k.year,k.month,k.day,8,30,tzinfo=D.timezone(D.timedelta(hours=-3))).timestamp()*1000)
        if (k==d or no(c,k)) and t>c['ms']: return [t,str(k),vez(c,k)]
        k+=D.timedelta(1)
def prev(c):
    s=X(c['s'])
    return [str(s),vez(c,s)] if s>X(c['hoje']) and s>X(c['due']) and no(c,s) else None
json.dump(cs,open('/tmp/c.json','w'))
def js(cod,exp): 
    open('/tmp/d.mjs','w').write(cod+'\nimport fs from "fs";const c=JSON.parse(fs.readFileSync("/tmp/c.json"));console.log(JSON.stringify(c.map(t=>'+exp+')))'); return json.loads(subprocess.run(['node','/tmp/d.mjs'],capture_output=True,text=True,check=True,env={'TZ':'America/Sao_Paulo','PATH':'/usr/local/bin:/usr/bin:/bin'}).stdout)
S=js(srv,'{const r=rolar(t,t.hoje),p=proximo("tasks",t,t.ms);return[[r.due,r.who],[p.t,p.dia,p.who]]}');T=js(cli,'{H=t.hoje;const r=rolar(t),p=preve(t,t.s);return[[r.due,r.who],p&&[p.due,p.who]]}')
e=[0]*4;ex=None
for c,s,t in zip(cs,S,T):
    for i,(v,q) in enumerate(((s[0],rolar(c)),(s[1],prox(c)),(t[0],rolar(c)),(t[1],prev(c)))):
        if v!=q: e[i]+=1;ex=ex or (i,c,v,q)
print('4000 casos; erros servidor rolar/proximo, tela rolar/calendário:',e,ex or '')
print(js(srv,'0')[:0] or [subprocess.run(['node','--input-type=module','-e',srv+f'\nconsole.log(todaSemana("{d}"))'],capture_output=True,text=True).stdout.strip() for d in('2','06','24','12345','0123456','0','135')])
assert e==[0]*4
