# funções de data do servidor, conferidas contra um cálculo independente em Python
import subprocess,json,datetime as D,calendar,random
src=open('out/worker.js').read(); a=src.index('const FUSO'); b=src.index('// só os serviços de notificação') if src.index('// só os serviços de notificação')>a else src.index('export class Casa')
code=src[a:b].split('export class Casa')[0]
random.seed(4); casos=[]
for _ in range(3000):
    d=D.date(2026,1,1)+D.timedelta(random.randrange(900)); 
    if random.random()<.3: d=D.date(random.choice([2026,2027,2028]),random.choice([1,2,3,5,12]),1); d=d.replace(day=calendar.monthrange(d.year,d.month)[1])
    casos.append(dict(date=str(d),time=random.choice(['','00:00','15:30','23:59']),lem=random.choice([0,10,60,1440,10080]),rep=random.choice(['','semana','mes','ano']),dep=int(D.datetime(2026,1,1,tzinfo=D.timezone.utc).timestamp()*1000)+random.randrange(900*86400)*1000))
def cai(c,s):
    a=D.date.fromisoformat(c['date'])
    if s<a: return False
    if not c['rep']: return s==a
    if c['rep']=='semana': return (s-a).days%7==0
    return s.day==min(a.day,calendar.monthrange(s.year,s.month)[1]) and (c['rep']=='mes' or s.month==a.month)
Z=D.timezone(D.timedelta(hours=-3))
def esp(c):
    h,m=map(int,(c['time'] or '09:00').split(':')); s=D.datetime.fromtimestamp(c['dep']/1000,Z).date()-D.timedelta(1)
    if not c['rep']: s=D.date.fromisoformat(c['date']); lim=1
    else: s=max(s,D.date.fromisoformat(c['date'])); lim=1500
    for i in range(lim):
        x=s+D.timedelta(i)
        if cai(c,x):
            t=int((D.datetime(x.year,x.month,x.day,h,m,tzinfo=Z)-D.timedelta(minutes=c['lem'])).timestamp()*1000)
            if t>c['dep']: return [t,str(x)]
    return None
open('/tmp/d.mjs','w').write(code+'\nimport fs from "fs";const c=JSON.parse(fs.readFileSync("/tmp/c.json"));console.log(JSON.stringify(c.map(e=>{const r=proximo("events",e,e.dep);return r&&[r.t,r.dia]})))')
json.dump(casos,open('/tmp/c.json','w')); r=json.loads(subprocess.run(['node','/tmp/d.mjs'],capture_output=True,text=True,check=True).stdout)
err=[(c,x,esp(c)) for c,x in zip(casos,r) if x!=esp(c)]; print('datas conferidas',len(casos),'erros',len(err),err[:2])
