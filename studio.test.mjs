import test from 'node:test';
import assert from 'node:assert/strict';
import {studioHome,studioLesson,lessonAssignment} from './dist/studio.mjs';
import {emptyState,validateState} from './dist/model.mjs';
import {stages} from './dist/course.mjs';
test('question search opens matching lesson and safely renders untrusted query and drafts',()=>{
 const state=emptyState();
 assert.match(studioHome(state,'没付款也会有订单吗'),/data-course-lesson="T02"/);
 assert.doesNotMatch(studioHome(state,'<script>alert(1)</script>'),/<script>/);
 state.work.observe.fields.unknown='</textarea><img src=x onerror=alert(1)>';
 const html=studioLesson(stages[0],state,'T02');
 assert.match(html,/&lt;\/textarea&gt;/);
 assert.doesNotMatch(html,/<img/);
 assert.equal(validateState(state).work.observe.fields.unknown,state.work.observe.fields.unknown);
});
test('a short exercise handoff carries the actual question alongside the saved answer',()=>{
 const state=emptyState();state.work.observe.fields.unknown='告诉买家正在确认，请稍等';
 const prompt=lessonAssignment(state,'T02','unknown');
 assert.match(prompt,/T02 · 购物车/);
 assert.match(prompt,/如果已有订单号但付款仍在处理中/);
 assert.match(prompt,/告诉买家正在确认，请稍等/);
 assert.match(prompt,/适用边界/);
 assert.throws(()=>lessonAssignment(emptyState(),'T02','unknown'),/请先写下/);
});
