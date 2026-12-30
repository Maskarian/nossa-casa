# resumo das 9h separado por pessoa
import datetime as D
exec(open('t.py').read().split("print('código errado'")[0]); K=aux()['sub']['keys']
H=D.datetime.now(D.timezone(D.timedelta(hours=-3))).date();d=lambda n:str(H+D.timedelta(n))
for n,w in(('gui','a'),('carol','b'),('semdono','')): post('avisos',{'sub':{'endpoint':'https://fcm.googleapis.com/fcm/send/'+n,'keys':K},'dev':n,'who':w})
def T(i,t,w,due,**k): return {'id':i,'path':'tasks/'+i,'novo':True,'patch':{'room':'sala','rep':0,'done':False,'created':1,'title':t,'who':w,'due':due,**k}}
post('sync',{'quieto':True,'ops':[T('1','SoGui','a',d(0)),T('2','SoCarol','b',d(-1)),T('3','Dois','ab',d(0)),T('4','Futuro','a',d(5)),T('5','Feita','b',d(-1),done=True)]}); aux()
post('alarme',{'limpa':1}); G=[l for l in aux()['log'] if l['titulo']=='Hoje na casa'];assert len(G)==3,G;L={l['dest']:(l['texto'],l['url']) for l in G}
for k,v in L.items(): print(k,v)
assert L=={'gui':('Para hoje: SoGui, Dois','/#p-a'),'carol':('Para hoje: Dois. Atrasadas: SoCarol','/#p-b'),'semdono':('Para hoje: SoGui, Dois. Atrasadas: SoCarol','/')},L
post('sync',{'quieto':True,'ops':[{'id':'6','path':'tasks/3','patch':None},{'id':'7','path':'tasks/1','patch':None}]}); aux()
post('alarme',{'limpa':1}); r=[l['dest'] for l in aux()['log'] if l['titulo']=='Hoje na casa']; print('Guilherme sem nada hoje, então só:',r); assert sorted(r)==['carol','semdono'],r

sem=lambda n:str(((H+D.timedelta(n)).weekday()+1)%7)
W={'rep':7,'rev':True}
post('sync',{'quieto':True,'ops':[{'id':'8','path':'tasks/2','patch':None},T('9','Fogao','a',d(-7),sem=sem(0),**W),T('10','Vidros','a',d(-14),sem=sem(0),**W),T('11','Antiga','b',d(-7),rep=7)]}); aux()
post('alarme',{'limpa':1}); L={l['dest']:l['texto'] for l in aux()['log'] if l['titulo']=='Hoje na casa'};print(L)
assert L=={'gui':'Para hoje: Vidros','carol':'Para hoje: Fogao, Antiga','semdono':'Para hoje: Fogao, Vidros, Antiga'},L
print('OK')
