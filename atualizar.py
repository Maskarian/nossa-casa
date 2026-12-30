"""Procura versões novas do programa na internet e instala, cada uma na sua pasta."""
import hashlib
import io
import json
import re
import secrets
import shutil
import urllib.request
import zipfile

FONTE = "https://raw.githubusercontent.com/Maskarian/nossa-casa/main/atualizacoes/"
PAGINA = "https://github.com/Maskarian/nossa-casa"
PRECISA = {"casa.py", "atualizar.py", "bandeja.py", "cofre.py", "fio.py", "worker.js", "versao.json", "configurar.html",
           "configurar.js", "icone.ico", "icone.png", "lembrete.wav"}


class Defeito(Exception):
    """O que chegou da internet não está como deveria."""


def numero(texto):
    if not re.fullmatch(r"\d{1,4}(\.\d{1,4}){1,3}", str(texto), re.ASCII):
        raise Defeito(f"versão estranha: {texto!r:.40}")
    return tuple(int(n) for n in texto.split("."))


def ler(arquivo, limite, tempo=20):
    p = urllib.request.Request(FONTE + arquivo, headers={"User-Agent": "NossaCasa", "Cache-Control": "no-cache"})
    with urllib.request.urlopen(p, timeout=tempo) as r:
        if not r.url.startswith(FONTE):
            raise Defeito("o endereço mudou no caminho")
        dados = r.read(limite + 1)
    if len(dados) > limite:
        raise Defeito("arquivo grande demais")
    return dados


def conferir(d):
    if not isinstance(d, dict) or d.get("arquivo") != f"nossa-casa-{d.get('versao')}.zip" \
            or not re.fullmatch(r"[0-9a-f]{64}", str(d.get("sha256")), re.ASCII) or not 0 < int(d.get("tamanho") or 0) < 30_000_000:
        raise Defeito("a lista de versões veio incompleta")
    for k in ("versao", "minimo", "programa"):
        numero(d.get(k))
    d["novidades"] = [str(n)[:300] for n in d.get("novidades") or []][:12]
    return d


def procurar(tempo=15):
    """O que a internet diz sobre a versão mais nova."""
    try:
        return conferir(json.loads(ler("ultima.json", 20_000, tempo)))
    except (ValueError, TypeError) as e:
        raise Defeito("não entendi a lista de versões") from e


def interessa(d, versao, dona, pasta):
    """Quem criou a casa leva toda novidade à internet; no outro computador só importa o que muda no próprio programa."""
    return numero(d["versao" if dona else "programa"]) > numero(versao) and not (pasta / d["versao"] / "falhou").exists()


def instalar(d, pasta):
    """Baixa, confere e deixa pronta para abrir. Nada do que está em uso é alterado."""
    dados = ler(d["arquivo"], d["tamanho"], 120)
    if len(dados) != d["tamanho"] or hashlib.sha256(dados).hexdigest() != d["sha256"]:
        raise Defeito("o arquivo chegou diferente do publicado")
    pasta.mkdir(parents=True, exist_ok=True)
    meio, fim = pasta / f"baixando-{secrets.token_hex(4)}", pasta / d["versao"]
    try:
        with zipfile.ZipFile(io.BytesIO(dados)) as z:
            itens = z.infolist()
            nomes = [i.filename for i in itens]
            if any(not re.fullmatch(r"\w[\w.-]{0,79}", n, re.ASCII) for n in nomes) or len(set(nomes)) != len(nomes) \
                    or sum(i.file_size for i in itens) > 60_000_000 or not PRECISA <= set(nomes):
                raise Defeito("o pacote veio com arquivos estranhos ou faltando")
            meio.mkdir()
            for n in nomes:
                corpo = z.read(n)
                if n.endswith(".py"):
                    compile(corpo, n, "exec")
                (meio / n).write_bytes(corpo)
        if json.loads((meio / "versao.json").read_text(encoding="utf-8"))["versao"] != d["versao"]:
            raise Defeito("o pacote é de outra versão")
        (meio / "pronta").touch()
        if fim.exists():
            shutil.rmtree(fim)
        meio.rename(fim)
    except (zipfile.BadZipFile, SyntaxError, ValueError, KeyError) as e:
        raise Defeito("o pacote veio com defeito") from e
    finally:
        shutil.rmtree(meio, ignore_errors=True)
    return fim
