export const PROJECT_CHAT='codex://threads/01a1f80c-7358-7d10-8783-0b828d2a1d60';
export const PROJECT_PATH='/Users/mrqao/PycharmProjects/shopify_learn';
export function buildDraftLink(prompt){
 if(typeof prompt!=='string'||!prompt.trim())throw new Error('请先填写问题或草稿。');
 return `codex://threads/new?path=${encodeURIComponent(PROJECT_PATH)}&prompt=${encodeURIComponent(prompt)}`;
}
export function createSubmitter({buildAssignment,toast,download}){
 const label=(key='')=>key==='__stage'?'将整阶段进度发给 GPT 指导':'打开新对话 · 本段指导';
 function updateLabels(){
  document.querySelectorAll('[data-submit-paragraph]').forEach(b=>{b.textContent=label();});
  document.querySelectorAll('[data-submit-stage]').forEach(b=>{b.textContent=label('__stage');});
  document.querySelectorAll('[data-submit-mode]').forEach(el=>{el.textContent='点击会打开本项目的新对话并预填内容，检查后由你发送。需要此电脑已安装 Codex 桌面应用。';});
 }
 function submit(button,key){
  try{
   const prompt=buildAssignment(key),url=buildDraftLink(prompt);
   const link=document.createElement('a');link.href=url;document.body.append(link);link.click();link.remove();
   const message=document.querySelector(`[data-submit-status="${key}"]`);
   if(message)message.textContent='已请求打开本项目的新对话并填入内容，尚未发送。若没有打开，可复制内容后手动粘贴。';
   toast('正在打开新对话；请检查输入框内容后点击发送。');
  }catch(e){toast(e.message);}
 }
 async function copyDraft(key){
  try{const prompt=buildAssignment(key);try{await navigator.clipboard.writeText(prompt);toast('内容已复制，可粘贴到本项目的新对话。');}catch(e){download(prompt,key==='__stage'?'整阶段进度.txt':'本段指导.txt','text/plain;charset=utf-8');toast('已下载指导材料，可将文件内容粘贴到新对话。');}}catch(e){toast(e.message);}
 }
 return {label,updateLabels,submit,copyDraft,detect:updateLabels};
}
