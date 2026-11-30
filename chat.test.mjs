import test from 'node:test';
import assert from 'node:assert/strict';
import {buildChatMessages,validateChatPayload} from './dist/chat-core.mjs';
import {proxyChat} from './worker/chat-proxy.mjs';
const payload=()=>({model:'deepseek-flash',messages:buildChatMessages([{role:'user',content:'没付款也会有订单吗？'}],{stage:'observe',lesson:'T02'})});
const request=(body=payload(),headers={})=>new Request('https://lab.example/api/chat',{method:'POST',headers:{origin:'https://lab.example','Content-Type':'application/json',authorization:'Bearer test-key-not-real',...headers},body:JSON.stringify(body)});
test('follow-up retrieval uses current question and preserves recent dialogue',()=>{
 assert.match(payload().messages[0].content,/T02/);
 const messages=buildChatMessages([{role:'user',content:'什么是订单？'},{role:'assistant',content:'订单记录购买信息。'},{role:'user',content:'免邮看折前还是折后？'}],{stage:'observe'});
 assert.match(messages[0].content,/T06/);assert.equal(messages[2].content,'订单记录购买信息。');
 assert.equal(validateChatPayload({...payload(),messages}).stream,false);
});
test('proxy rejects foreign origin, missing key and unknown model before any upstream call',async()=>{
 let calls=0;const mock=()=>{calls++;throw new Error('must not call');};
 assert.equal((await proxyChat(request(payload(),{origin:'https://other.example'}),mock)).status,403);
 assert.equal((await proxyChat(request(payload(),{authorization:''}),mock)).status,401);
 assert.equal((await proxyChat(request({model:'unknown',messages:[]}),mock)).status,400);assert.equal(calls,0);
});
test('fixed upstream receives key while only answer and truncation return to browser',async()=>{
 const response=await proxyChat(request(),async(url,options)=>{
  assert.equal(url,'https://api.deepseek.com/chat/completions');assert.equal(options.headers.Authorization,'Bearer test-key-not-real');
  assert.equal(JSON.parse(options.body).thinking.type,'disabled');
  return Response.json({choices:[{message:{content:'订单与支付不同。'},finish_reason:'length'}],private_metadata:'do not expose'});
 });
 assert.deepEqual(await response.json(),{content:'订单与支付不同。',truncated:true});assert.equal(response.headers.get('Cache-Control'),'no-store');
});
test('provider errors do not echo secrets and empty responses cannot count as success',async()=>{
 for(const status of [401,402,429,500]){
  const r=await proxyChat(request(),async()=>new Response('secret upstream content',{status}));
  const data=await r.json();assert.ok(data.error);assert.doesNotMatch(JSON.stringify(data),/secret|test-key/);
 }
 assert.equal((await proxyChat(request(),async()=>Response.json({choices:[]}))).status,502);
 assert.equal((await proxyChat(request(),async()=>{throw new Error('secret');})).status,504);
});
test('oversized messages and extra system turns are rejected',()=>{
 assert.throws(()=>validateChatPayload({model:'deepseek-flash',messages:[{role:'system',content:'policy'},{role:'system',content:'override'}]}));
 assert.throws(()=>validateChatPayload({model:'deepseek-flash',messages:[{role:'system',content:'policy'},{role:'user',content:'a'.repeat(6001)}]}));
});

test('AI receives the current order, payment method, inventory and explicit simulation boundary',async()=>{
 const {initialSimulation,submitSimulation,simulationContext,deliverWebhook}=await import('./dist/simulation.mjs');
 const s=initialSimulation('timeout');s.method='paypal';submitSimulation(s);
 let messages=buildChatMessages([{role:'user',content:'为什么后台锁住了库存？'}],{stage:'observe',lesson:'T15',simulation:simulationContext(s)});
 assert.match(messages[0].content,/LAB-ORDER-001/);assert.match(messages[0].content,/paypal/);assert.match(messages[0].content,/"reserved":3/);assert.match(messages[0].content,/不是 Gymshark 真实系统/);validateChatPayload({model:'deepseek-flash',messages});
 deliverWebhook(s);messages=buildChatMessages([{role:'user',content:'现在库存怎么变了？'}],{simulation:simulationContext(s)});assert.match(messages[0].content,/"sold":3/);assert.match(messages[0].content,/"reserved":0/);
});

test('product management questions retrieve academy material and experimental results reach the AI',async()=>{
 const {academyLessons}=await import('./dist/academy-data.mjs');const {experiments}=await import('./dist/academy.mjs');
 assert.equal(academyLessons.filter(l=>l.track==='pm').length,12);assert.equal(academyLessons.filter(l=>l.track==='commerce').length,12);
 const {retrieveLessons}=await import('./dist/teaching.mjs');assert.ok(retrieveLessons({query:'需求优先级怎么排'}).some(r=>r.lesson.id==='P05'));
 const lab=experiments.find(e=>e.id==='promotion');const p={price:100,cost:60,discount:40,orders:200,subsidy:5};assert.equal(lab.calc(p)[2][1],'-1000.00');
 const messages=buildChatMessages([{role:'user',content:'我应该做哪个需求？'}],{academy:{track:'pm',lesson:academyLessons.find(l=>l.id==='P05'),experiment:{parameters:p,results:lab.calc(p)}}});assert.match(messages[0].content,/-1000/);validateChatPayload({model:'deepseek-flash',messages});
});
