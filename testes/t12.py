exec(open('t.py').read().split("print('código errado'")[0])
post('sync',{'dev':'s','who':'a','quieto':True,'ops':[{'id':'c','path':'config/casa','novo':True,'patch':{'a':'Ana','b':'Beto'}}]+[{'id':f'k{i}','path':f'tasks/k{i}','novo':True,'patch':{'title':t,'room':r,'who':'ab','due':'','rep':0,'done':False,'created':i}} for i,(t,r) in enumerate((('Lavar a louça','cozinha'),('Limpar o fogão','cozinha'),('Tirar o pó','sala'),('Lavar o box','banheiro')))]})
with sync_playwright() as p:
    b=p.chromium.launch()
    def ap(w,h,esc='light'):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=esc,locale='pt-BR');g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' else 0);g.goto(U+'/#c='+C);g.wait_for_timeout(1300);g.select_option('#c-me','a');g.click('#fc .go');g.wait_for_timeout(300)
        if g.is_visible('#da'): g.click('#da .x')
        return g
    a=ap(1180,820);a.screenshot(path='/home/claude/t/m1.png');a.click('#mn');a.wait_for_timeout(500);a.screenshot(path='/home/claude/t/m2.png');print(a.inner_text('#menu').replace('\n',' | '))
    a.click('#menu a[href="#sala"]');a.wait_for_timeout(200);print(a.url[-6:],'menu fechado',a.is_hidden('#menu'),a.inner_text('#rname'))
    a.click('#mn');a.click('#q');print('clique fora fecha',a.is_hidden('#menu'))
    a.focus('#mn');a.keyboard.press('Enter');a.wait_for_timeout(100);print('teclado foca',a.evaluate("document.activeElement.textContent"));a.keyboard.press('ArrowDown');print(a.evaluate("document.activeElement.textContent"));a.keyboard.press('Enter');a.wait_for_timeout(200);print(a.inner_text('#rname'),a.is_hidden('#menu'))
    a.focus('#mn');a.keyboard.press('Enter');a.keyboard.press('Escape');print('esc fecha',a.is_hidden('#menu'),a.evaluate("document.activeElement.id"))
    a.click('#mn');post('sync',{'dev':'q','who':'b','ops':[{'id':'z','path':'tasks/z','novo':True,'patch':{'title':'Nova','room':'sala','who':'ab','due':'','rep':0,'done':False,'created':9}}]});a.wait_for_timeout(600);print('segue aberto quando o outro mexe:',a.is_visible('#menu'),a.inner_text('#mn b'))
    f=ap(360,740);f.click('#mn');f.wait_for_timeout(400);f.screenshot(path='/home/claude/t/m3.png');print('larg',f.evaluate('document.documentElement.scrollWidth'))
    n=ap(390,740,'dark');n.click('#mn');n.wait_for_timeout(400);n.screenshot(path='/home/claude/t/m4.png')
    a.keyboard.press('Escape');a.screenshot(path='/home/claude/t/m5.png',clip={'x':0,'y':0,'width':220,'height':80},scale='css')
