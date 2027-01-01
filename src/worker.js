// Nossa casa: servidor na Cloudflare. Um único objeto guarda os dados, avisa as telas abertas e manda as notificações.
import { ARQUIVOS } from "./arquivos.js";
//GUIA

const SEGURANCA = {
  "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer",
  "Strict-Transport-Security": "max-age=31536000",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"};
const csp = h => `default-src 'self'; connect-src 'self' wss://${h}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.wikimedia.org; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;
const json = (d, s = 200) => new Response(JSON.stringify(d), {status: s, headers: {"Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...SEGURANCA}});
const enc = new TextEncoder();
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deb64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

async function igual(a, b) {  // compara sem revelar, pelo tempo, onde a diferença está
  const [x, y] = await Promise.all([a, b].map(async t => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(t)))));
  let d = 0;
  for (let i = 0; i < 32; i++) d |= x[i] ^ y[i];
  return d === 0;
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith("/api/")) {
      if (req.method !== "GET" && req.method !== "HEAD") return new Response("", {status: 405});
      if (u.pathname === "/ola") return new Response("nossa-casa", {headers: {"Cache-Control": "no-store"}});
      const a = ARQUIVOS[u.pathname];
      if (!a) return new Response("Não encontrado.", {status: 404});
      return new Response(a.b ? deb64(a.b) : a.t, {headers: {"Content-Type": a.c, "Cache-Control": "no-cache", "Content-Security-Policy": csp(u.host), ...SEGURANCA}});
    }
    const ws = req.headers.get("Upgrade") === "websocket";
    const codigo = ws ? (req.headers.get("Sec-WebSocket-Protocol") || "").split(",").map(s => s.trim())[1]
      : (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
    if (!codigo || !await igual(codigo, env.CODIGO)) return json({erro: "código"}, 401);
    if (Number(req.headers.get("Content-Length") || 0) > 300_000) return json({erro: "grande demais"}, 413);
    return env.CASA.get(env.CASA.idFromName("casa")).fetch(req);
  }
};

const data = s => /^\d{4}-\d\d-\d\d$/.test(s), curto = n => s => typeof s === "string" && s.length <= n, num = n => Number.isFinite(n);
const hora = s => s === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const comodo = s => /^[a-z-]{1,30}$/.test(s), quem = s => s === "a" || s === "b" || s === "";
const CAMPOS = {
  tasks: {title: curto(120), room: comodo, who: s => s === "ab" || s === "a" || s === "b", due: s => s === "" || data(s), time: hora, rep: num, sem: s => /^[0-6]{0,7}$/.test(s), rev: b => typeof b === "boolean", done: d => typeof d === "boolean", doneBy: quem, lastDone: num, created: num},
  plants: {name: curto(80), room: comodo, every: n => num(n) && n >= 1, last: data, time: hora, note: curto(160), by: quem, regou: num},
  events: {title: curto(120), date: data, time: hora, who: s => s === "ab" || s === "a" || s === "b", lem: n => Number.isInteger(n) && n >= -1 && n <= 20160, rep: s => ["", "semana", "mes", "ano"].includes(s), note: curto(300), created: num, by: quem},
  // lista de compras. "fora": já comprado e tirado da lista, fica só como sugestão para comprar de novo
  compras: {title: curto(80), qtd: curto(30), setor: s => ["feira", "carnes", "padaria", "frios", "mercearia", "bebidas", "limpeza", "higiene", "outros"].includes(s), done: b => typeof b === "boolean", doneT: num, fora: b => typeof b === "boolean", by: quem, created: num},
  // desejos do casal, sem data; e os cuidados pessoais, que só chegam aos aparelhos do dono
  desejos: {title: curto(80), tipo: s => s === "juntos" || s === "faz", faz: s => s === "" || quem(s), note: curto(160), disc: b => typeof b === "boolean", by: quem, created: num, resp: s => ["", "sim", "depois"].includes(s), done: b => typeof b === "boolean", doneT: num},
  cuidados: {title: curto(80), dono: quem, rep: num, sem: s => /^[0-6]{0,7}$/.test(s), due: s => s === "" || data(s), done: b => typeof b === "boolean", lastDone: num, created: num},
  // saúde: remédios, exercícios e água, vistos pelos dois. "who" é de quem é (ab: exercício em conjunto); "dia", "feitas" e "n" são o que já foi feito naquele dia
  saude: {title: curto(80), who: s => s === "ab" || s === "a" || s === "b", tipo: s => ["remedio", "exercicio", "agua"].includes(s), note: curto(160), horas: s => curto(200)(s) && /^\d\d:\d\d(,\d\d:\d\d)*$/.test(s) && s.split(",").every(h => h && hora(h)), rep: n => [1, 2, 7].includes(n), sem: s => /^[0-6]{0,7}$/.test(s), ini: data, fim: s => s === "" || data(s), aviso: b => typeof b === "boolean", dnv: b => typeof b === "boolean", disc: b => typeof b === "boolean",
    dia: s => s === "" || data(s), feitas: curto(200), n: n => Number.isInteger(n) && n >= 0 && n <= 99, meta: n => Number.isInteger(n) && n >= 1 && n <= 30, ate: hora, cada: num, created: num, by: quem,
    med: n => num(n) && n >= 0 && n <= 9999, base: n => num(n) && n >= 0 && n <= 9999, alvo: n => num(n) && n >= 0 && n <= 9999, un: s => ["", "min", "km", "kg", "rep"].includes(s), hist: s => /^(\d{4}-\d\d-\d\d(,\d{4}-\d\d-\d\d){0,59})?$/.test(s), total: n => Number.isInteger(n) && n >= 0},
  config: {a: curto(30), b: curto(30)}};
const PESSOAL = /^cuidados(\/|$)/;  // o que só o dono vê e muda
const SERVIDOR = __SERVIDOR__;  // sobe quando o programa do computador precisa de algo novo daqui
const COMODOS = {cozinha: "Cozinha", sala: "Sala", "quarto-casal": "Quarto casal", "quarto-escritorio": "Quarto escritório", banheiro: "Banheiro", geral: "Agenda"};
// só os serviços de notificação dos navegadores; nunca um endereço qualquer
const EMPURRA = /^https:\/\/(fcm\.googleapis\.com|[\w.-]+\.push\.services\.mozilla\.com|[\w.-]+\.notify\.windows\.com|[\w.-]+\.push\.apple\.com)\//;
// ---------- datas, no horário de Brasília (sem horário de verão desde 2019) ----------
const FUSO = -3 * 36e5, DIA = 864e5, MANHA = "09:00";
const diaDe = ms => new Date(ms + FUSO).toISOString().slice(0, 10);
const instante = (dia, h) => Date.parse(`${dia}T${h || MANHA}:00Z`) - FUSO;
const somaDias = (s, n) => new Date(Date.parse(s) + n * DIA).toISOString().slice(0, 10);
const curta = s => s.slice(8, 10) + "/" + s.slice(5, 7);
function ocorrencia(e, desde) {  // primeiro dia do compromisso a partir de "desde"
  if (!e.rep) return e.date >= desde ? e.date : null;
  const ini = e.date > desde ? e.date : desde, sem = s => new Date(s).getUTCDay();
  if (e.rep === "semana") return somaDias(ini, (sem(e.date) - sem(ini) + 7) % 7);
  let [a, m] = ini.split("-").map(Number); const [, m0, d0] = e.date.split("-").map(Number);
  if (e.rep === "ano") { if (m > m0) a++; m = m0; }
  for (let i = 0; i < 3; i++) {  // dia 31 cai no último dia dos meses mais curtos
    const d = Math.min(d0, new Date(Date.UTC(a, m, 0)).getUTCDate()), s = `${a}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    if (s >= ini) return s;
    if (e.rep === "ano") a++; else if (++m > 12) { m = 1; a++; }
  }
  return null;
}
// tarefa de toda semana: presa aos dias escolhidos (0 é domingo). A semana do revezamento começa na segunda
const semana = s => Math.floor((Date.parse(s) / DIA + 3) / 7), noDia = (ds, s) => ds.includes(new Date(s).getUTCDay());
const diasDe = t => t.rep === 7 ? t.sem || (t.due ? String(new Date(t.due).getUTCDay()) : "") : "";
const vezDe = (t, s) => t.rev && t.who !== "ab" && (semana(s) - semana(t.due)) % 2 ? (t.who === "a" ? "b" : "a") : t.who;
function rolar(t, hoje) {  // se a data passou e já chegou outra, vale a mais recente, com quem é a vez
  const ds = diasDe(t);
  if (ds && !t.done && t.due) for (let d = hoje; d > t.due; d = somaDias(d, -1)) if (noDia(ds, d)) return {...t, due: d, who: vezDe(t, d)};
  return t;
}
const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
function todaSemana(ds) {
  const l = [..."1234560"].filter(d => ds.includes(d));
  return l.length === 7 ? "todos os dias" : l.join("") === "12345" ? "de segunda a sexta" : (l[0] === "0" || l[0] === "6" ? "todo " : "toda ") + l.map(d => DIAS[d]).join(", ").replace(/, ([^,]*)$/, " e $1");
}
// ---------- saúde ----------
const DENOVO = 15;  // minutos até perguntar de novo por um remédio que não foi marcado
const saudeNoDia = (x, s) => s >= x.ini && (!x.fim || s <= x.fim) && (x.rep === 7 ? noDia(x.sem || "", s) : !((Date.parse(s) - Date.parse(x.ini)) / DIA % (x.rep || 1)));
const saudeFeita = (x, dia, h) => x.dia === dia && (x.tipo === "agua" ? (x.n || 0) >= x.meta : (x.feitas || "").split(",").includes(h));
function proximaSaude(x, depois) {  // tudo o que toca no mesmo instante vem junto em "l"
  if (!x.aviso || !x.horas) return null;
  let r = null, dia = diaDe(depois - DENOVO * 6e4);
  if (x.ini > dia) dia = x.ini;
  for (let i = 0; i < 9; i++, dia = somaDias(dia, 1)) {
    const tinha = !!r;
    if (saudeNoDia(x, dia)) for (const h of x.horas.split(",")) for (const e of x.dnv ? [0, DENOVO] : [0]) {
      const t = instante(dia, h) + e * 6e4;
      if (t <= depois || (r && t > r.t)) continue;
      if (!r || t < r.t) r = {t, l: []};
      r.l.push({dia, h, e});
    }
    if (tinha) break;  // o "de novo" das 23:50 cai no dia seguinte: por isso olha um dia a mais
  }
  return r;
}
function avisoSaude(x, p, {t, l}) {
  l = l.filter(o => !saudeFeita(x, o.dia, o.h));
  if (!l.length) return [];
  const base = {tipo: "lembrete", para: x.who, t, url: "/#saude-" + x.tipo};
  if (x.tipo === "agua") return [{...base, tag: p, titulo: "Hora de beber água", texto: `${x.dia === l[0].dia ? x.n || 0 : 0} de ${x.meta} copos hoje.`}];
  return l.map(o => ({...base, tag: `${p}@${o.dia}T${o.h}`, ...(x.disc ? {titulo: "Lembrete para você", texto: "Abra a aba Saúde para ver."}
    : {titulo: x.tipo === "exercicio" ? "Hora do exercício" : o.e ? "Já tomou o remédio?" : "Hora do remédio", texto: x.title + (x.note ? ": " + x.note : "") + (o.e ? `. Era às ${o.h}. Se já tomou, marque na aba Saúde.` : "")})}));
}
function proximo(tipo, x, depois) {  // próximo lembrete estritamente depois do instante dado
  if (tipo === "compras") return null;
  if (tipo === "saude") return proximaSaude(x, depois);
  if (tipo === "tasks") {
    if (x.done || !x.due || !x.time) return null;
    const ds = diasDe(x), hoje = diaDe(depois);
    for (let i = 0, dia = ds && hoje > x.due ? hoje : x.due; i < (ds ? 9 : 1); i++, dia = somaDias(dia, 1)) {
      const t = instante(dia, x.time);
      if (t > depois && (dia === x.due || noDia(ds, dia))) return {t, dia, who: vezDe(x, dia)};
    }
    return null;
  }
  if (tipo === "plants") {  // um aviso por rega marcada; molhar marca a próxima
    const dia = somaDias(x.last, x.every), t = instante(dia, x.time);
    return t > depois ? {t, dia} : null;
  }
  if (tipo !== "events" || !(x.lem >= 0)) return null;
  const antes = x.lem * 6e4;
  for (let dia = ocorrencia(x, diaDe(depois + antes)); dia; dia = ocorrencia(x, somaDias(dia, 1))) {
    const t = instante(dia, x.time) - antes;
    if (t > depois) return {t, dia};
  }
  return null;
}

