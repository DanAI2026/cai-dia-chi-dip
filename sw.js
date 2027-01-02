// Lưu sẵn phần mềm (bản đã khóa) trên máy để mở được khi không có mạng.
const CACHE='dia-chi-dip-20270102155459',ANH=null;
const V=["./", "./index.html", "./noi-dung.bin", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"],THEM=["https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Be+Vietnam+Pro:wght@400;500;600&family=JetBrains+Mono:wght@500;700&display=swap"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{
  await c.addAll(V.map(u=>new Request(u,{cache:'reload'})));
  await Promise.all(THEM.map(u=>fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r)).catch(()=>{})));
}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dia-chi-dip-')&&x!==CACHE&&x!==ANH).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const mang=(r,ms)=>new Promise((ok,bad)=>{const t=setTimeout(()=>bad(Error('cham')),ms);fetch(r).then(x=>{clearTimeout(t);ok(x);},x=>{clearTimeout(t);bad(x);});});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),nha=u.origin===location.origin;
  if(nha&&u.pathname.includes('/module/')&&!location.pathname.includes('/module/'))return;
  if(!nha&&!/^(fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com)$/.test(u.hostname))return;
  const trang=r.mode==='navigate',laAnh=ANH&&nha&&u.pathname.includes('/trang/');
  e.respondWith(caches.open(laAnh?ANH:CACHE).then(async c=>{
    const k=trang?'./index.html':r,co=await c.match(k,{ignoreSearch:nha});
    if(co&&laAnh)return co;
    const n=mang(r,co?6000:30000).then(async x=>{if(x.ok||x.type==='opaque')await c.put(k,x.clone());return x;});
    if(co){e.waitUntil(n.catch(()=>{}));return co;}
    return n.catch(()=>trang?new Response('<meta charset="utf-8"><p style="font:16px sans-serif;padding:24px">Chưa có mạng. Mở phần mềm một lần khi có mạng để lưu về máy.</p>',{headers:{'Content-Type':'text/html; charset=utf-8'}}):Response.error());
  }));
});
