import {buildChatMessages,CHAT_MODELS} from './chat-core.mjs';
import {retrieveLessons} from './teaching.mjs';
import {sources} from './lessons.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function createChat({getContext}){
 const root=document.createElement('div');root.id='chat-widget';document.body.append(root);
 let opened=false,settings=false,key='',model=CHAT_MODELS[0],messages=[],draft='',busy=false,issue='',controller=null;
 const settingsKey='checkout-lab-deepseek-settings-v1';
 let savedLocally=false,envStorage=false,serverConfigured=false;
 const localService=location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname);
 let settingsReady=Promise.resolve();
 try{
  const saved=JSON.parse(localStorage.getItem(settingsKey)||'null');
  if(saved&&typeof saved.key==='string'&&/^[^\s]{8,256}$/.test(saved.key)){key=saved.key;savedLocally=true;}
  if(CHAT_MODELS.includes(saved?.model))model=saved.model;
 }catch{issue='浏览器本地设置暂时无法读取，请检查是否允许此网站保存数据。';}
 function persistSettings(){
  try{const value=JSON.stringify(envStorage?{model}:{key,model});localStorage.setItem(settingsKey,value);if(localStorage.getItem(settingsKey)!==value)throw new Error();savedLocally=true;return true;}
  catch{savedLocally=false;return false;}
 }

 async function settingsRequest(payload){
  const config=await fetch('/api/assignment-config',{signal:AbortSignal.timeout(5000)});
  if(!config.ok)throw new Error('本地服务尚未就绪，请重新启动结账研究室。');
  const response=await fetch('/api/chat-settings',{method:'POST',headers:{'Content-Type':'application/json','X-Assignment-CSRF':(await config.json()).csrf},body:JSON.stringify(payload),signal:AbortSignal.timeout(5000)});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||'本地配置保存失败。');
  return data;
 }
 async function loadServerSettings(){
  if(!localService)return;
  try{
   const response=await fetch('/api/chat-settings',{signal:AbortSignal.timeout(5000)});
   if(!response.ok)throw new Error('请重启本地服务，启用 .env 保存。');
   const saved=await response.json();
   envStorage=saved.storage==='env';
   if(!envStorage)return;
   serverConfigured=saved.configured;
   if(serverConfigured){model=CHAT_MODELS.includes(saved.model)?saved.model:model;key='';persistSettings();}
   else if(key){
    const stored=await settingsRequest({key,model});
    serverConfigured=stored.configured;key='';persistSettings();
    issue='已有 Key 已自动保存到本地 .env，以后无需再次输入。';
   }
  }catch(e){issue=e.message||'本地配置读取失败，请重启本地服务。';}
  render();
 }
 async function forgetKey(){
  try{
   await settingsReady;
   if(localService&&!envStorage)throw new Error('请先重启本地服务，再清除本地 Key。');
   if(envStorage)await settingsRequest({clear:true});
   localStorage.removeItem(settingsKey);
   key='';serverConfigured=false;savedLocally=false;
   issue=envStorage?'本地 .env 和浏览器保存的 Key 已清除。':'本机保存的 Key 已清除。当前为教材模式。';
  }catch(e){issue=e.message||'清除失败，请重试。';}
  render();
 }

 function render(){
  const ctx=getContext();
  root.innerHTML=`<button id="chat-launcher" aria-expanded="${opened}" aria-controls="chat-panel"><span aria-hidden="true">✧</span> 问问老师${opened?' −':' +'}</button><section id="chat-panel" class="chat-panel" aria-label="AI 学习小窗" ${opened?'':'hidden'}><header class="chat-header"><div><strong>结账小老师 <span>✧</span></strong><small>${(key||serverConfigured)?'DeepSeek · 页面内对话':'教材模式 · 配置 Key 后启用 AI'}</small></div><button id="chat-settings-toggle" aria-label="聊天设置" aria-expanded="${settings}" ${busy?'disabled':''}>⚙</button><button id="chat-close" aria-label="收起聊天小窗">×</button></header><div class="chat-context"><span>正在学 · ${esc(ctx.label||'学习首页')}</span><button id="chat-clear" ${busy||!messages.length?'disabled':''}>新对话</button></div>
  <form id="chat-settings" class="chat-settings" ${settings?'':'hidden'}><label for="chat-key">DeepSeek API Key</label><input id="chat-key" type="password" autocomplete="off" spellcheck="false" maxlength="256" placeholder="${(key||serverConfigured)?(serverConfigured?'已保存在本地 .env，填入可替换':savedLocally?'已保存在本机，填入可替换':'已配置，填入可替换'):'粘贴你的 API Key'}" ${busy?'disabled':''}><label for="chat-model">模型</label><select id="chat-model" ${busy?'disabled':''}>${CHAT_MODELS.map(m=>`<option value="${m}" ${m===model?'selected':''}>${m===CHAT_MODELS[0]?'Flash · 日常讲解':'Pro · 复杂分析'}</option>`).join('')}</select><p>${localService?'Key 保存到本地服务的 .env，刷新、换浏览器或重启服务后自动使用；可更新或清除。':'Key 保存在此设备的当前浏览器中，刷新或重新打开会自动读取；可随时清除。'}发送时，经本平台转发给 DeepSeek；问题、最近对话与相关教材会一并发送。</p><div><button class="button primary small" type="submit" ${busy?'disabled':''}>应用设置</button><button class="button quiet small" id="chat-forget" type="button" ${busy?'disabled':''}>清除 Key</button><a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener noreferrer">获取 Key ↗</a></div></form>
  <div class="chat-messages" role="log" aria-label="聊天记录" aria-live="polite" aria-relevant="additions text">${!messages.length?`<div class="chat-welcome"><span>✧</span><h3>哪里没懂，直接问。</h3><p>我会结合你正在看的课程讲解。可以从一个小问题开始。</p><div>${['没付款也会有订单吗？','没有商家后台怎么学？','支付超时为什么不能再付？'].map(q=>`<button data-chat-question="${q}">${q} ↗</button>`).join('')}</div></div>`:messages.map(m=>`<article class="chat-message ${m.role}"><small>${m.role==='user'?'你':m.local?'教材摘录 · 非 AI 回答':'小老师 · DeepSeek'}</small><div>${esc(m.content)}</div></article>`).join('')}${busy?'<div class="chat-thinking" role="status">✧ 正在结合课程思考…</div>':''}</div>
  <div class="chat-error" role="status" ${issue?'':'hidden'}>${esc(issue)}${messages.at(-1)?.role==='user'&&!busy?'<button id="chat-retry">重试本次问题</button>':''}</div><form id="chat-form"><label class="sr-only" for="chat-input">向 AI 老师提问</label><textarea id="chat-input" maxlength="4000" rows="2" placeholder="写下问题，Enter 发送，Shift + Enter 换行">${esc(draft)}</textarea><div class="chat-composer-foot"><span>${(key||serverConfigured)?'发送到 DeepSeek · 已接入课程与模拟后台':'未配置 Key · 只查找本地教材'}</span>${busy?'<button class="button quiet small" type="button" id="chat-stop">停止</button>':'<button class="button primary small" type="submit">发送 ↑</button>'}</div></form></section>`;
  const log=root.querySelector('.chat-messages');log.scrollTop=log.scrollHeight;
 }
 function open(prefill=''){opened=true;if(prefill)draft=prefill;render();root.querySelector('#chat-input').focus();}
 function close(){opened=false;render();root.querySelector('#chat-launcher').focus();}
 async function send(retry=false){
  await settingsReady;
  if(busy)return;
  const question=retry?messages.at(-1)?.content:draft.trim();
  if(!question)return;
  if(!retry){messages.push({role:'user',content:question});draft='';}
  issue='';
  const ctx=getContext();
  if(!key&&!serverConfigured){
   const found=retrieveLessons({query:question,stage:ctx.stage});
   messages.push({role:'assistant',local:true,content:found.length?found.map(({lesson:l})=>`${l.id} · ${l.title}\n\n${l.explanation}\n\n${l.example}\n\n适用边界：${l.boundary}${l.sources.length?'\n资料：'+l.sources.map(id=>sources[id].url).join('\n'):''}`).join('\n\n——\n\n'):'现有教材里没有找到相关讲解。你可以在设置中填入 DeepSeek API Key，启用 AI 对话。'});
   render();root.querySelector('#chat-input').focus();return;
  }
  if(location.protocol==='file:'){issue='离线文件可以查看教材。使用 AI 聊天请打开本地服务或线上平台。';render();return;}
  busy=true;controller=new AbortController();const activeController=controller;
  const timeout=setTimeout(()=>activeController.abort('timeout'),90000);
  render();
  try{
   const headers={'Content-Type':'application/json'};
   if(key)headers.Authorization='Bearer '+key;
   if(['127.0.0.1','localhost'].includes(location.hostname)){
    const config=await fetch('/api/assignment-config',{signal:activeController.signal});
    if(!config.ok)throw new Error('本地服务尚未就绪，请重新启动结账研究室。');
    headers['X-Assignment-CSRF']=(await config.json()).csrf;
   }
   const response=await fetch('/api/chat',{method:'POST',headers,body:JSON.stringify({model,messages:buildChatMessages(messages.filter(m=>!m.local),ctx)}),signal:activeController.signal});
   const data=await response.json().catch(()=>({error:'服务返回格式异常，请重新启动本地服务或稍后再试。'}));
   if(!response.ok)throw new Error(data.error||'暂时无法获得回答，请稍后重试。');
   if(typeof data.content!=='string'||!data.content.trim())throw new Error('没有收到回答正文，请重试。');
   messages.push({role:'assistant',content:data.content});
   if(data.truncated)issue='本次回答达到长度上限，可继续追问“请继续”。';
  }catch(e){issue=activeController.signal.aborted?(activeController.signal.reason==='timeout'?'等待超过 90 秒，可以手动重试。':'已停止等待。再次发送会发起一次新的请求。'):e.message||'连接失败，请检查网络后重试。';}
  finally{clearTimeout(timeout);busy=false;controller=null;render();if(opened)root.querySelector('#chat-input').focus();}
 }
 root.addEventListener('input',e=>{if(e.target.id==='chat-input')draft=e.target.value;});
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='chat-launcher'){if(opened)close();else open();}
  if(b.id==='chat-close')close();
  if(b.id==='chat-settings-toggle'){settings=!settings;render();if(settings)root.querySelector('#chat-key').focus();}
  if(b.id==='chat-forget')forgetKey();
  if(b.id==='chat-clear'&&!busy){messages=[];issue='';draft='';render();root.querySelector('#chat-input').focus();}
  if(b.id==='chat-stop')controller?.abort('stopped');
  if(b.id==='chat-retry')send(true);
  if(b.dataset.chatQuestion){draft=b.dataset.chatQuestion;render();root.querySelector('#chat-input').focus();}
 });
 root.addEventListener('submit',async e=>{
  e.preventDefault();
  if(e.target.id==='chat-form')send();
  if(e.target.id==='chat-settings'){
   const value=root.querySelector('#chat-key').value.trim();
   if(value&&!/^[^\s]{8,256}$/.test(value)){issue='Key 格式不正确，请重新粘贴。';render();return;}
   await settingsReady;
   model=root.querySelector('#chat-model').value;
   if(localService){
    if(!envStorage){issue='请先重启本地服务，启用 .env 保存。';render();return;}
    busy=true;render();
    try{
     const candidate=value||key;
     const saved=await settingsRequest({model,...(candidate?{key:candidate}:{})});
     serverConfigured=saved.configured;key='';persistSettings();settings=false;
     issue=serverConfigured?'Key 已保存到本地 .env，以后自动使用。':'尚未填写 Key，当前为教材模式。';
    }catch(e){if(value)key=value;issue=e.message||'本地 .env 保存失败，请重试。';}
    finally{busy=false;render();}
   }else{
    if(value)key=value;
    const stored=key?persistSettings():false;settings=false;
    issue=key?(stored?'Key 已保存在本机。刷新或重新打开后会自动使用。':'浏览器保存失败，当前仅本次页面可用。'):'尚未填写 Key，当前为教材模式。';render();
   }
   root.querySelector('#chat-input').focus();
  }
 });
 root.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&opened){e.preventDefault();close();}
  if(e.target.id==='chat-input'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send();}
 });
 render();
 settingsReady=loadServerSettings();
 return {open,refresh(){if(opened&&!busy){const label=root.querySelector('.chat-context>span');if(label)label.textContent='正在学 · '+(getContext().label||'学习首页');}}};
}