export class Casa {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql;
    for (const t of ["docs (path TEXT PRIMARY KEY, body TEXT NOT NULL)", "ops (id TEXT PRIMARY KEY, t INTEGER NOT NULL)",
      "subs (endpoint TEXT PRIMARY KEY, p256dh TEXT, auth TEXT, dev TEXT, who TEXT)", "kv (k TEXT PRIMARY KEY, v TEXT)",
      "avisos (n INTEGER PRIMARY KEY AUTOINCREMENT, dev TEXT, who TEXT, body TEXT)", "devs (dev TEXT PRIMARY KEY, who TEXT)",
      "buscas (nome TEXT PRIMARY KEY, body TEXT, t INTEGER)"])
      this.sql.exec(`CREATE TABLE IF NOT EXISTS ${t}`);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    ctx.blockConcurrencyWhile(async () => {
      const marca = b64u(await crypto.subtle.digest("SHA-256", enc.encode("m:" + env.CODIGO)));
      if (this.kv("codigo") !== marca) {  // código trocado: os aparelhos antigos param de receber avisos
        this.sql.exec("DELETE FROM subs"); this.kv("codigo", marca);
      }
      if (!this.kv("lembrou")) this.kv("lembrou", Date.now());
      // se foi o próprio lembrete que acordou o objeto, remarcar aqui cancelaria o toque
      if (await ctx.storage.getAlarm() === null) await this.marcar();
    });
  }
  kv(k, v) {
    if (v === undefined) return this.sql.exec("SELECT v FROM kv WHERE k = ?", k).toArray()[0]?.v;
    this.sql.exec("INSERT OR REPLACE INTO kv VALUES (?, ?)", k, String(v));
  }
  por(p, d) { this.sql.exec("INSERT OR REPLACE INTO docs VALUES (?, ?)", p, JSON.stringify(d)); }
  doc(p) { const l = this.sql.exec("SELECT body FROM docs WHERE path = ?", p).toArray()[0]; return l && JSON.parse(l.body); }
  docsDe(w) { return Object.fromEntries(Object.entries(this.docs()).filter(([p, x]) => !PESSOAL.test(p) || (w && x.dono === w))); }
  docs() { return Object.fromEntries(this.sql.exec("SELECT path, body FROM docs").toArray().map(l => [l.path, JSON.parse(l.body)])); }

  async fetch(req) {
    const u = new URL(req.url);
    this.kv("host", u.host);
    if (u.pathname === "/api/ws" && req.headers.get("Upgrade") === "websocket") {
      const [cliente, servidor] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(servidor);
      servidor.send(String(this.kv("v") || 0));
      return new Response(null, {status: 101, webSocket: cliente, headers: {"Sec-WebSocket-Protocol": "casa"}});
    }
    if (req.method !== "POST") return json({}, 405);
    let d;
    try { d = JSON.parse(await req.text()); } catch { return json({erro: "pedido inválido"}, 400); }
    if (u.pathname === "/api/sync") return this.sincronizar(d);
    if (u.pathname === "/api/versao") return json({versao: SERVIDOR});
    if (u.pathname === "/api/planta") return this.planta(d);
    if (u.pathname === "/api/novos") return this.novos(d);
    if (u.pathname === "/api/chave") return json({chave: (await this.vapid()).pub});
    if (u.pathname === "/api/avisos") {
      const s = d.sub;
      if (!EMPURRA.test(s?.endpoint || "") || !s.keys?.p256dh || !s.keys?.auth) return json({erro: "aparelho não aceito"}, 400);
      if (d.sair) this.sql.exec("DELETE FROM subs WHERE endpoint = ?", s.endpoint);
      else {
        this.sql.exec("DELETE FROM subs WHERE dev = ?", String(d.dev));
        this.sql.exec("INSERT OR REPLACE INTO subs VALUES (?,?,?,?,?)", s.endpoint, s.keys.p256dh, s.keys.auth, String(d.dev), quem(d.who) ? d.who : "");
      }
      return json({});
    }
    if (u.pathname === "/api/beber") return this.beber(d);
    if (u.pathname === "/api/teste") {
      const l = this.sql.exec("SELECT * FROM subs WHERE dev = ?", String(d.dev)).toArray();
      const r = await Promise.all(l.map(s => this.empurrar(s, {titulo: "Nossa casa", texto: "Os avisos estão funcionando neste aparelho.", tag: "teste", url: "/"})));
      return json({ok: r.length > 0 && r.every(Boolean)});
    }
    return json({}, 404);
  }

  async sincronizar(d) {
    const ops = Array.isArray(d.ops) ? d.ops.slice(0, 200) : [], quemFez = quem(d.who) ? d.who : "", avisos = [];
    const dev = String(d.dev || "").slice(0, 80);
    let mudou = false, lista = [];
    if (dev && quemFez && this.sql.exec("SELECT who FROM devs WHERE dev = ?", dev).toArray()[0]?.who !== quemFez)
      this.sql.exec("INSERT OR REPLACE INTO devs VALUES (?, ?)", dev, quemFez);
    const tocar = ops.length ? [...this.lembrar(Date.now()), ...this.resumoDoDia(Date.now())] : [];  // o que já venceu toca antes de a agenda mudar
    this.ctx.storage.transactionSync(() => {
      for (const o of ops) {
        const m = /^(tasks|plants|events|desejos|cuidados|saude|compras|config)\/([\w-]{1,60})$/.exec(o?.path || "");
        if (!m || typeof o.id !== "string" || o.id.length > 80 || (m[1] === "config" && m[2] !== "casa")) continue;
        if (this.sql.exec("SELECT 1 FROM ops WHERE id = ?", o.id).toArray().length) continue;  // já recebida antes
        this.sql.exec("INSERT INTO ops VALUES (?, ?)", o.id, Date.now());
        const antes = this.doc(o.path), autor = quem(o.who) ? o.who : quemFez;  // o que foi anotado sem internet diz de quem era
        if (PESSOAL.test(m[1]) && (!autor || (antes ? antes.dono : o.patch?.dono) !== autor)) continue;  // só o dono mexe
        if (o.patch === null) {
          if (antes && m[1] !== "config") {
            this.sql.exec("DELETE FROM docs WHERE path = ?", o.path); mudou = true;
            if (m[1] === "plants") this.sql.exec("DELETE FROM docs WHERE path = ?", "guias/" + m[2]);
            if (m[1] === "events" && ocorrencia(antes, diaDe(Date.now()))) avisos.push(this.deAgenda("desmarcou", antes, o.path));
          }
          continue;
        }
        if (typeof o.patch !== "object" || (!antes && !o.novo)) continue;  // o outro apagou: não ressuscita
        const depois = {...antes};
        for (const [k, ok] of Object.entries(CAMPOS[m[1]])) {
          if (!(k in o.patch)) continue;
          if (o.patch[k] === null) delete depois[k]; else if (ok(o.patch[k])) depois[k] = o.patch[k];
        }
        if (!(m[1] === "tasks" ? depois.title && depois.room : m[1] === "plants" ? depois.name && depois.last && depois.every : m[1] === "events" ? depois.title && depois.date : m[1] === "compras" ? depois.title && depois.setor : m[1] === "desejos" ? depois.title && depois.by && (depois.tipo !== "faz" || depois.faz) : m[1] === "cuidados" ? depois.title && depois.dono === autor : m[1] === "saude" ? depois.title && depois.who && depois.tipo && depois.ini && depois.horas && (depois.tipo !== "agua" || depois.meta) : true)) continue;
        if (m[1] === "plants" && antes && "regou" in o.patch) this.contarRega(antes, depois, quemFez);
        this.por(o.path, depois);
        mudou = true;
        const a = this.avisoDe(m[1], antes, depois, o.path, quemFez);
        if (a && !o.volta) avisos.push(a);  // desfazer uma exclusão não é novidade
      }
      if (mudou) this.kv("v", Number(this.kv("v") || 0) + 1);
      if (avisos.length && !d.quieto) this.registrar(lista = this.redigir(avisos, quemFez), dev, quemFez);
      this.sql.exec("DELETE FROM ops WHERE t < ?", Date.now() - 90 * 864e5);
    });
    const v = Number(this.kv("v") || 0);
    if (mudou) { this.kv("lembrou", Date.now()); await this.marcar(); this.chamar(); }
    if (tocar.length) { if (!mudou) this.chamar(); this.ctx.waitUntil(this.avisarPara(tocar)); }
    if (lista.length) this.ctx.waitUntil(this.avisar(lista, quemFez, dev));
    return json(d.v === v && !mudou ? {v} : {v, docs: this.docsDe(quemFez)});
  }

  deAgenda(verbo, e, path) {
    const dia = ocorrencia(e, diaDe(Date.now())) || e.date;
    return {tag: path, url: "/#agenda", verbo, texto: `${e.title} (${curta(dia)}${e.time ? " às " + e.time : ""})`};
  }
  nome(w) { return this.doc("config/casa")?.[w] || {a: "Guilherme", b: "Carol"}[w]; }
  avisoDe(tipo, antes, depois, path, quemFez) {
    if (PESSOAL.test(tipo) || tipo === "compras") return;
    if (tipo === "saude") {  // só avisa quando alguém coloca algo para o outro; marcar não gera aviso
      if (antes || !quemFez || depois.who === quemFez) return;
      const oq = {remedio: "um remédio", exercicio: "um exercício", agua: "avisos de água"}[depois.tipo];
      return {tag: path, url: "/#saude-" + depois.tipo, verbo: `colocou ${oq} para ${depois.who === "ab" ? "vocês dois" : "você"}`, texto: depois.disc ? "Abra a aba Saúde para ver." : (depois.tipo === "agua" ? depois.meta + " copos por dia" : depois.title) + ". " + depois.horas.split(",").join(", ")};
    }  // são de cada um: nunca viram aviso
    if (tipo === "desejos") {
      const base = {tag: path, url: "/#casal"}, de = quemFez || depois.by, para = de === "a" ? "b" : "a", texto = depois.disc ? "Abra a aba Casal para ver." : depois.title;
      const como = depois.tipo !== "faz" ? "" : depois.faz === para ? `: você faz, ${this.nome(de)} recebe` : `: ${this.nome(de)} faz, você recebe`;
      if (!antes) return {...base, verbo: "tem um desejo", texto: depois.disc ? texto : texto + como + (depois.note ? `. “${depois.note}”` : "")};
      if (depois.done && !antes.done) return {...base, verbo: "marcou um desejo como realizado", texto};
      if (depois.resp && depois.resp !== antes.resp && !depois.done) return {...base, verbo: depois.resp === "sim" ? "também quer" : "prefere outro dia", texto};
      return;
    }
    if (tipo === "events") {
      if (!antes) return this.deAgenda("marcou", depois, path);
      if (antes.date !== depois.date || antes.time !== depois.time) return this.deAgenda("remarcou", depois, path);
      return;
    }
    if (tipo === "tasks") {
      const hoje = diaDe(Date.now()), ds = diasDe(depois);
      if (antes) antes = rolar(antes, hoje);
      const onde = (COMODOS[depois.room] || "Casa") + (antes ? "" : ds ? ", " + todaSemana(ds) : depois.due > hoje ? ", para " + curta(depois.due) : ""), base = {tag: path, url: "/#" + (depois.room === "geral" ? "agenda" : depois.room)};
      const doOutro = depois.who !== "ab" && depois.who !== quemFez, texto = `${depois.title} (${onde})`;
      if (!antes) return {...base, verbo: doOutro ? "adicionou para você" : "adicionou", texto};
      if ((depois.lastDone || 0) > (antes.lastDone || 0)) return {...base, verbo: "concluiu", texto: texto + (depois.rep > 0 && depois.rev && depois.who !== "ab" ? `. A próxima é com ${this.nome(depois.who)}, ${curta(depois.due)}` : "")};
      if (depois.who !== antes.who && depois.who !== "ab" && !depois.done && !(antes.lastDone > (depois.lastDone || 0))) return {...base, verbo: doOutro ? "passou para você" : "ficou com uma tarefa", texto};
    }
    if (tipo === "plants" && antes && depois.last > antes.last) return {tag: path, url: "/#plantas", verbo: "regou", texto: `${depois.name}. Próxima rega: ${curta(somaDias(depois.last, depois.every))}${depois.time ? " às " + depois.time : ""}`};
  }
  // um chama o outro para beber água agora. Não vai para a fila: sem internet, o convite perderia a hora
  async beber(d) {
    const de = d.who;
    if (de !== "a" && de !== "b") return json({erro: "Diga quem usa este aparelho."}, 400);
    const para = de === "a" ? "b" : "a", agora = Date.now(), falta = 6e4 - (agora - Number(this.kv("bebeu-" + de) || 0));
    if (falta > 0) return json({espere: Math.ceil(falta / 1000)}, 429);
    const x = Object.entries(this.docs()).find(([p, y]) => p.startsWith("saude/") && y.tipo === "agua" && y.who === para)?.[1];
    const aviso = {tipo: "lembrete", para, certo: true, t: agora, tag: "beba", url: "/#saude-agua", titulo: `${this.nome(de)} chamou: beba água agora!`,
      texto: x ? `${x.dia === diaDe(agora) ? x.n || 0 : 0} de ${x.meta} copos hoje.` : "Que tal um copo agora?"};
    this.kv("bebeu-" + de, agora);
    this.registrar([aviso], String(d.dev || "").slice(0, 80), de);
    this.chamar();
    const subs = this.sql.exec("SELECT * FROM subs WHERE who = ?", para).toArray(), r = await Promise.all(subs.map(s => this.empurrar(s, aviso)));
    if (subs.length && !r.some(Boolean)) this.kv("bebeu-" + de, 0);  // não saiu: pode tentar de novo já
    return json({aparelhos: subs.length, chegou: r.filter(Boolean).length});
  }
  chamar() { const v = String(this.kv("v") || 0); for (const w of this.ctx.getWebSockets()) try { w.send(v); } catch {} }
  // os programas de computador buscam os avisos aqui, inclusive os que saíram enquanto estavam desligados
  registrar(lista, dev, quemFez) {
    for (const {titulo, texto, url, tipo, para, certo, t} of lista) this.sql.exec("INSERT INTO avisos (dev, who, body) VALUES (?,?,?)", dev, quemFez, JSON.stringify({titulo, texto, url, tipo, para, certo, t}));
    this.sql.exec("DELETE FROM avisos WHERE n <= (SELECT MAX(n) FROM avisos) - 200");
  }
  serve(a, pessoa) { return a.certo ? a.para === (pessoa || "") : !a.para || a.para === "ab" || !pessoa || a.para === pessoa; }
  novos(d) {
    const dev = String(d.dev || "").slice(0, 80), n = this.sql.exec("SELECT MAX(n) AS n FROM avisos").toArray()[0].n || 0;
    if (!Number.isInteger(d.desde)) return json({n, avisos: []});
    const eu = this.sql.exec("SELECT who FROM devs WHERE dev = ?", dev).toArray()[0]?.who || "-";
    return json({n, avisos: this.sql.exec("SELECT body FROM avisos WHERE n > ? AND dev <> ? AND who <> ? ORDER BY n", d.desde, dev, eu).toArray().map(l => JSON.parse(l.body)).filter(a => this.serve(a, eu === "-" ? "" : eu))});
  }
  redigir(avisos, quemFez) {
    const nome = (quemFez && this.nome(quemFez)) || "Alguém";
    return avisos.length <= 3 ? avisos.map(a => ({...a, titulo: `${nome} ${a.verbo}`}))
      : [{titulo: `${nome} fez ${avisos.length} mudanças`, texto: avisos.slice(0, 4).map(a => a.texto).join(", ") + (avisos.length > 4 ? "…" : ""), tag: "varias", url: "/"}];
  }
  async avisar(lista, quemFez, dev) {
    const subs = this.sql.exec("SELECT * FROM subs WHERE dev <> ?", dev).toArray().filter(s => !quemFez || s.who !== quemFez);
    await Promise.all(subs.flatMap(s => lista.map(a => this.empurrar(s, a))));
  }

  // ---------- lembretes ----------
  *itens() { for (const [p, x] of Object.entries(this.docs())) yield [p.split("/")[0], x, p]; }
  // compromissos e tarefas com hora que venceram desde a última vez; cada um toca uma vez só
  lembrar(agora) {
    const lista = [], sede = new Map(), de = Number(this.kv("lembrou") || agora);
    if (de >= agora) return lista;
    for (const [tipo, x, p] of this.itens()) {
      let n = proximo(tipo, x, de);
      for (let i = 0; n && n.t <= agora && i < 10; i++, n = proximo(tipo, x, n.t)) {
        if (tipo === "saude") { lista.push(...avisoSaude(x, p, n)); continue; }
        if (tipo === "plants") { sede.set(n.t, [...(sede.get(n.t) || []), `${x.name} (${COMODOS[x.room] || "Casa"})`]); continue; }
        const falta = Math.round((Date.parse(n.dia) - Date.parse(diaDe(n.t))) / DIA);
        const quando = (falta === 0 ? "Hoje" : falta === 1 ? "Amanhã" : "Dia " + curta(n.dia)) + (x.time ? " às " + x.time : "");
        lista.push({tipo: "lembrete", titulo: "Lembrete: " + x.title, texto: quando + (x.note ? ". " + x.note : ""), para: n.who || x.who, t: n.t, tag: `${p}@${n.t}`, url: "/#agenda"});
      }
    }
    for (const [t, nomes] of sede)  // plantas da mesma hora saem em um aviso só
      lista.push({tipo: "lembrete", titulo: "Lembrete: hora de regar", texto: nomes.slice(0, 6).join(", ") + (nomes.length > 6 ? ` e mais ${nomes.length - 6}` : ""), para: "ab", t, tag: "rega@" + t, url: "/#plantas"});
    this.kv("lembrou", agora);
    if (lista.length) this.registrar(lista, "", "");
    return lista;
  }
  resumoDoDia(agora) {  // uma vez por dia, às 9h
    const hoje = diaDe(agora);
    if (agora < instante(hoje) || agora > instante(hoje) + 18e5 || this.kv("diario") === hoje) return [];
    this.kv("diario", hoje);
    const junta = l => l.slice(0, 5).join(", ") + (l.length > 5 ? ` e mais ${l.length - 5}` : ""), lista = [], itens = [...this.itens()].map(([tipo, x]) => [tipo, tipo === "tasks" ? rolar(x, hoje) : x]);
    for (const pessoa of ["a", "b", ""]) {  // cada um recebe as suas e as dos dois; aparelho sem dono recebe tudo
      const atras = [], para = [];
      for (const [tipo, x] of itens) {
        if (tipo === "tasks" && !x.done && x.due && (!pessoa || x.who === "ab" || x.who === pessoa)) { if (x.due < hoje) atras.push(x.title); else if (x.due === hoje && !x.time) para.push(x.title); }
        if (tipo === "plants" && somaDias(x.last, x.every) < hoje) atras.push("regar " + x.name);  // as de hoje têm aviso próprio
      }
      if (atras.length || para.length) lista.push({titulo: "Hoje na casa", texto: [para.length && "Para hoje: " + junta(para), atras.length && "Atrasadas: " + junta(atras)].filter(Boolean).join(". "), tag: "hoje", url: pessoa ? "/#p-" + pessoa : "/", para: pessoa, certo: true, t: agora});
    }
    if (!lista.length) return [];
    this.registrar(lista, "", "");
    return lista;
  }
  marcar() {
    const agora = Date.now(), nove = instante(diaDe(agora));
    let t = nove > agora ? nove : nove + DIA;
    for (const [tipo, x] of this.itens()) { const n = proximo(tipo, x, agora); if (n && n.t < t) t = n.t; }
    return this.ctx.storage.setAlarm(t);
  }
  async alarm() {
    const agora = Date.now(), lista = [...this.lembrar(agora), ...this.resumoDoDia(agora)];
    await this.marcar();
    if (lista.length) { this.chamar(); await this.avisarPara(lista); }
  }
  avisarPara(lista) {
    const subs = this.sql.exec("SELECT * FROM subs").toArray();
    return Promise.all(lista.flatMap(a => subs.filter(s => this.serve(a, s.who)).map(s => this.empurrar(s, a))));
  }

  // ---------- plantas ----------
  // rega no prazo: no dia marcado, um dia antes ou um dia depois. Cada uma faz crescer a planta do casal.
  contarRega(antes, depois, quemFez) {
    const j = this.doc("config/jardim") || {n: 0, a: 0, b: 0}, soma = (w, x) => { j.n = Math.max(0, j.n + x); if (w === "a" || w === "b") j[w] = Math.max(0, j[w] + x); };
    const hist = antes.hist || [], novo = depois.regou || 0;
    if (novo > (antes.regou || 0)) {
      if (depois.last <= antes.last) return;  // já tinha sido regada neste dia
      const dif = (Date.parse(depois.last) - Date.parse(somaDias(antes.last, antes.every))) / DIA, ok = Math.abs(dif) <= 1, w = quemFez || depois.by || "";
      depois.hist = [{d: depois.last, w, ok, r: novo}, ...hist].slice(0, 12);
      depois.bom = (antes.bom || 0) + (ok ? 1 : 0);
      if (ok) soma(w, 1);
    } else {  // desfizeram a rega
      depois.hist = hist.filter(h => h.r <= novo);
      for (const h of hist) if (h.r > novo && h.ok) { depois.bom = Math.max(0, (depois.bom || 0) - 1); soma(h.w, -1); }
    }
    this.por("config/jardim", j);
  }
  // procura os cuidados da planta e, com o id dela, guarda junto para os dois verem quando quiserem
  async planta(d) {
    const nome = typeof d.nome === "string" ? d.nome.replace(/\s+/g, " ").trim().slice(0, 80) : "", k = limpo(nome);
    if (k.length < 2) return json({erro: "Escreva o nome da planta."}, 400);
    let r = null;
    const velha = this.sql.exec("SELECT body, t FROM buscas WHERE nome = ?", k).toArray()[0];
    if (velha && !(d.denovo && Date.now() - velha.t > 6e4)) r = JSON.parse(velha.body);
    if (!r) {
      const hoje = diaDe(Date.now()), [dia, n] = (this.kv("buscou") || "").split(" "), feitas = dia === hoje ? Number(n) : 0;
      if (feitas >= 60) return json({erro: "Já foram muitas buscas hoje. Tente amanhã."}, 429);
      this.kv("buscou", `${hoje} ${feitas + 1}`);
      r = {...await pesquisar(nome, this.env.AI), t: Date.now()};
      if (r.origem === "guia" ? r.fontes : r.origem === "ia") this.sql.exec("INSERT OR REPLACE INTO buscas VALUES (?,?,?)", k, JSON.stringify(r), r.t);
    }
    if (/^[\w-]{1,60}$/.test(d.id || "") && this.doc("plants/" + d.id) && r.origem !== "falhou") {
      this.por("guias/" + d.id, {...r, busca: nome});
      this.kv("v", Number(this.kv("v") || 0) + 1);
      this.chamar();
    }
    return json(r);
  }

  // ---------- Web Push (RFC 8291 e 8292) ----------
  async vapid() {
    if (this.chaves) return this.chaves;
    let j = this.kv("vapid");
    if (!j) {
      const par = await crypto.subtle.generateKey({name: "ECDSA", namedCurve: "P-256"}, true, ["sign", "verify"]);
      j = JSON.stringify({priv: await crypto.subtle.exportKey("jwk", par.privateKey), pub: b64u(await crypto.subtle.exportKey("raw", par.publicKey))});
      if (this.kv("vapid")) j = this.kv("vapid"); else this.kv("vapid", j);
    }
    const {priv, pub} = JSON.parse(j);
    return this.chaves = {pub, priv: await crypto.subtle.importKey("jwk", priv, {name: "ECDSA", namedCurve: "P-256"}, false, ["sign"])};
  }
  async empurrar(s, aviso) {
    try {
      const {pub, priv} = await this.vapid(), host = this.kv("host");
      const jwt = [{typ: "JWT", alg: "ES256"}, {aud: new URL(s.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: "https://" + host}].map(x => b64u(enc.encode(JSON.stringify(x)))).join(".");
      const ass = b64u(await crypto.subtle.sign({name: "ECDSA", hash: "SHA-256"}, priv, enc.encode(jwt)));
      const r = await fetch(s.endpoint, {method: "POST", body: await cifrar(enc.encode(JSON.stringify(aviso)), s),
        headers: {Authorization: `vapid t=${jwt}.${ass}, k=${pub}`, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "high"}});
      if (r.status === 404 || r.status === 410) this.sql.exec("DELETE FROM subs WHERE endpoint = ?", s.endpoint);
      if (!r.ok) console.log("aviso recusado", r.status, (await r.text()).slice(0, 200));
      return r.ok;
    } catch (e) { console.log("aviso falhou", e.message); return false; }
  }
  webSocketMessage() {}
  webSocketClose(w) { try { w.close(); } catch {} }
  webSocketError() {}
}

const junta = (...p) => { const r = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of p) { r.set(x, i); i += x.length; } return r; };
async function hkdf(sal, ikm, info, n) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({name: "HKDF", hash: "SHA-256", salt: sal, info}, k, n * 8));
}
export async function cifrar(texto, s) {
  const deles = deb64(s.p256dh), curva = {name: "ECDH", namedCurve: "P-256"};
  const par = await crypto.subtle.generateKey(curva, true, ["deriveBits"]);
  const meu = new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey));
  const outro = await crypto.subtle.importKey("raw", deles, curva, false, []);
  const seg = new Uint8Array(await crypto.subtle.deriveBits({name: "ECDH", public: outro}, par.privateKey, 256));
  const ikm = await hkdf(deb64(s.auth), seg, junta(enc.encode("WebPush: info\0"), deles, meu), 32);
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(sal, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(sal, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const c = new Uint8Array(await crypto.subtle.encrypt({name: "AES-GCM", iv: nonce}, k, junta(texto, new Uint8Array([2]))));
  return junta(sal, new Uint8Array([0, 0, 16, 0, 65]), meu, c);
}
