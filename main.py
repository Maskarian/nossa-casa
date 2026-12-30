"""Abre a versão mais nova do Nossa casa que funciona neste computador.

A versão que veio no instalador fica nesta pasta e nunca muda: é a reserva. As que chegam pela internet ficam em
pastas próprias, em NossaCasa/versoes. Se uma delas falhar ao abrir, é marcada e a anterior volta a valer.
"""
import importlib
import json
import os
import re
import shutil
import subprocess
import sys
import threading
import time
import traceback
from pathlib import Path

BASE = Path(__file__).resolve().parent
DADOS = Path(os.environ.get("LOCALAPPDATA") or Path.home() / ".local/share") / "NossaCasa"
VERSOES = DADOS / "versoes"


def numero(texto):
    return tuple(int(n) for n in texto.split("."))


def candidatas():
    base = numero(json.loads((BASE / "versao.json").read_text(encoding="utf-8"))["versao"])
    lista = []
    for p in VERSOES.iterdir() if VERSOES.is_dir() else ():
        if re.fullmatch(r"\d+(\.\d+){1,3}", p.name, re.ASCII) and (p / "pronta").exists() and not (p / "falhou").exists() and numero(p.name) > base:
            lista.append((numero(p.name), p))
    return [p for _, p in sorted(lista, reverse=True)] + [BASE]


def tentativas(pasta):
    try:
        return int((pasta / "tentativas").read_text())
    except (OSError, ValueError):
        return 0


def funcionou(pasta):
    """Abriu sem erro: esquece as tentativas e apaga as versões mais antigas."""
    try:
        if pasta != BASE:
            (pasta / "boa").touch()
            (pasta / "tentativas").unlink(missing_ok=True)
        atual = numero(json.loads((pasta / "versao.json").read_text(encoding="utf-8"))["versao"])
        for p in VERSOES.iterdir() if VERSOES.is_dir() else ():
            if p != pasta and (not re.fullmatch(r"\d+(\.\d+){1,3}", p.name, re.ASCII) and time.time() - p.stat().st_mtime > 86400
                               or re.fullmatch(r"\d+(\.\d+){1,3}", p.name, re.ASCII) and numero(p.name) <= atual):
                shutil.rmtree(p, ignore_errors=True)
    except (OSError, ValueError):
        pass


def anotar(texto):
    try:
        DADOS.mkdir(parents=True, exist_ok=True)
        with open(DADOS / "erro.log", "a", encoding="utf-8") as f:
            f.write(f"{time.strftime('%Y-%m-%d %H:%M:%S')}\n{texto}\n")
    except OSError:
        pass


def abrir(pasta):
    sys.path.insert(0, str(pasta))
    casa = importlib.import_module("casa")
    casa.INICIO, casa.BASE = BASE / "main.py", BASE
    casa.main()


def main():
    for pasta in candidatas():
        nova = pasta != BASE and not (pasta / "boa").exists()
        if nova:
            n = tentativas(pasta)
            if n >= 3:  # fechou de repente três vezes seguidas, sem nem dar erro
                (pasta / "falhou").touch()
                continue
            (pasta / "tentativas").write_text(str(n + 1))
        relogio = threading.Timer(20, funcionou, (pasta,))
        relogio.daemon = True
        relogio.start()
        try:
            abrir(pasta)
            relogio.cancel()
            return funcionou(pasta)
        except Exception:
            relogio.cancel()
            anotar(traceback.format_exc())
            if not nova or (pasta / "boa").exists():
                raise
            (pasta / "falhou").touch()  # recomeça do zero, com a versão anterior
            return subprocess.Popen([sys.executable, "-I", str(BASE / "main.py"), *sys.argv[1:]], cwd=str(DADOS))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        if os.name == "nt":
            import ctypes
            ctypes.windll.user32.MessageBoxW(None, f"Não consegui abrir o aplicativo.\nDetalhes em:\n{DADOS / 'erro.log'}", "Nossa casa", 0x10)
        raise
