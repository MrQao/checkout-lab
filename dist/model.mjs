import {stages} from './course.mjs';
import {teachingContext} from './teaching.mjs';
export const STORE_KEY='checkout-study-lab-v1';
export function emptyState(){return {version:1,active:'observe',tab:'learn',updatedAt:null,evidence:[],work:Object.fromEntries(stages.map(s=>[s.id,{fields:{},checks:[],quiz:null}]))};}
export function validateState(raw){
 if(!raw || raw.version!==1 || !raw.work || typeof raw.work!=='object' || !Array.isArray(raw.evidence)) throw new Error('备份格式不受支持，请选择本工作台导出的 JSON 文件。');
 const result=emptyState();
 result.active=stages.some(s=>s.id===raw.active)?raw.active:'observe';
 result.tab=['learn','work','review','evidence','roadmap','cases'].includes(raw.tab)?raw.tab:'learn';
 result.updatedAt=typeof raw.updatedAt==='string'?raw.updatedAt:null;
 if(raw.evidence.length>1000) throw new Error('证据条目过多，未导入。');
 const ids=new Set();
 result.evidence=raw.evidence.map(e=>{
  if(!e || typeof e.id!=='string' || !e.id || ids.has(e.id) || !['fact','inference','decision'].includes(e.type) || typeof e.text!=='string' || !e.text.trim() || typeof e.source!=='string' || typeof e.date!=='string' || !stages.some(s=>s.id===e.stage)) throw new Error('证据格式不完整或编号重复，原记录已保留。');
  ids.add(e.id);
  return {id:e.id,type:e.type,text:e.text,source:e.source,date:e.date,stage:e.stage};
 });
 for(const s of stages){
  const w=raw.work[s.id]; if(!w || typeof w.fields!=='object' || !w.fields || Array.isArray(w.fields) || !Array.isArray(w.checks)) throw new Error('阶段记录不完整，原记录已保留。');
  for(const [key] of s.fields){if(w.fields[key]!==undefined && typeof w.fields[key]!=='string') throw new Error('作业内容格式错误，原记录已保留。');result.work[s.id].fields[key]=w.fields[key]||'';}
  result.work[s.id].checks=[...new Set(w.checks.filter(x=>Number.isInteger(x)&&x>=0&&x<s.criteria.length))];
  result.work[s.id].quiz=Number.isInteger(w.quiz)&&w.quiz>=0&&w.quiz<s.quiz.choices.length?w.quiz:null;
 }
 return result;
}
export function status(state,stage){const w=state.work[stage.id];const filled=stage.fields.filter(([k])=>(w.fields[k]||'').trim()).length;const ready=filled===stage.fields.length&&w.checks.length===stage.criteria.length;return {filled,ready,started:filled>0||w.checks.length>0||state.evidence.some(e=>e.stage===stage.id)};}
export function exportMarkdown(state,onlyId=null){
 let text='# 结账研究室 · 我的学习记录\n\n研究对象：Gymshark 美国站；范围以我的观察记录为准。\n\n';
 text+='说明：这是学习者的草稿与自评，不代表 Gymshark 的内部实现或导师认可。\n\n';
 for(const s of stages.filter(s=>!onlyId||s.id===onlyId)){
  const w=state.work[s.id];text+=`## ${s.nav}\n\n`;
  for(const [k,label] of s.fields) text+=`### ${label}\n\n${w.fields[k]||'（尚未填写）'}\n\n`;
  text+='### 自评检查\n\n'+s.criteria.map((c,i)=>`- [${w.checks.includes(i)?'x':' '}] ${c}`).join('\n')+'\n\n';
 }
 text+='## 证据笔记\n\n';
 for(const e of state.evidence.filter(e=>!onlyId||e.stage===onlyId)) text+=`### ${e.id} · ${{fact:'事实',inference:'推测',decision:'设计决定'}[e.type]}\n\n${e.text}\n\n来源/操作：${e.source||'未填写'}\n\n观察时间：${e.date||'未填写'}\n\n`;
 return text;
}
export function handoff(state,id){const context=teachingContext({query:Object.values(state.work[id].fields).join('\n'),stage:id,mode:'review'});return `${context.text}\n\n我正在学习跨境独立站“购物车到支付完成”，研究对象为 Gymshark 美国站。以下是阶段草稿。不要替我写出整份成品；若我表示不懂，先讲解再评审。\n\n${exportMarkdown(state,id)}`;}
export function paragraphAssignment(state,id,key,mode='teach'){
 const s=stages.find(s=>s.id===id),field=s?.fields.find(f=>f[0]===key);
 if(!field)throw new Error('找不到这段作业。');
 const answer=(state.work[id].fields[key]||'').trim();
 if(!answer)throw new Error('请先写下问题、困惑或草稿；直接写“我不懂这里”也可以。');
 const refs=new Set(answer.match(/\bE\d+\b/g)||[]);
 const evidence=state.evidence.filter(e=>refs.has(e.id));
 const context=teachingContext({query:answer,stage:id,field:key,mode});
 return `【结账研究室 · 教学提问 / 小作业】\n课题：跨境独立站购物车到支付完成（Gymshark 案例）\n阶段：${s.nav}\n本段题目：${field[1]}\n练习方向：${field[2]}\n\n${context.text}\n\n【我的问题或草稿】\n${answer}\n\n${evidence.length?'本段引用的观察记录：\n'+evidence.map(e=>`${e.id}（${{fact:'事实',inference:'推测',decision:'设计决定'}[e.type]}）：${e.text}\n来源：${e.source}\n日期：${e.date}`).join('\n\n'):'本段未附可匹配的观察记录。可以先讲通用知识与示例，不要求我先补证据。'}\n\n请先回应我当前的问题和困惑，按以上教学内容帮助我理解。不要替我完成整份产出。`;
}
