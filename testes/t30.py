# aba Saúde: contas dos horários e, com dois aparelhos, avisos de verdade na hora
import subprocess,time
J=r"""const fs=require('fs');const s=fs.readFileSync('src/worker.js','utf8');const i=s.indexOf('const FUSO'),j=s.indexOf('export class Casa');eval(s.slice(i,j).replace(/const (\w+) ?=/g,'var $1 =')+`
const T=(d,h)=>instante(d,h),f=(x,a,b)=>{const r=[];for(let n=proximo('saude',x,a);n&&n.t<=b;n=proximo('saude',x,n.t))r.push(new Date(n.t+FUSO).toISOString().slice(5,16)+'/'+n.l.map(o=>o.dia.slice(8)+' '+o.h+(o.e?'+':'')).join('&'));return r};
const B={aviso:true,rep:1,ini:'2026-12-01',fim:''},ck=(n,a,b)=>{const ok=JSON.stringify(a)===JSON.stringify(b);console.log(ok?'ok':'ERRO',n,ok?'':JSON.stringify(a));if(!ok)process.exitCode=1};
ck('todo dia, de novo e no mesmo instante',f({...B,horas:'08:00,08:15',dnv:true},T('2026-12-30','07:00'),T('2026-12-30','23:00')),['12-30T08:00/30 08:00','12-30T08:15/30 08:00+&30 08:15','12-30T08:30/30 08:15+']);
ck('vira a meia-noite',f({...B,horas:'00:00,23:50',dnv:true},T('2026-12-30','23:00'),T('2026-12-31','01:00')),['12-30T23:50/30 23:50','12-31T00:00/31 00:00','12-31T00:05/30 23:50+','12-31T00:15/31 00:00+']);
ck('dia sim, dia não',f({...B,horas:'10:00',rep:2},T('2026-12-01','00:00'),T('2026-12-06','00:00')),['12-01T10:00/01 10:00','12-03T10:00/03 10:00','12-05T10:00/05 10:00']);
ck('seg e sex',f({...B,horas:'10:00',rep:7,sem:'15'},T('2026-12-26','00:00'),T('2027-01-02','00:00')),['12-28T10:00/28 10:00','01-01T10:00/01 10:00']);
ck('fim',f({...B,horas:'10:00',fim:'2026-12-02'},T('2026-12-01','12:00'),T('2026-12-09','00:00')),['12-02T10:00/02 10:00']);
ck('começo longe',f({...B,horas:'10:00',ini:'2027-03-01'},T('2026-12-01','12:00'),T('2027-03-01','23:00')),['03-01T10:00/01 10:00']);
ck('desligado',f({...B,aviso:false,horas:'10:00'},0,1e13),[]);
const l={t:1,l:[{dia:'2026-12-30',h:'08:00',e:15}]};ck('marcado não repete',avisoSaude({...B,tipo:'remedio',title:'X',dia:'2026-12-30',feitas:'08:00'},'p',l),[]);ck('meta de água cumprida',avisoSaude({...B,tipo:'agua',meta:3,n:3,dia:'2026-12-30'},'p',l),[]);
ck('discreto',JSON.stringify(avisoSaude({...B,tipo:'remedio',title:'SEGREDO',disc:true},'p',l)).includes('SEGREDO'),false);`);"""
import os
r=subprocess.run(['node','-e',J],capture_output=True,text=True);print(r.stdout,r.stderr[-600:]);assert r.returncode==0
exec(open('t.py').read().split("print('código errado'")[0]);K=aux()['sub']['keys']
import datetime as D
Z=D.timezone(D.timedelta(hours=-3));logs=lambda:[(l['para'],l['titulo'],l['texto'],l['url']) for l in aux()['log']]
docs=lambda:{p:x for p,x in post('sync',{'who':'a'})['docs'].items() if p.startswith('saude/')}
with sync_playwright() as p:
    b=p.chromium.launch();E=[];ctx=[]
    def ap(w,h,eu):
        c=b.new_context(viewport={'width':w,'height':h},locale='pt-BR',timezone_id='America/Sao_Paulo');ctx.append(c);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto(U+'/#c='+C);g.wait_for_timeout(1300)
        if g.is_hidden('#dc'): g.click('#cfg')
        g.select_option('#c-me',eu);g.click('#fc .go');g.wait_for_timeout(400);g.click('#da .x') if g.is_visible('#da') else 0;return g
    a=ap(1100,860,'a');z=ap(390,844,'b')
    for g,w,n in((a,'a','gui'),(z,'b','carol')): post('avisos',{'sub':{'endpoint':'https://fcm.googleapis.com/fcm/send/'+n,'keys':K},'dev':json.loads(g.evaluate('localStorage.dev')),'who':w})
    def novo(g,tp,w,nome='',h='',**o):
        g.click(f'#s-abas a[href="#saude-{tp}"]');g.click(f'[data-sn={tp}][data-w={w}]')
        if nome: g.fill('#s-title',nome)
        if h: g.fill('#s-horas input',h)
        for k,v in o.items(): (g.select_option if k in('who','un','rep','cada') else g.fill)('#s-'+k,v)
        g.click('#fs .go');g.wait_for_timeout(700)
    a.click('#gente .sd');a.wait_for_timeout(200);logs()
    while D.datetime.now(Z).second>25: time.sleep(1)
    m=(D.datetime.now(Z)+D.timedelta(minutes=1)).strftime('%H:%M')
    a.click('#s-abas a[href="#saude-remedio"]');a.click('[data-sn=remedio][data-w=b]');a.click('#fs .go');assert a.inner_text('#s-erro')=='Escreva o nome.';a.fill('#s-title','Vitamina');a.click('#fs .go');assert 'horário' in a.inner_text('#s-erro');a.click('#ds .x')
    novo(a,'remedio','b','Vitamina',m,note='1 comprimido');l=logs();print(l);assert l==[('carol','Guilherme colocou um remédio para você',f'Vitamina. {m}','/#saude-remedio')]
    novo(a,'remedio','a','Para os dois',m,who='ab');assert len(docs())==3;logs()
    novo(a,'exercicio','ab','Caminhada',m,un='min',med='30',alvo='60');logs()
    a.click('[data-sn=exercicio][data-w=ab]');assert a.is_hidden('#l-sdnv');a.click('#ds .x')
    novo(a,'agua','a',who='ab',meta='2');assert len([1 for x in docs().values() if x['tipo']=='agua'])==2;logs()
    # a Carol marca o dela antes da hora: não pode tocar para ela
    z.evaluate("location.hash='#saude-remedio'");z.wait_for_timeout(400);z.click('.sq:has(h3:text-is("Carol")) li:has-text("Vitamina") .ck');z.wait_for_timeout(400);logs()
    print('esperando',m);L=[]
    for _ in range(100):
        time.sleep(1);L+=[x for x in logs() if 'água' not in x[1]]
        if len(L)>=4: break
    time.sleep(3);L+=[x for x in logs() if 'água' not in x[1]];print(*L,sep='\n');assert sorted((x[0],x[1],x[2]) for x in L)==sorted([('a','Hora do remédio','Para os dois'),('b','Hora do remédio','Para os dois'),('ab','Hora do exercício','Caminhada'),('ab','Hora do exercício','Caminhada')])  # o aviso traz para quem é: a, b ou ab, um em cada aparelho
    # progresso, água e o outro aparelho junto
    a.click('#s-abas a[href="#saude-exercicio"]');a.click('.jun .ck');a.wait_for_timeout(300);a.click('.jun [data-sp][data-q="1"]');a.wait_for_timeout(700);z.evaluate("location.hash='#saude-exercicio'");z.wait_for_timeout(400);t=z.inner_text('.jun');print(t.replace('\n',' | '));assert '1 treino feito' in t and '35 min' in t and 'começou com 30' in t
    a.click('.jun .ck');a.wait_for_timeout(600);assert '1 treino' not in z.inner_text('.jun');logs()
    z.evaluate("location.hash='#saude-agua'");z.wait_for_timeout(300);[(z.click('[data-k=sapb]'),z.wait_for_timeout(300)) for _ in range(2)];assert 'cumprida' in z.inner_text('#s-tudo');a.click('#s-abas a[href="#saude-agua"]');a.wait_for_timeout(500);assert '2 de 2' in a.inner_text('.sq:has(h3:text-is("Carol"))').replace('\n',' ')
    # editar, apagar, desfazer e sem internet
    a.click('#s-abas a[href="#saude-remedio"]');a.click('.ed:has-text("Vitamina")');a.click('#ds .del');a.wait_for_timeout(500);assert len(docs())==5;a.click('#toast button');a.wait_for_timeout(500);assert len(docs())==6 and logs()==[]
    ctx[1].set_offline(True);z.click('[data-k=sama]') if z.locator('[data-k=sama]:enabled').count() else z.click('[data-k=sapa]');z.wait_for_timeout(300);ctx[1].set_offline(False);z.evaluate("dispatchEvent(new Event('online'))");z.wait_for_timeout(2500);assert any(x['who']=='a' and x.get('n')==1 for x in docs().values())
    print('erros',E);assert not E;print('OK')
