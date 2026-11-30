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
