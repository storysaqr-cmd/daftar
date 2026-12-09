var CACHE='daftar-v1';
var ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET') return;
  var u;
  try{ u=new URL(req.url) }catch(err){ return }
  if(u.origin!==self.location.origin) return;
  e.respondWith(
    caches.match(req,{ignoreSearch:true}).then(function(hit){
      var net=fetch(req).then(function(res){
        if(res && res.status===200 && res.type!=='opaque'){
          var cp=res.clone();
          caches.open(CACHE).then(function(c){c.put(req,cp)});
        }
        return res;
      }).catch(function(){
        return hit || caches.match('./index.html') || Response.error();
      });
      return hit || net;
    })
  );
});
