"""Monta a versão descrita em versao.json. Uso: python3 publicar.py [--instalador]

Gera out/worker.js, a pasta app/ e atualizacoes/ (o pacote e ultima.json, que os computadores consultam).
Com --instalador, gera também o instalador do Windows. Depois é só enviar para o GitHub.
"""
import hashlib
import json
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
V = json.loads((AQUI / "versao.json").read_text(encoding="utf-8"))
v, saida, app = V["versao"], AQUI / "atualizacoes", AQUI / "app"
numero = lambda t: tuple(int(n) for n in t.split("."))
assert re.fullmatch(r"\d+(\.\d+){1,3}", v) and V["novidades"], "confira versao.json"

(AQUI / "out").mkdir(exist_ok=True)
subprocess.run([sys.executable, "build.py"], cwd=AQUI, check=True)
shutil.copy(AQUI / "out/worker.js", AQUI / "out/worker.mjs")
subprocess.run(["node", "--check", "out/worker.mjs"], cwd=AQUI, check=True)
(AQUI / "out/worker.mjs").unlink()
(AQUI / "internet").mkdir(exist_ok=True)  # é daqui que a Cloudflare atualiza sozinha (wrangler.jsonc)
shutil.copy(AQUI / "out/worker.js", AQUI / "internet/worker.js")
for n in ("main.py", "casa.py", "atualizar.py", "fio.py", "bandeja.py", "cofre.py", "configurar.html", "configurar.js", "lembrete.wav", "versao.json", "out/worker.js"):
    if n.endswith(".py"):
        compile((AQUI / n).read_text(encoding="utf-8"), n, "exec")
    shutil.copy(AQUI / n, app)
shutil.rmtree(app / "__pycache__", ignore_errors=True)

saida.mkdir(exist_ok=True)
anterior = json.loads((saida / "ultima.json").read_text(encoding="utf-8")) if (saida / "ultima.json").exists() else None
if anterior and numero(anterior["versao"]) > numero(v):
    raise SystemExit(f"A {anterior['versao']} já foi publicada. Aumente a versão em versao.json.")
arquivos = {p.name: p.read_bytes() for p in sorted(app.iterdir()) if p.is_file() and p.name != "main.py"}  # main.py só muda com o instalador
programa = v
if anterior and anterior["versao"] != v:  # mudou só a parte da internet? então o outro computador não precisa fazer nada
    with zipfile.ZipFile(saida / anterior["arquivo"]) as z:
        antes = {n: z.read(n) for n in z.namelist()}
    fora = {"worker.js", "versao.json"}
    if {n: b for n, b in antes.items() if n not in fora} == {n: b for n, b in arquivos.items() if n not in fora}:
        programa = anterior["programa"]
elif anterior:
    programa = anterior["programa"]
nome = f"nossa-casa-{v}.zip"
with zipfile.ZipFile(saida / nome, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for n, b in arquivos.items():
        z.writestr(zipfile.ZipInfo(n, (2026, 1, 1, 0, 0, 0)), b, zipfile.ZIP_DEFLATED, 9)
pacote = (saida / nome).read_bytes()
ultima = {"versao": v, "programa": programa, "minimo": V["minimo"], "servidor": V["servidor"], "arquivo": nome, "tamanho": len(pacote),
          "sha256": hashlib.sha256(pacote).hexdigest(), "novidades": V["novidades"]}
(saida / "ultima.json").write_text(json.dumps(ultima, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
for velho in sorted(saida.glob("nossa-casa-*.zip"), key=lambda p: numero(p.stem.split("-")[-1]))[:-3]:
    velho.unlink()
print(f"Versão {v}: pacote de {len(pacote) // 1024} KB, programa {programa}, servidor {V['servidor']}")

if "--instalador" in sys.argv:
    destino = AQUI / "inst/app"
    shutil.rmtree(destino, ignore_errors=True)
    shutil.copytree(app, destino)
    subprocess.run(["makensis", "-V2", "-INPUTCHARSET", "UTF8", f"-DVERSAO={v}", "inst.nsi"], cwd=AQUI / "inst", check=True)
    (AQUI / "instalador").mkdir(exist_ok=True)
    shutil.move(AQUI / "inst/Instalar Nossa Casa.exe", AQUI / "instalador/Instalar-Nossa-Casa.exe")
    print("Instalador: instalador/Instalar-Nossa-Casa.exe")
