export const PROJECT_CHAT='codex://threads/01a1f80c-7358-7d10-8783-0b828d2a1d60';
export function createSubmitter({buildAssignment,toast,download}){
 let bridge=null;
 const sent=new Map(),pending=new Set(),uncertain=new Set();
 const label=()=>bridge?'发给 GPT · 本段小作业':'复制本段并返回项目会话';
 function updateLabels(){document.querySelectorAll('[data-submit-paragraph]').forEach(b=>{b.textContent=label();});document.querySelectorAll('[data-submit-mode]').forEach(el=>el.textContent=bridge?'已连接当前项目会话，点击即可排队提交本段作业。':'当前为文件/在线模式：复制后打开项目会话，粘贴并发送。直接发送请使用本地运行版。');}
 async function detect(){if(!['http:','https:'].includes(location.protocol)||!['127.0.0.1','localhost'].includes(location.hostname))return;try{const r=await fetch('/api/assignment-config',{cache:'no-store'});if(r.ok){const c=await r.json();if(c.threadId==='01a1f80c-7358-7d10-8783-0b828d2a1d60'&&typeof c.csrf==='string')bridge=c;}}catch(e){}updateLabels();}
 async function submit(button,key){
  let prompt;try{prompt=buildAssignment(key);}catch(e){toast(e.message);return;}
  if(pending.has(key))return;
  const message=document.querySelector(`[data-submit-status="${key}"]`);
  if(!bridge){try{await navigator.clipboard.writeText(prompt);if(message)message.textContent='已复制本段小作业。打开项目会话后粘贴并发送。';toast('本段已复制，请打开项目会话粘贴发送。');}catch(e){download(prompt,'本段小作业.txt','text/plain;charset=utf-8');if(message)message.textContent='复制未获允许，已下载本段作业。请将文件内容粘贴到项目会话。';}return;}
  if(sent.get(key)===prompt){if(message)message.textContent='这一版已提交，修改内容后可以再次提交。';toast('这一版已经提交，请先查看项目会话的反馈。');return;}
  if(uncertain.has(key)){if(message)message.textContent='上次提交结果未知，请先打开项目会话核对，再刷新此页。';return;}
  pending.add(key);button.disabled=true;button.textContent='正在提交…';if(message)message.textContent='正在将本段小作业提交到当前项目会话…';
  try{
   const response=await fetch('/api/assignments',{method:'POST',headers:{'Content-Type':'application/json','X-Assignment-CSRF':bridge.csrf},body:JSON.stringify({prompt,requestId:crypto.randomUUID()})});
   const result=await response.json();
   if(!response.ok){if(result.uncertain)uncertain.add(key);throw new Error(result.error||'提交未完成，请检查本地服务。');}
   sent.set(key,prompt);if(message)message.textContent=result.message;toast(result.message);
  }catch(e){if(e instanceof TypeError)uncertain.add(key);if(message)message.textContent=uncertain.has(key)?'连接中断或处理超时，提交结果未知。请先打开项目会话核对，避免重复提交。':e.message;toast(uncertain.has(key)?'提交结果未知，请先到项目会话核对。':e.message);}
  finally{pending.delete(key);button.disabled=false;button.textContent=label();}
 }
 return {label,detect,updateLabels,submit};
}
