const CACHE="fajr-sup-v2";
const ASSETS=["./","./index.html","./manifest.json","/icon.svg","/icon-192.png","/icon-512.png","/maskable-512.png","/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))["catch"](()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// الصفحة: الشبكة الأول، ولو اتأخرت أكتر من ٣.٥ ثانية نعرض المحفوظ على طول (شبكة الموبايل الضعيفة ما توقفش الفتح)
const T=3500;
self.addEventListener("fetch",e=>{
 const r=e.request;
 if(r.method!=="GET")return;
 const u=new URL(r.url);
 if(u.origin!==self.location.origin)return;
 const isDoc=r.mode==="navigate"||(r.headers.get("accept")||"").indexOf("text/html")>=0;
 if(isDoc){
  e.respondWith(new Promise(res=>{
   let done=false;const fin=x=>{if(!done&&x){done=true;res(x)}};
   const t=setTimeout(()=>caches.match("./index.html").then(c=>fin(c)),T);
   fetch(r).then(x=>{clearTimeout(t);const c=x.clone();caches.open(CACHE).then(k=>k.put(r,c))["catch"](()=>{});fin(x)})
    ["catch"](()=>{clearTimeout(t);caches.match(r).then(c=>c||caches.match("./index.html")).then(fin)});
  }));
  return;
 }
 e.respondWith(caches.match(r).then(c=>c||fetch(r).then(x=>{const cl=x.clone();caches.open(CACHE).then(k=>k.put(r,cl))["catch"](()=>{});return x})));
});
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
