"""Nossa casa: abre o aplicativo em uma janela própria e avisa, perto do relógio, o que a outra pessoa fez.

Na primeira vez, uma pessoa cria a casa (coloca o aplicativo na internet) e a outra entra com o convite.

O aplicativo e os dados ficam na conta da própria pessoa na Cloudflare. A chave de acesso à conta é usada
só durante a configuração. Ela só fica guardada, protegida pelo Windows, se a pessoa marcar essa opção.
"""
import hmac
import json
import os
import re
import secrets
import sqlite3
import subprocess
import sys
import threading
import time
import traceback
import urllib.error
import urllib.request
import webbrowser
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, urlparse

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import atualizar  # noqa: E402
from fio import Fio  # noqa: E402

ESTA = json.loads((AQUI / "versao.json").read_text(encoding="utf-8"))
NOME, VERSAO = "Nossa casa", ESTA["versao"]
SERVIDOR = ESTA["servidor"]  # versão que o lado da internet precisa ter
INICIO, BASE = AQUI / "main.py", AQUI  # o main.py informa os de verdade: os da pasta do instalador
DADOS = Path(os.environ.get("LOCALAPPDATA") or Path.home() / ".local/share") / "NossaCasa"
CF = "https://api.cloudflare.com/client/v4"
PROGRAMA = "nossa-casa"
AGENTE = f"NossaCasa/{VERSAO}"
PERMISSOES = [{"key": "workers_scripts", "type": "edit"}, {"key": "account_settings", "type": "read"}]
LINKS = {"conta": "https://dash.cloudflare.com/sign-up",
         "chave": "https://dash.cloudflare.com/profile/api-tokens?permissionGroupKeys="
                  + quote(json.dumps(PERMISSOES, separators=(",", ":"))) + "&accountId=*&zoneId=all&name=Nossa%20casa",
         "pagina": atualizar.PAGINA}
ARQUIVOS = {"/": ("configurar.html", "text/html; charset=utf-8"), "/configurar.js": ("configurar.js", "text/javascript; charset=utf-8"),
            "/icone.png": ("icone.png", "image/png"), "/karla.woff2": ("karla-latin-wght-normal.woff2", "font/woff2"),
            "/rokkitt.woff2": ("rokkitt-latin-wght-normal.woff2", "font/woff2")}
ENTRADA = secrets.token_urlsafe(24)
ESTADO = {"fase": "inicio", "texto": "", "erro": "", "modo": "", "url": ""}
visto = time.time()
trava = threading.Lock()
trava_config = threading.Lock()
PYTHONW = str(Path(sys.executable).with_name("pythonw.exe"))
CONVITE = re.compile(r"(https://[a-z0-9-]+(?:\.[a-z0-9-]+)+)/?#c=([\w-]{20,80})", re.ASCII | re.IGNORECASE)


class Problema(Exception):
    pass


class ChaveRuim(Problema):
    """A chave venceu, foi apagada ou veio pela metade."""


class Recusado(Problema):
    """A Cloudflare respondeu, mas não aceitou o pedido."""


