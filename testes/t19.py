exec(open('t.py').read().split("print('código errado'")[0])
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(320,360,390,430,600,1100):
        g=b.new_page(viewport={'width':w,'height':640});g.goto(U+'/#c='+C);g.wait_for_timeout(1200)
        if g.is_visible('#dc'): g.click('#dc .x')
        if g.is_visible('#da'): g.click('#da .x')
        for h in('cozinha','p-a','p-b','plantas','agenda','inicio'):
            g.evaluate("h=>location.hash='#'+h",h);g.wait_for_timeout(200)
            r=g.evaluate("""()=>({larg:document.documentElement.scrollWidth,cortados:[...document.querySelectorAll('button,a')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.textContent.trim().slice(0,20))})""")
            if r['larg']>w or r['cortados']: print(w,h,r)
        g.evaluate("location.hash='#cozinha'");g.wait_for_timeout(200);g.screenshot(path=f'/home/claude/t/h{w}.png')
print('conferido')
