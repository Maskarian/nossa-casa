# Nossa casa: como publicar uma versão

O dono fala português e não é da área técnica. Responda em português simples. Nunca peça a chave da Cloudflare nem o link de convite.

## Publicar

1. Mude o código. Tela: `src/index.html` e `src/app.js`. Servidor (Cloudflare Worker com um Durable Object): `src/worker.js`. Guia de plantas: `src/guia.js`. Programa do computador: `casa.py`, `atualizar.py`, `bandeja.py`, `fio.py`, `cofre.py`, `configurar.html`, `configurar.js`.
2. Em `versao.json`: aumente `versao` e escreva as `novidades` em português, para o usuário ler. Aumente `servidor` sempre que mudar qualquer coisa em `src/`: é o que faz o computador de quem criou a casa levar a novidade à internet.
3. `npm install` e `python3 publicar.py`. Isso cria `atualizacoes/nossa-casa-X.zip` e `atualizacoes/ultima.json`.
4. Rode os testes, faça o commit e envie para `main`. Os computadores consultam `atualizacoes/ultima.json` a cada 6 horas e quando a pessoa clica em "Procurar atualização". O endereço guarda a resposta antiga por uns 5 minutos.

Publicar em `main` atualiza o app na casa deles. Confirme com o dono antes, se ele não tiver pedido.

## Atualização direta, sem o computador

O dono ligou o repositório em 31/12/2026. Para ver se a publicação saiu, consulte os check-runs do commit no GitHub (app `cloudflare-workers-and-pages`). Com o repositório ligado ao Worker `nossa-casa` no painel da Cloudflare (Settings, Builds), cada envio para `main` publica `internet/worker.js` com o `wrangler.jsonc`, e os celulares recebem sem passar pelo computador. O `publicar.py` gera esse arquivo: sempre inclua `internet/` no commit. O segredo `CODIGO` fica guardado na conta e é herdado; nunca o coloque no repositório. As migrações (`v1`) já foram aplicadas: não mude a marca. Teste antes de enviar, porque aqui não há volta automática à versão anterior.

## O que não muda pela internet

`main.py` (escolhe a versão e volta para a anterior se a nova falhar), `inst/inst.nsi` e `inst/python` só chegam com um instalador novo: `python3 publicar.py --instalador` (precisa do `makensis`) e `minimo` em `versao.json`. Evite: a ideia é não precisar de outro instalador. O Python do instalador é 3.12 com a biblioteca padrão quase inteira, mas sem estes módulos compilados: `_asyncio`, `_bz2`, `_decimal`, `_lzma`, `_multiprocessing`, `_elementtree`, `pyexpat`, `winsound`.

## Cuidados

- O repositório é público: nada de convites, chaves, endereço `workers.dev` da casa ou dados pessoais.
- Não mude o nome do repositório nem o da pasta `atualizacoes`: o endereço está dentro dos programas instalados.
- Dados existentes precisam continuar valendo. Campo novo entra na lista `CAMPOS` do servidor e é opcional.
- O app do Android só mostra a versão que está na internet, então acompanha sozinho.

## Testes

Ficam em `testes/` e foram escritos para rodar com tudo em uma pasta só (`/home/claude/nv`): copie os arquivos deles para a raiz antes. Usam Playwright e miniflare 4. `t24.py` cobre a atualização pela internet (versão boa, adulterada, com defeito, sem chave e sem internet). Os demais usam `node srv4.mjs` (`t8` e `t9` usam `srvp.mjs`; `t15`, `srv2.mjs`; `t23` abre o próprio servidor).
