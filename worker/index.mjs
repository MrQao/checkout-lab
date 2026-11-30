import {proxyChat} from './chat-proxy.mjs';
// ASSETS is embedded by scripts/build-worker.mjs, keeping source and credentials separate.
export default {async fetch(request){
 const url=new URL(request.url);
 if(url.pathname==='/api/chat')return proxyChat(request);
 if(url.pathname.startsWith('/api/'))return Response.json({error:'不存在的接口。'},{status:404});
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
 const asset=ASSETS[url.pathname==='/'?'/index.html':url.pathname];
 if(!asset)return new Response('Not found',{status:404});
 return new Response(request.method==='HEAD'?null:asset.content,{headers:{'Content-Type':asset.type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"frame-ancestors 'none'"}});
}};
