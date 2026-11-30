import {stages} from './course.mjs';
import {teachingContext} from './teaching.mjs';
export const STORE_KEY='checkout-study-lab-v1';
export function emptyState(){return {version:1,active:'observe',tab:'learn',updatedAt:null,evidence:[],work:Object.fromEntries(stages.map(s=>[s.id,{fields:{},checks:[],quiz:null}]))};}
export function validateState(raw){
 if(!raw || raw.version!==1 || !raw.work || typeof raw.work!=='object' || !Array.isArray(raw.evidence)) throw new Error('备份格式不受支持，请选择本工作台导出的 JSON 文件。');
 const result=emptyState();
 result.active=stages.some(s=>s.id===raw.active)?raw.active:'observe';
 result.tab=['learn','work','review','evidence','roadmap','cases','academy'].includes(raw.tab)?raw.tab:'learn';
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
export function handoff(state,id){
 const s=stages.find(s=>s.id===id);if(!s)throw new Error('找不到这个学习阶段。');
 const w=state.work[id],st=status(state,s),draft=Object.values(w.fields).join('\n');
 const context=teachingContext({query:draft,stage:id,mode:'practice'});
 const quiz=w.quiz===null?'尚未作答':`已选：${s.quiz.choices[w.quiz]}\n本次理解检查：${w.quiz===s.quiz.answer?'选项正确':'需要讲解'}\n参考讲解：${s.quiz.why}`;
 const referenced=new Set(draft.match(/\bE\d+\b/g)||[]);
 const crossEvidence=state.evidence.filter(e=>e.stage!==id&&referenced.has(e.id));
 return `【结账研究室 · 整阶段进度指导】\n当前阶段：${s.nav}\n学习目标：${s.ability}\n计划产出：${s.output}\n草稿填写：${st.filled}/${s.fields.length} 项\n自评勾选：${w.checks.length}/${s.criteria.length} 项（自评不代表老师认证）\n记录更新时间：${state.updatedAt||'尚未记录'}\n\n${context.text}\n\n【理解检查】\n题目：${s.quiz.q}\n${quiz}\n\n【本阶段全部草稿、自评与证据】\n${exportMarkdown(state,id)}${crossEvidence.length?'\n## 本阶段引用的其他阶段证据\n\n'+crossEvidence.map(e=>`${e.id} · ${{fact:'事实',inference:'推测',decision:'设计决定'}[e.type]}\n${e.text}\n来源：${e.source||'未填写'}\n日期：${e.date||'未填写'}`).join('\n\n'):''}\n\n请根据整阶段进度帮我继续学习：先概括我目前走到哪里，结合草稿和理解检查讲清最需要补的一点，再建议一个现在可做的下一步。尚未填写只是进度，不是错误；没有草稿时先入门讲解。不要替我写出整份成品，也不要逐栏审问或强制补齐所有项目。`;
}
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
