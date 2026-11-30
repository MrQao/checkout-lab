import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
const response=await worker.fetch(new Request('https://lab.example/'));
assert.equal(response.status,200);const html=await response.text();
assert.match(html,/结账研究室/);
for(const path of ['/app.mjs','/chat.mjs','/chat-core.mjs','/style.css','/studio.mjs']){
 const r=await worker.fetch(new Request('https://lab.example'+path));assert.equal(r.status,200,path);
}
const request=new Request('https://lab.example/api/chat',{method:'POST',headers:{origin:'https://lab.example','Content-Type':'application/json'},body:'{}'});
assert.equal((await worker.fetch(request)).status,401);
assert.equal((await worker.fetch(new Request('https://lab.example/api/unknown'))).status,404);
console.log('Built Worker: page, chat assets, API routing and missing-key protection PASS');
