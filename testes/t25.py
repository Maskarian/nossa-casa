exec(open('t.py').read().split("print('código errado'")[0])
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':860});g.goto(U+'/#c='+C);g.wait_for_timeout(1300);g.click('#dc .x') if g.is_visible('#dc') else 0;g.click('#da .x') if g.is_visible('#da') else 0
    print('no celular/navegador o botão fica escondido:',g.is_hidden('#atu'),'|',g.inner_text('.foot small'));assert g.is_hidden('#atu') and 'Versão '+json.load(open('versao.json'))['versao'] in g.inner_text('.foot')
    c=b.new_context(viewport={'width':1100,'height':860});h=c.new_page();h.goto(U+'/#c='+C+'&d=pc-aparelho1');h.wait_for_timeout(1300);h.click('#dc .x') if h.is_visible('#dc') else 0
    assert h.is_visible('#atu');h.locator('.foot').scroll_into_view_if_needed();h.click('#atu');h.wait_for_timeout(300);print(h.inner_text('#toast'));h.screenshot(path='/home/claude/t/u5.png');assert h.url.startswith(U);print('OK')
