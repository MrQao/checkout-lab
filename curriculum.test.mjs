import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculumChapters,curriculumReferences} from './dist/curriculum.mjs';
import {academyLessons} from './dist/academy-data.mjs';
import {buildChatMessages,validateChatPayload} from './dist/chat-core.mjs';
test('curriculum chapters form two ordered tracks and cover every preserved lesson once',()=>{
 assert.equal(curriculumChapters.length,12);const ids=curriculumChapters.flatMap(c=>c.lessons);assert.equal(new Set(ids).size,24);assert.deepEqual(new Set(ids),new Set(academyLessons.map(l=>l.id)));
 for(const c of curriculumChapters){assert.ok(c.theory&&c.case&&c.method);assert.ok(c.prerequisite&&c.output&&c.rubric);for(const ref of c.references)assert.ok(curriculumReferences.some(r=>r.id===ref));for(const id of c.lessons)assert.equal(academyLessons.find(l=>l.id===id).chapterId,c.id);}
});
test('professional lesson and chapter fit the AI context with references and methods',()=>{
 const l=academyLessons.find(l=>l.id==='P01'),chapter=curriculumChapters.find(c=>c.id===l.chapterId);
 const messages=buildChatMessages([{role:'user',content:'研究问题如何决定访谈对象和证据类型？'}],{lesson:l.id,academy:{track:'pm',lesson:l,chapter}});
 assert.match(messages[0].content,/GOV.UK/);assert.match(messages[0].content,/招募/);validateChatPayload({model:'deepseek-flash',messages});
});

test('each chapter has two distinct diagrams with valid relationships and expanded lesson reasoning',async()=>{
 const {chapterDiagrams}=await import('./dist/diagram-data.mjs');const {chapterFigures}=await import('./dist/diagram-gallery.mjs');
 assert.equal(chapterDiagrams.length,24);assert.equal(new Set(chapterDiagrams.map(d=>d.title)).size,24);
 for(const c of curriculumChapters){const ds=chapterDiagrams.filter(d=>d.chapter===c.id);assert.equal(ds.length,2);for(const d of ds)for(const [a,b,label] of d.edges){assert.ok(d.nodes[a]&&d.nodes[b]&&label);}assert.match(chapterFigures(c),/<svg/);}
 for(const l of academyLessons){assert.equal(l.deepDive.length,3);const chapter=curriculumChapters.find(c=>c.id===l.chapterId);const messages=buildChatMessages([{role:'user',content:'请逐步解释本课案例的取舍'}],{lesson:l.id,academy:{lesson:l,chapter,diagrams:chapterDiagrams.filter(d=>d.chapter===chapter.id)}});validateChatPayload({model:'deepseek-flash',messages});}
});

test('all course examples cite a case and separate original facts from classroom interpretation',()=>{
 const allowed=new Set(['snyder','badge','vote','jpd','allbirds','keltec','search','segment','flurr','bing']);
 for(const l of academyLessons){assert.ok(allowed.has(l.caseStudy.id));assert.match(l.caseStudy.url,/^https:\/\//);assert.ok(l.caseStudy.publisher&&l.caseStudy.boundary&&l.caseStudy.checked);assert.equal(l.example,l.caseStudy.facts);assert.ok(l.deepDive[1].body.includes(l.caseStudy.facts));assert.ok(l.deepDive[2].body===l.caseStudy.adaptation);}
 for(const c of curriculumChapters)assert.ok(c.caseStudy.url);
});