def ler_config():
    try:
        return json.loads((DADOS / "config.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def mudar_config(**novo):
    with trava_config:
        c = {**ler_config(), **novo}
        c.setdefault("dev", "pc-" + secrets.token_urlsafe(12))
        gravar_config(c)
    return c


def gravar_config(c):
    novo = DADOS / "config.novo"
    novo.write_text(json.dumps(c), encoding="utf-8")
    os.replace(novo, DADOS / "config.json")


# ---------- chave lembrada (opcional) ----------
COFRE = DADOS / "chave.bin"


def lembrar(chave):
    import cofre
    COFRE.write_bytes(cofre.fechar(chave))


def lembrada():
    """A chave guardada, ou None. O que não abre mais é apagado."""
    try:
        import cofre
        return cofre.abrir(COFRE.read_bytes())
    except (OSError, ValueError, AttributeError):
        COFRE.unlink(missing_ok=True)
        return None


# ---------- Cloudflare ----------
def pedir(metodo, url, cabecalhos=None, corpo=None, tempo=60):
    if isinstance(corpo, (dict, list)):
        corpo = json.dumps(corpo).encode()
        cabecalhos = {"Content-Type": "application/json", **(cabecalhos or {})}
    p = urllib.request.Request(url, corpo, {"User-Agent": AGENTE, **(cabecalhos or {})}, method=metodo)
    try:
        with urllib.request.urlopen(p, timeout=tempo) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()


def cf(chave, metodo, rota, corpo=None, cabecalhos=None, aceita=()):
    try:
        status, texto = pedir(metodo, CF + rota, {"Authorization": f"Bearer {chave}", **(cabecalhos or {})}, corpo)
    except OSError as e:
        raise Problema("Não consegui falar com a Cloudflare. Confira a internet e tente de novo.") from e
    try:
        d = json.loads(texto)
    except ValueError:
        d = {}
    if status < 300 and d.get("success", True):
        return d.get("result")
    if status in aceita:
        return None
    erros = d.get("errors") or [{}]
    if status in (400, 401, 403) and any(e.get("code") in (6003, 6111, 9106, 9109, 10000, 10001) for e in erros):
        raise ChaveRuim("A Cloudflare não aceitou esta chave. Crie outra pelo botão do passo 2 e cole a chave inteira.")
    detalhe = "; ".join(f"{e.get('message', '')} ({e.get('code', status)})" for e in erros)
    if "verif" in detalhe.lower():
        raise Problema("Confirme o e-mail que a Cloudflare enviou para você e tente de novo.")
    raise Recusado(f"A Cloudflare respondeu: {detalhe}")


def publicar(chave, codigo):
    """Envia o programa para a conta e devolve o endereço dele."""
    contas = cf(chave, "GET", "/accounts?per_page=50") or []
    if not contas:
        raise Problema("A chave não mostra nenhuma conta. Crie outra pelo botão do passo 2.")
    if len(contas) > 1:
        ja = [c for c in contas if any(s["id"] == PROGRAMA for s in cf(chave, "GET", f"/accounts/{c['id']}/workers/scripts", aceita=(403, 404)) or [])]
        contas = ja or contas
    base = f"/accounts/{contas[0]['id']}/workers"
    ESTADO["texto"] = "Preparando o endereço…"
    sub = (cf(chave, "GET", f"{base}/subdomain", aceita=(404,)) or {}).get("subdomain")
    if not sub:
        sub = f"casa-{secrets.token_hex(4)}"
        sub = (cf(chave, "PUT", f"{base}/subdomain", {"subdomain": sub}) or {}).get("subdomain", sub)
    ESTADO["texto"] = "Enviando o aplicativo…"
    antigo = next((s for s in cf(chave, "GET", f"{base}/scripts") or [] if s["id"] == PROGRAMA), None)
    meta = {"main_module": "worker.js", "compatibility_date": "2025-06-01",
            "bindings": [{"type": "durable_object_namespace", "name": "CASA", "class_name": "Casa"},
                         {"type": "secret_text", "name": "CODIGO", "text": codigo},
                         {"type": "ai", "name": "AI"}]}
    if not antigo:  # em uma atualização os dados já existem e continuam onde estão
        meta["migrations"] = {"new_tag": "v1", "steps": [{"new_sqlite_classes": ["Casa"]}]}
    try:
        enviar(chave, base, meta)
    except Recusado:  # conta sem a inteligência artificial: o guia próprio e a Wikipédia continuam valendo
        meta["bindings"] = [b for b in meta["bindings"] if b["type"] != "ai"]
        enviar(chave, base, meta)
    cf(chave, "POST", f"{base}/scripts/{PROGRAMA}/subdomain", {"enabled": True, "previews_enabled": False})
    return f"https://{PROGRAMA}.{sub}.workers.dev"


def enviar(chave, base, meta):
    limite = "casa" + secrets.token_hex(12)
    corpo = b"".join([
        f'--{limite}\r\nContent-Disposition: form-data; name="metadata"\r\nContent-Type: application/json\r\n\r\n{json.dumps(meta)}\r\n'.encode(),
        f'--{limite}\r\nContent-Disposition: form-data; name="worker.js"; filename="worker.js"\r\nContent-Type: application/javascript+module\r\n\r\n'.encode(),
        (AQUI / "worker.js").read_bytes(), f"\r\n--{limite}--\r\n".encode()])
    cf(chave, "PUT", f"{base}/scripts/{PROGRAMA}", corpo, {"Content-Type": f"multipart/form-data; boundary={limite}"})


def novos(c, desde=None, tempo=20):
    """Avisos que saíram depois do último visto. Devolve (código da resposta, dados)."""
    st, corpo = pedir("POST", f"{c['endereco']}/api/novos", {"Authorization": f"Bearer {c['codigo']}"},
                      {"dev": c["dev"], "desde": desde}, tempo)
    try:
        return st, json.loads(corpo)
    except ValueError:
        return st, {}


def versao_no_ar(c, tempo=15):
    """0 quando o lado da internet é antigo demais para dizer; None quando não respondeu como devia."""
    st, corpo = pedir("POST", f"{c['endereco']}/api/versao", {"Authorization": f"Bearer {c['codigo']}"}, {}, tempo)
    if st == 200:
        return int(json.loads(corpo)["versao"])
    return 0 if st == 404 else None


def no_ar(c, espera, atual=True):
    """O endereço novo, ou a versão nova dele, pode levar alguns minutos para começar a valer."""
    fim = time.time() + espera
    while True:
        try:
            if (versao_no_ar(c) or 0) >= SERVIDOR or (not atual and novos(c, tempo=15)[0] == 200):
                return True
        except (OSError, ValueError, KeyError):
            pass
        if time.time() > fim:
            return False
        time.sleep(4)


def levar_dados(endereco, codigo):
    """Leva as tarefas da versão 1, que ficavam só neste computador."""
    arquivo = DADOS / "casa.db"
    if not arquivo.exists():
        return
    con = sqlite3.connect(arquivo)
    linhas = con.execute("SELECT caminho, corpo FROM docs").fetchall()
    con.close()
    ops = [{"id": "v1-" + c.replace("/", "-"), "path": c, "patch": json.loads(t), "novo": True} for c, t in linhas]
    for i in range(0, len(ops), 100):
        s, _ = pedir("POST", f"{endereco}/api/sync", {"Authorization": f"Bearer {codigo}"}, {"ops": ops[i:i + 100], "quieto": True})
        if s != 200:
            raise Problema("O aplicativo está no ar, mas as tarefas antigas não subiram. Tente de novo.")
    os.replace(arquivo, DADOS / "casa-versao1.db")


def com_windows(ligar=None):
    """Lê ou muda o 'abrir junto com o Windows' (só deste usuário)."""
    if os.name != "nt":
        return False
    import winreg
    with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run") as k:
        if ligar:
            winreg.SetValueEx(k, "NossaCasa", 0, winreg.REG_SZ, f'"{PYTHONW}" -I "{INICIO}" --fundo')
        elif ligar is False:
            try:
                winreg.DeleteValue(k, "NossaCasa")
            except FileNotFoundError:
                pass
        try:
            winreg.QueryValueEx(k, "NossaCasa")
            return True
        except FileNotFoundError:
            return False


# ---------- versões novas, pela internet ----------
VERSOES = DADOS / "versoes"


def pendente():
    """A versão nova que a última procura encontrou, se ainda servir para este computador."""
    try:
        d = atualizar.conferir(json.loads((DADOS / "nova.json").read_text(encoding="utf-8")))
        return d if atualizar.interessa(d, VERSAO, ler_config().get("dona", True), VERSOES) else None
    except (OSError, ValueError, TypeError, atualizar.Defeito):
        return None


def procurar_versao():
    d = atualizar.procurar()
    novo = DADOS / "nova.tmp"
    novo.write_text(json.dumps(d), encoding="utf-8")
    os.replace(novo, DADOS / "nova.json")
    return pendente()


def procurar_sempre(avisar, intervalo=6 * 3600):
    """Olha de vez em quando se saiu versão nova e avisa uma vez de cada."""
    proxima = time.time() + 60
    while True:
        time.sleep(30)
        if time.time() < proxima:
            continue
        proxima = time.time() + intervalo
        try:
            d = procurar_versao()
            if d and ler_config().get("avisada") != d["versao"]:
                mudar_config(avisada=d["versao"])
                avisar(f"Versão {d['versao']} disponível", "Clique aqui para ver as novidades e atualizar.", "atualizar")
        except (OSError, atualizar.Defeito):
            pass  # sem internet, ou nada publicado ainda
        except Exception:
            anotar_erro()


def precisa_instalador(d):
    base = json.loads((BASE / "versao.json").read_text(encoding="utf-8"))["versao"]
    return atualizar.numero(d["minimo"]) > atualizar.numero(base)


def procurar_agora():
    ESTADO["texto"] = "Procurando versão nova…"
    try:
        d = procurar_versao()
    except (OSError, atualizar.Defeito) as e:
        raise Problema("Não consegui procurar agora. Confira a internet e tente de novo mais tarde.") from e
    ESTADO.update(fase="inicio", texto="", modo="nova" if d else "emdia")


def instalar_nova():
    """Baixa a versão nova e passa a tela para ela, que termina o serviço."""
    try:
        procurar_versao()  # a lista guardada pode ter horas
    except (OSError, atualizar.Defeito):
        pass
    d = pendente()
    if not d:
        raise Problema("Esta versão não está mais disponível. Procure de novo.")
    if precisa_instalador(d):
        raise Problema("Esta versão precisa do instalador novo.")
    ESTADO["texto"] = f"Baixando a versão {d['versao']}…"
    try:
        atualizar.instalar(d, VERSOES)
    except atualizar.Defeito as e:
        anotar_erro()
        raise Problema(f"A versão nova não chegou inteira ({e}). Nada foi mudado. Tente de novo mais tarde.") from e
    except OSError as e:
        anotar_erro()
        raise Problema("Não consegui baixar a versão nova. Nada foi mudado. Confira a internet e tente de novo.") from e
    ESTADO["texto"] = f"Abrindo a versão {d['versao']}…"
    recado = DADOS / "tela.json"
    recado.unlink(missing_ok=True)
    chamar(f"--assumir={d['versao']}")
    fim = time.time() + 60
    while time.time() < fim:
        try:
            ESTADO.update(url=json.loads(recado.read_text(encoding="utf-8"))["url"], fase="mudou")
            recado.unlink(missing_ok=True)
            return
        except (OSError, ValueError, KeyError):
            time.sleep(0.3)
    raise Problema("A versão nova não abriu. Feche esta janela e abra o Nossa casa de novo.")


def assumir(versao):
    """Primeira abertura depois de atualizar: leva a novidade para a internet, se for o caso."""
    if VERSAO != versao:
        ESTADO.update(fase="erro", modo="emdia", erro=f"A versão {versao} não abriu neste computador. O Nossa casa continua na {VERSAO}.")
    elif not falta_configurar():
        ESTADO.update(fase="andando", texto="Abrindo…")
        threading.Thread(target=tarefa, args=(lambda: None,), daemon=True).start()
    elif COFRE.exists():
        ESTADO.update(fase="andando", modo="chave", texto="Levando a novidade para a internet…")
        threading.Thread(target=tarefa, args=(criar_casa, None, False, com_windows(), False), daemon=True).start()
    else:
        ESTADO["modo"] = "chave"


def adiar():
    d = pendente()
    if d:
        mudar_config(adiada=d["versao"], adiada_ate=time.time() + 86400)


def adiada(d):
    c = ler_config()
    return c.get("adiada") == d["versao"] and time.time() < c.get("adiada_ate", 0)


def tarefa(passos, *args):
    """Roda uma etapa da configuração e conta para a tela como foi."""
    try:
        passos(*args)
        if ESTADO["fase"] != "andando":  # a etapa já disse para onde a tela vai
            return
        ESTADO.update(fase="pronto", texto="")
        abrir_app(nova=passos in (criar_casa, entrar_na_casa) and not ESTADO["modo"])
    except Problema as e:
        ESTADO.update(fase="erro", erro=str(e))
    except Exception:
        anotar_erro()
        ESTADO.update(fase="erro", erro="Algo não saiu como esperado. O detalhe ficou no arquivo erro.log.")


def criar_casa(chave, trocar, windows, guardar):
    ESTADO["texto"] = "Conferindo a chave…"
    guardada = chave is None
    chave = chave or lembrada()
    if not chave:
        raise Problema("Não encontrei a chave guardada. Crie outra pelo botão do passo 2.")
    antes = ler_config()
    codigo = antes.get("codigo") if not trocar and antes.get("endereco") and antes.get("dona", True) else None
    codigo = codigo or secrets.token_urlsafe(24)
    try:
        endereco = publicar(chave, codigo)
    except ChaveRuim as e:
        COFRE.unlink(missing_ok=True)
        if guardada:
            raise Problema("A chave guardada não vale mais. Crie outra pelo botão do passo 2.") from e
        raise
    if guardar and not guardada:
        lembrar(chave)
    c = mudar_config(endereco=endereco, codigo=codigo, dona=True)
    com_windows(windows)
    ESTADO["texto"] = "Esperando o endereço começar a funcionar. Pode levar alguns minutos…"
    if not no_ar(c, 480):
        raise Problema("O aplicativo foi enviado, mas o endereço ainda não respondeu. Espere alguns minutos e clique em Tentar abrir.")
    ESTADO["texto"] = "Levando suas tarefas…"
    levar_dados(endereco, codigo)


def entrar_na_casa(endereco, codigo, windows):
    ESTADO["texto"] = "Conferindo o convite…"
    c = {"dev": "pc-novo", **ler_config(), "endereco": endereco.lower(), "codigo": codigo}
    try:
        st, _ = novos(c)
    except OSError as e:
        raise Problema("Não consegui falar com a casa. Confira a internet e se o convite foi copiado inteiro.") from e
    if st == 401:
        raise Problema("Este convite não vale mais. Peça um novo, pelo botão Convidar.")
    if st != 200:
        raise Problema("A casa precisa ser atualizada primeiro, no computador de quem criou. Depois tente de novo.")
    ponto = DADOS / "avisos.json"
    ponto.unlink(missing_ok=True)
    mudar_config(endereco=c["endereco"], codigo=codigo, dona=False)
    com_windows(windows)
    levar_dados(c["endereco"], codigo)


def tentar_abrir():
    c = mudar_config()
    ESTADO["texto"] = "Conferindo o endereço…"
    if not no_ar(c, 30, atual=False):
        raise Problema("O endereço ainda não respondeu. Espere mais um pouco e tente de novo.")
    levar_dados(c["endereco"], c["codigo"])


def anotar_erro():
    try:
        with open(DADOS / "erro.log", "a", encoding="utf-8") as f:
            f.write(f"{time.strftime('%Y-%m-%d %H:%M:%S')}\n{traceback.format_exc()}\n")
    except OSError:
        pass


# ---------- tela de configuração (só neste computador) ----------
class Porta(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = os.name != "nt"

    def handle_error(self, *a):
        if not isinstance(sys.exc_info()[1], OSError):
            anotar_erro()


class Pedido(BaseHTTPRequestHandler):
    server_version, sys_version = "NossaCasa", ""

    def log_message(self, *a):
        pass

    def responder(self, codigo, corpo=b"", tipo="application/json; charset=utf-8", extra=()):
        if isinstance(corpo, dict):
            corpo = json.dumps(corpo, ensure_ascii=False).encode()
        self.send_response(codigo)
        for k, v in [("Content-Type", tipo), ("Content-Length", str(len(corpo))), ("Cache-Control", "no-store"),
                     ("X-Content-Type-Options", "nosniff"), ("X-Frame-Options", "DENY"), ("Referrer-Policy", "no-referrer"),
                     ("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; "
                      "base-uri 'none'; form-action 'none'; frame-ancestors 'none'"), *extra]:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(corpo)

    def permitido(self):
        c = SimpleCookie(self.headers.get("Cookie", "")).get("config")
        return self.headers.get("Host") == f"127.0.0.1:{self.server.server_port}" \
            and bool(c) and hmac.compare_digest(c.value.encode(), ENTRADA.encode())

    def novidade(self):
        d = pendente() if ESTADO["modo"] == "nova" else None
        return d and {"versao": d["versao"], "novidades": d["novidades"], "instalador": precisa_instalador(d)}

    def do_GET(self):
        global visto
        u = urlparse(self.path)
        if u.path == "/entrar" and hmac.compare_digest(parse_qs(u.query).get("c", [""])[0].encode(), ENTRADA.encode()):
            return self.responder(303, extra=[("Location", "/"), ("Set-Cookie", f"config={ENTRADA}; Path=/; HttpOnly; SameSite=Strict")])
        if not self.permitido():
            return self.responder(403)
        visto = time.time()
        if u.path == "/estado":
            c = ler_config()
            return self.responder(200, {**ESTADO, "versao": VERSAO, "nova": self.novidade(), "ja": bool(c.get("endereco")), "dona": c.get("dona", True), "lembrada": COFRE.exists(),
                                        "windows": com_windows() if c.get("endereco") else True})
        if u.path in ARQUIVOS:
            arquivo, tipo = ARQUIVOS[u.path]
            return self.responder(200, (AQUI / arquivo).read_bytes(), tipo)
        self.responder(404)

    def do_POST(self):
        if not self.permitido() or self.headers.get("Origin") != f"http://127.0.0.1:{self.server.server_port}":
            return self.responder(403)
        n = int(self.headers.get("Content-Length") or 0)
        try:
            d = json.loads(self.rfile.read(n)) if 0 < n < 4096 else {}
        except ValueError:
            d = {}
        if self.path == "/link" and d.get("qual") in LINKS:
            webbrowser.open(LINKS[d["qual"]])
            return self.responder(200, {})
        with trava:
            if ESTADO["fase"] == "andando":
                return self.responder(409, {})
            windows = bool(d.get("windows"))
            if self.path == "/publicar":
                chave = None if d.get("lembrada") else str(d.get("chave", "")).strip()
                if chave is not None and not re.fullmatch(r"[\w-]{20,200}", chave, re.ASCII):
                    return self.responder(400, {})
                args = (criar_casa, chave, bool(d.get("trocar")), windows, bool(d.get("guardar")))
            elif self.path == "/convite":
                m = CONVITE.search(str(d.get("convite", "")))
                if not m:
                    return self.responder(400, {})
                args = (entrar_na_casa, m[1], m[2], windows)
            elif self.path == "/atualizar":
                args = (instalar_nova,)
            elif self.path == "/procurar":
                args = (procurar_agora,)
            elif self.path == "/depois" and ler_config().get("endereco"):
                args = (adiar,)
            elif self.path == "/abrir" and ler_config().get("endereco"):
                args = (tentar_abrir,)
            else:
                return self.responder(404)
            ESTADO.update(fase="andando", texto="Começando…", erro="")
            threading.Thread(target=tarefa, args=args, daemon=True).start()
            return self.responder(200, {})
        self.responder(404)


# ---------- janela ----------
def achar_navegador():
    for resto in ("Microsoft/Edge/Application/msedge.exe", "Google/Chrome/Application/chrome.exe"):
        for raiz in ("PROGRAMFILES(X86)", "PROGRAMFILES", "LOCALAPPDATA"):
            c = Path(os.environ.get(raiz) or "/nada") / resto
            if c.exists():
                return str(c)


def abrir_janela(url):
    navegador = achar_navegador()
    if not navegador:
        return webbrowser.open(url)
    subprocess.Popen([navegador, f"--app={url}", f"--user-data-dir={DADOS / 'janela'}", "--no-first-run",
                      "--no-default-browser-check", "--disable-sync", "--disable-extensions", "--window-size=1180,900"], cwd=str(DADOS))


def abrir_app(nova=False):
    if os.name == "nt" and not nova:  # depois de configurar, a janela antiga pode estar com o convite velho
        import bandeja
        if bandeja.mostrar_janela(NOME):
            return
    c = mudar_config()
    abrir_janela(f"{c['endereco']}/#c={c['codigo']}&d={c['dev']}")


def configurar(janela=True):
    """Mostra a tela de configuração e espera terminar."""
    servidor = Porta(("127.0.0.1", 0), Pedido)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{servidor.server_port}/entrar?c={ENTRADA}"
    if janela:
        abrir_janela(url)
    else:  # a janela já está aberta, com a versão anterior, que lê este recado e passa a vez
        novo = DADOS / "tela.novo"
        novo.write_text(json.dumps({"url": url}), encoding="utf-8")
        os.replace(novo, DADOS / "tela.json")
    inicio = time.time()
    while True:  # a tela pergunta o andamento a cada 2 segundos; escondida, o navegador espaça até 1 minuto
        time.sleep(1)
        parada = time.time() - max(visto, inicio)
        if (ESTADO["fase"] in ("pronto", "mudou") and parada > 5) or (ESTADO["fase"] != "andando" and parada > 150):
            break
    servidor.shutdown()


# ---------- avisos, perto do relógio ----------
def ler_ponto():
    try:
        return int(json.loads((DADOS / "avisos.json").read_text(encoding="utf-8"))["n"])
    except (OSError, ValueError, KeyError, TypeError):
        return None


def buscar_avisos(c, avisar):
    """Mostra o que aconteceu desde o último aviso, mesmo que este computador estivesse desligado."""
    desde = ler_ponto()
    st, d = novos(c, desde)
    if st != 200:
        return st
    if d["n"] != desde:
        (DADOS / "avisos.json").write_text(json.dumps({"n": d["n"]}), encoding="utf-8")
    lista = d["avisos"] if c.get("avisos", True) else []
    for a in [a for a in lista if a.get("tipo") == "lembrete"]:
        lista.remove(a)
        perdido = time.time() - (a.get("t") or 0) / 1000 > 900  # o computador estava desligado na hora
        avisar(a["titulo"].replace("Lembrete", "Lembrete perdido", 1) if perdido else a["titulo"], a["texto"], toque=not perdido)
    if len(lista) > 3:
        texto = "; ".join(f"{a['titulo']}: {a['texto']}" for a in lista[-4:])
        lista = [{"titulo": f"{len(lista)} novidades na casa", "texto": texto}]
    for a in lista:
        avisar(a["titulo"], a["texto"])
    return st


def vigiar(avisar):
    espera, disse = 5, set()
    while True:
        try:
            c = mudar_config() if not ler_config().get("dev") else ler_config()
            st = buscar_avisos(c, avisar)
            recado = {401: "Este computador perdeu o acesso. Clique aqui para colar o convite novo.",
                      404: "Falta atualizar o aplicativo na internet. Clique aqui para abrir a configuração."}.get(st)
            if recado and st not in disse:
                disse.add(st)
                avisar(NOME, recado, "configurar")
            if st == 200:
                disse.clear()
                fio = Fio(c["endereco"], c["codigo"])
                espera = 5
                try:
                    for _ in fio.mensagens():
                        if buscar_avisos(ler_config(), avisar) == 401:
                            break
                finally:
                    fio.fechar()
        except OSError:
            pass  # sem internet: tenta de novo daqui a pouco
        except Exception:
            anotar_erro()
        time.sleep(espera)
        espera = min(espera * 2, 120)


def chamar(*args):
    subprocess.Popen([PYTHONW, "-I", str(INICIO), *args], cwd=str(DADOS))


def abrir_configuracao():
    chamar("--configurar")


def ficar_no_relogio(espera=0):
    import bandeja
    if not bandeja.primeira_vez("Local\\NossaCasaBandeja", espera):
        return
    nomes = {"abrir": "Abrir o Nossa casa", "avisos": "Avisos ligados", "windows": "Abrir junto com o Windows",
             "som": "Som nos lembretes", "teste": "Testar um lembrete", "nova": "Procurar atualização", "config": "Configurar…", "sair": "Sair"}

    def itens():
        return [(nomes["abrir"], False), None, (nomes["avisos"], ler_config().get("avisos", True)),
                (nomes["som"], ler_config().get("som", True)), (nomes["windows"], com_windows()), (nomes["teste"], False), None, (nomes["nova"], False), (nomes["config"], False), (nomes["sair"], False)]

    def escolher(nome):
        if nome == nomes["abrir"]:
            abrir_app()
        elif nome == nomes["avisos"]:
            mudar_config(avisos=not ler_config().get("avisos", True))
        elif nome == nomes["windows"]:
            com_windows(not com_windows())
        elif nome == nomes["teste"]:
            avisar("Lembrete: teste", "Os avisos estão funcionando neste computador.", toque=True)
        elif nome == nomes["som"]:
            mudar_config(som=not ler_config().get("som", True))
        elif nome == nomes["nova"]:
            chamar("--atualizar")
        elif nome == nomes["config"]:
            abrir_configuracao()
        elif nome == nomes["sair"]:
            b.sair()

    def avisar(titulo, texto, dado=None, toque=False):
        toque = toque and ler_config().get("som", True) and bandeja.tocar(str(AQUI / "lembrete.wav"))
        b.avisar(titulo, texto, dado, mudo=toque)

    b = bandeja.Bandeja(str(AQUI / "icone.ico"), "Nossa casa", lambda d: chamar(f"--{d}") if d in ("configurar", "atualizar") else abrir_app(), itens, escolher)
    b.erro = anotar_erro
    threading.Thread(target=vigiar, args=(avisar,), daemon=True).start()
    threading.Thread(target=procurar_sempre, args=(avisar,), daemon=True).start()
    b.rodar()


def falta_configurar():
    c = ler_config()
    if not c.get("endereco") or (DADOS / "casa.db").exists():
        return True
    if c.get("servidor") == SERVIDOR or not c.get("dona", True):
        return False
    try:  # a casa pode ter sido criada por uma versão anterior do programa
        v = versao_no_ar(mudar_config(), 8)
    except (OSError, ValueError, KeyError):
        return False
    if v is not None and v >= SERVIDOR:
        mudar_config(servidor=SERVIDOR)
    return v is not None and v < SERVIDOR


def main():
    DADOS.mkdir(parents=True, exist_ok=True)
    fundo = "--fundo" in sys.argv
    nova = next((a[10:] for a in sys.argv if a.startswith("--assumir=")), None)
    if nova:
        if os.name == "nt":
            import bandeja
            bandeja.fechar_outra()
        assumir(nova)
        configurar(janela=False)
    elif "--configurar" in sys.argv or (not fundo and falta_configurar()):
        configurar()
    elif "--atualizar" in sys.argv or "nossacasa:atualizar" in [a.rstrip("/").lower() for a in sys.argv]:
        ESTADO.update(fase="andando", modo="emdia", texto="Procurando versão nova…")
        threading.Thread(target=tarefa, args=(procurar_agora,), daemon=True).start()
        configurar()
    elif not fundo:
        d = pendente()
        if d and not adiada(d):
            ESTADO["modo"] = "nova"
            configurar()
        else:
            abrir_app()
    if ESTADO["fase"] == "mudou":  # a versão nova já assumiu
        return
    if os.name == "nt" and ler_config().get("endereco") and not (DADOS / "casa.db").exists():
        ficar_no_relogio(20 if nova else 0)
