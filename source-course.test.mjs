import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceCourseLessons,tutorialSources,paidCourse,renderSourceCourse} from './dist/source-course.mjs';
import {createAcademy} from './dist/academy.mjs';
import {buildChatMessages,validateChatPayload} from './dist/chat-core.mjs';
import {retrieveLessons,teachingContext} from './dist/teaching.mjs';

test('source-led lessons expose originals and paid-course access boundaries',()=>{
 assert.equal(sourceCourseLessons.length,14);
 for(const l of sourceCourseLessons){
  for(const id of l.sourceIds)assert.ok(tutorialSources.some(s=>s.id===id));
  const html=renderSourceCourse(l.id);
  assert.ok(html.includes(l.synopsis));assert.ok(html.indexOf(l.scenario)<html.indexOf(l.mechanism));
  for(const s of l.chapterReferences)assert.ok(html.includes(s.url));
  assert.match(html,/本站补充/);assert.match(html,/不是原作者课程的转录/);
 }
 assert.match(paidCourse.status,/未访问付费/);
 assert.match(renderSourceCourse(),/两个样本不代表整体就业行情/);
 assert.ok(retrieveLessons({query:'商品规格库存',stage:'source-course'}).every(x=>x.lesson.id.startsWith('R')));
});

test('default entry, saved source notes and current source citations reach the teacher',()=>{
 const prev={document:globalThis.document,localStorage:globalThis.localStorage,CustomEvent:globalThis.CustomEvent};
 const main={innerHTML:''},store=new Map([['commerce-source-notes-v1',JSON.stringify({R02:'为什么货在仓库却不能卖？'})]]);
 globalThis.document={addEventListener(){},dispatchEvent(){},querySelector:s=>s==='#main'?main:{scrollIntoView(){}}};
 globalThis.localStorage={getItem:k=>store.get(k)||null};globalThis.CustomEvent=class{};
 try{
  const academy=createAcademy({ask(){},toast(){},stages:[]});academy.render();
  assert.match(main.innerHTML,/真实教程学习路径/);
  assert.equal(academy.openLesson('R02'),true);assert.match(main.innerHTML,/为什么货在仓库却不能卖/);
  const ctx=academy.context();assert.equal(ctx.academy.track,'sources');
  const messages=buildChatMessages([{role:'user',content:'这几种库存怎样区分？'}],ctx);
  assert.match(messages[0].content,/4766085/);assert.match(messages[0].content,/inventory-states/);
  assert.match(messages[0].content,/未覆盖的问题说明缺口/);
  validateChatPayload({model:'deepseek-flash',messages});
 }finally{for(const [k,v] of Object.entries(prev)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}
});

 test('RAG includes every current lesson guide, example, reading and source boundary',()=>{
 for(const l of sourceCourseLessons){
  const result=retrieveLessons({query:l.title,stage:'source-course'});
  assert.equal(result[0]?.lesson.id,l.id);
  const context=teachingContext({query:l.title,stage:'source-course'}).text;
  for(const value of [l.synopsis,l.explanation,l.example,l.reading,l.deliverable,l.boundary])assert.ok(context.includes(value),`${l.id}: missing ${value}`);
  for(const ref of l.chapterReferences){assert.ok(context.includes(ref.url));assert.ok(context.includes(ref.scope));for(const section of ref.sections)assert.ok(context.includes(section));}
 }
 const reading=sourceCourseLessons.find(l=>l.reading.includes('Cookie'));
 if(reading)assert.ok(retrieveLessons({query:'Cookie Redis',stage:'source-course'}).some(x=>x.lesson.id===reading.id));
});
