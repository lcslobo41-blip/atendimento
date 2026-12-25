// sw_tecnico_TESTE.js – faz o app do técnico ABRIR sem internet (fica na raiz do GitHub, junto com o app)
// Só cuida das páginas pecas_tecnico_*.html e dos arquivos do Firebase e das letras. Não mexe no formulário do cliente nem no Painel.
const LOJA = "ff-tecnico-v34";
const FB = "https://www.gstatic.com/firebasejs/10.12.2/";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(LOJA).then(c => c.addAll([FB + "firebase-app.js", FB + "firebase-firestore.js"]))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith("ff-tecnico-") && k !== LOJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// a página é guardada sem o ?t=&k= (a chave do técnico não entra aqui)
const limpa = u => { const x = new URL(u); return x.origin + x.pathname; };
self.addEventListener("message", e => { const u = e.data && e.data.guardar; if (u && /\/pecas_tecnico_[^/]*\.html$/.test(new URL(u).pathname)) e.waitUntil(fetch(u, { cache: "no-cache" }).then(r => r.ok && caches.open(LOJA).then(c => c.put(u, r))).catch(() => { })); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin && /\/pecas_tecnico_[^/]*\.html$/.test(u.pathname)) {   // com internet: sempre a versão nova; sem resposta em 4 s: a guardada
    e.respondWith((async () => {
      const c = await caches.open(LOJA), g = await c.match(limpa(e.request.url));
      const r = fetch(e.request).then(x => { if (x.ok) c.put(limpa(e.request.url), x.clone()); return x; });
      if (!g) return r;
      return Promise.race([r, new Promise(ok => setTimeout(() => ok(g), 4000))]).catch(() => g);
    })());
  } else if (u.href.startsWith(FB) || u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(LOJA).then(c => c.match(e.request).then(g => g || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
  }
});
