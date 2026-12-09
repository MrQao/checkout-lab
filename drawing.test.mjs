import test from 'node:test';
import assert from 'node:assert/strict';
import {drawingWorkshop,LOCAL_DRAWING_URL,drawingChapters,drawingAnswers} from './dist/drawing.mjs';

test('workshop uses local full diagram editor and retains all lessons',()=>{
 const html=drawingWorkshop(),url=new URL(LOCAL_DRAWING_URL);
 assert.equal(url.origin,'http://127.0.0.1:4173');
 assert.equal(url.pathname,'/drawio/');
 assert.equal(url.searchParams.get('offline'),'1');
 assert.ok(url.searchParams.get('libs').split(';').includes('flowchart'));
 assert.ok(!html.includes('app.diagrams.net'));
 assert.match(html,/启动结账研究室/);
 assert.match(html,/平台不会自动保存或读取图形内容/);
 assert.equal(drawingChapters.length,7);
 for(const [id,title] of drawingChapters){assert.ok(html.includes(title));assert.ok(html.includes(drawingAnswers[id].why));}
});
