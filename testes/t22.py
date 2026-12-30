# lembrete com hora de tarefa semanal que ficou para trás: toca hoje, para quem é a vez, uma vez só
import datetime as D
exec(open('t.py').read().split("print('código errado'")[0]);K=aux()['sub']['keys'];Z=D.timezone(D.timedelta(hours=-3))
for n,w in(('gui','a'),('carol','b')): post('avisos',{'sub':{'endpoint':'https://fcm.googleapis.com/fcm/send/'+n,'keys':K},'dev':n,'who':w})
q=D.datetime.now(Z)+D.timedelta(seconds=75);h=q.strftime('%H:%M');due=(q-D.timedelta(7)).date()
post('sync',{'who':'a','dev':'gui','ops':[{'id':'r1','path':'tasks/r1','novo':True,'patch':{'title':'Lixo','room':'cozinha','who':'a','rev':True,'rep':7,'sem':str((q.weekday()+1)%7),'due':str(due),'time':h,'done':False,'created':1}}]});aux()
print('esperando',h);time.sleep(82);l=[(x.get('dest') or x['para'],x['titulo'],x['texto']) for x in aux()['log'] if 'Lixo' in x['titulo']];print(l)
assert len(l)==1 and l[0][0] in('b','carol') and l[0][1]=='Lembrete: Lixo',l
# valor estranho no campo novo é ignorado
post('sync',{'ops':[{'id':'r2','path':'tasks/r1','patch':{'sem':'9;x'}}]});assert post('sync',{})['docs']['tasks/r1']['sem']!='9;x';print('OK')
