import {validateChatPayload} from '../dist/chat-core.mjs';
export const errorMessage=status=>({401:'DeepSeek Key 无效，请检查后重新配置。',402:'DeepSeek 余额不足，请充值后再试。',429:'DeepSeek 请求较多，请稍后重试。',400:'模型或请求不受支持，请检查模型设置。'}[status]||'DeepSeek 暂时没有返回有效回答，请稍后重试。');
const json=(status,data)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function proxyChat(request,fetchImpl=fetch){
 if(request.method!=='POST')return json(405,{error:'请使用 POST 请求。'});
 if(request.headers.get('origin')!==new URL(request.url).origin)return json(403,{error:'请从学习平台内发送。'});
 const auth=request.headers.get('authorization')||'';
 if(!/^Bearer [^\s]{8,256}$/.test(auth))return json(401,{error:'请先在小窗设置中填入 DeepSeek API Key。'});
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json(415,{error:'请求格式不正确。'});
 let payload;
 try{const text=await request.text();if(text.length>128*1024)return json(413,{error:'聊天内容过长，请开启新对话。'});payload=validateChatPayload(JSON.parse(text));}catch{return json(400,{error:'聊天内容格式不正确或过长。'});}
 try{
  const upstream=await fetchImpl('https://api.deepseek.com/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':auth},body:JSON.stringify(payload),signal:AbortSignal.timeout(85000)});
  if(!upstream.ok){await upstream.body?.cancel();return json(upstream.status===401?401:upstream.status===402?402:upstream.status===429?429:502,{error:errorMessage(upstream.status)});}
  const data=await upstream.json(),text=data.choices?.[0]?.message?.content;
  if(typeof text!=='string'||!text.trim())return json(502,{error:'DeepSeek 没有返回正文，请再试一次。'});
  return json(200,{content:text.slice(0,24000),truncated:data.choices?.[0]?.finish_reason==='length'});
 }catch{return json(504,{error:'连接 DeepSeek 超时或中断。可以手动重试，不会自动重复请求。'});}
}
