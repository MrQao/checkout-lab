import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyState,paragraphAssignment,handoff} from './dist/model.mjs';
import {buildDraftLink,PROJECT_PATH,createSubmitter} from './dist/submit.mjs';
test('paragraph submission isolates one answer and only its referenced evidence',()=>{
 const s=emptyState();s.work.observe.fields.path='我的观察 E001';s.work.observe.fields.scope='不应发送的另一段';
 s.evidence=[{id:'E001',type:'inference',text:'引用推测',source:'我的观察',date:'2026-11-20'},{id:'E002',type:'fact',text:'无关证据'}];
 const prompt=paragraphAssignment(s,'observe','path');
 assert.match(prompt,/我的观察 E001/);assert.match(prompt,/E001（推测）/);assert.match(prompt,/不要替我完成整份产出/);
 assert.ok(!prompt.includes('不应发送的另一段'));assert.ok(!prompt.includes('无关证据'));
});
test('stage guidance includes all stage fields, self-checks, quiz and relevant evidence',()=>{
 const s=emptyState();s.work.observe.fields.path='我的路径';s.work.observe.fields.unknown='疑问 E002';s.work.observe.checks=[0];s.work.observe.quiz=0;
 s.work.flow.fields.main='其他阶段草稿不应发送';s.evidence=[{id:'E001',type:'fact',stage:'observe',text:'本阶段观察',source:'页面',date:'2026-11-20'},{id:'E002',type:'inference',stage:'flow',text:'跨阶段引用',source:'记录',date:'2026-11-20'},{id:'E003',type:'fact',stage:'flow',text:'无关证据不应发送'}];
 const text=handoff(s,'observe');
 for(const part of ['草稿填写：2/4','自评勾选：1/4','我的路径','疑问 E002','尚未填写','[x]','[ ]','本阶段观察','跨阶段引用','需要讲解','教学约定'])assert.ok(text.includes(part),part);
 assert.ok(!text.includes('其他阶段草稿不应发送'));assert.ok(!text.includes('无关证据不应发送'));
 const empty=handoff(emptyState(),'observe');assert.match(empty,/草稿填写：0\/4/);assert.match(empty,/尚未作答/);
});
test('new-chat deep link round-trips full multiline Unicode prompt in the fixed project',()=>{
 const prompt='完整阶段进度\n金额 $50 & 引用 E001\n? # % + <草稿>';
 const url=new URL(buildDraftLink(prompt));assert.equal(url.protocol,'codex:');assert.equal(url.hostname,'threads');assert.equal(url.pathname,'/new');
 assert.equal(url.searchParams.get('path'),PROJECT_PATH);assert.equal(url.searchParams.get('prompt'),prompt);assert.equal(url.searchParams.size,2);
 assert.throws(()=>buildDraftLink(' '));
});
test('click opens a draft and never calls an automatic send API',()=>{
 const originalDocument=globalThis.document,originalFetch=globalThis.fetch;
 let opened='',calls=0,message={textContent:''};
 globalThis.document={createElement:()=>({href:'',click(){opened=this.href;},remove(){}}),body:{append(){}},querySelector:()=>message};
 globalThis.fetch=()=>{calls++;throw new Error('must not send');};
 try{const submitter=createSubmitter({buildAssignment:()=>handoff(emptyState(),'observe'),toast(){},download(){}});submitter.submit({},'__stage');assert.ok(opened.startsWith('codex://threads/new?'));assert.match(message.textContent,/尚未发送/);assert.equal(calls,0);}finally{globalThis.document=originalDocument;globalThis.fetch=originalFetch;}
});
test('empty paragraph is blocked and missing evidence is not invented',()=>{
 const s=emptyState();assert.throws(()=>paragraphAssignment(s,'observe','path'),/请先写/);
 s.work.observe.fields.path='E999 是未验证的想法';assert.match(paragraphAssignment(s,'observe','path'),/未附可匹配/);
});
