import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyState,paragraphAssignment} from './dist/model.mjs';
test('paragraph submission isolates one answer and only its referenced evidence',()=>{
 const s=emptyState();s.work.observe.fields.path='我的观察 E001';s.work.observe.fields.scope='不应发送的另一段';
 s.evidence=[{id:'E001',type:'inference',text:'引用推测',source:'我的观察',date:'2026-11-20'},{id:'E002',type:'fact',text:'无关证据'}];
 const prompt=paragraphAssignment(s,'observe','path');
 assert.match(prompt,/我的观察 E001/);assert.match(prompt,/E001（推测）/);assert.match(prompt,/不要替我完成整份产出/);
 assert.ok(!prompt.includes('不应发送的另一段'));assert.ok(!prompt.includes('无关证据'));
});
test('empty paragraph is blocked and missing evidence is not invented',()=>{
 const s=emptyState();assert.throws(()=>paragraphAssignment(s,'observe','path'),/请先写/);
 s.work.observe.fields.path='E999 是未验证的想法';assert.match(paragraphAssignment(s,'observe','path'),/未附可匹配/);
});
