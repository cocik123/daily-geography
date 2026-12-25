// 화면, 이야기를 폰에 저장해 두어 인터넷 없이도, 신호가 약해도 바로 열리게 한다.
// 고칠 때마다 이 번호와 index.html의 ?v= 번호를 함께 올린다(check.js가 같은지 검사한다).
const N = 3, V = "meridian-v" + N, PIC = "meridian-pic";
// 저장본은 설치할 때 한꺼번에 받은 한 벌만 쓴다. 화면만 새것이고 자료는 옛것인 짝이 생기지 않게 하려는 것이다.
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png",
  ...["data", "pics", "map", "road"].map(f => `./${f}.js?v=${N}`)];
// 사진은 따로 모아 두고 판이 바뀌어도 지우지 않는다. 글자 하나 고칠 때마다 몇 MB를 다시 받지 않게 하려는 것이다.
// 그래서 사진을 바꿀 때는 pics.js의 P를 올려 주소를 바꾼다. 못 받은 사진이 있어도 앱은 그대로 열리고, 다음에 다시 받는다.
let busy;
const fill = () => busy ||= (async () => {
  const src = await (await caches.match(`./pics.js?v=${N}`)).text(), want = JSON.parse(src.match(/const FILES=(.*);/)[1]).map(u => new URL(u, location.href).href);
  const c = await caches.open(PIC), have = new Set((await c.keys()).map(r => r.url));
  for (const u of have) if (!want.includes(u)) await c.delete(u);
  const todo = want.filter(u => !have.has(u));
  await Promise.all([0, 1, 2].map(async () => { for (let u; (u = todo.shift());) await c.add(u).catch(() => {}); }));
})().catch(() => {}).finally(() => { busy = null; });
self.addEventListener("message", e => { if (e.data === "pics") e.waitUntil(fill()); });
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("meridian-") && k !== V && k !== PIC).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const q = e.request;
  if (q.method !== "GET" || new URL(q.url).origin !== location.origin) return;
  const saved = o => caches.open(V).then(c => c.match(q, o)), any = async () => (await saved({ ignoreSearch: true })) || Response.error();
  // 화면은 새것을 먼저 받아 보고, 1.5초 안에 안 오면 저장본을 쓴다.
  // 나머지는 주소(?v=번호)까지 같은 저장본이 있으면 바로 쓴다. 번호가 같으면 내용도 같으니 기다릴 까닭이 없다.
  if (/\.webp$/.test(new URL(q.url).pathname)) {
    e.respondWith(caches.open(PIC).then(async c => (await c.match(q)) || fetch(q).then(r => { if (r.ok) e.waitUntil(c.put(q, r.clone())); return r; })).catch(() => Response.error()));
  } else if (q.mode === "navigate") {
    const late = new Promise(ok => setTimeout(async () => { const r = await saved({ ignoreSearch: true }); if (r) ok(r); }, 1500));
    e.respondWith(Promise.race([fetch(q, { cache: "no-cache" }), late]).catch(any));
  } else e.respondWith(saved().then(r => r || fetch(q, { cache: "no-cache" })).catch(any));
});
