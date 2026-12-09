import test from 'node:test';
import assert from 'node:assert/strict';
import {academyLessons} from './dist/academy-data.mjs';
import {curriculumChapters} from './dist/curriculum.mjs';
import {lessons} from './dist/lessons.mjs';
test('retired curriculum is absent from content and retrieval',()=>{
 assert.deepEqual(academyLessons,[]);assert.deepEqual(curriculumChapters,[]);
 assert.ok(!lessons.some(l=>/^[PE]/.test(l.id)));
});
