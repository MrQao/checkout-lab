import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,sources} from './dist/lessons.mjs';
import {retrieveLessons,teachingMode,teachingContext} from './dist/teaching.mjs';
import {emptyState,paragraphAssignment,handoff} from './dist/model.mjs';

const cases=[
 ['未付款时订单可能已经创建吗','T02'],
 ['我没有商家端，怎么确认后台是否建立订单','T03'],
 ['加入购物车后什么时候占用库存','T04'],
 ['三方泳道业务流程图怎么画','T05'],
 ['优惠之后是否免邮，运费门槛怎么计算','T06'],
 ['改地址导致不可配送怎么办','T07'],
 ['原型页面字段错误提示和返回按钮','T08'],
 ['支付请求超时，能不能重新付款','T09'],
 ['webhook 重复通知，幂等是什么意思','T10'],
 ['PRD 的验收标准怎么写','T11'],
 ['漏斗转化率的分子分母和窗口','T12'],
 ['GA4 埋点 purchase 事件字段怎么关联','T13'],
 ['为什么观察这些显而易见的东西，对我有什么帮助','T14'],
 ['观察记录如何用于产品工作','T14'],
 ['没有后台有什么意义，是不是该搭一个后台镜像','T15'],
 ['用前后台联动理解订单记录用途和库存账本','T15']
];
test('regression questions retrieve the relevant lesson in top three, without stage filtering',()=>{
 for(const [query,id] of cases)assert.ok(retrieveLessons({query}).some(x=>x.lesson.id===id),`${id}: ${query}`);
});
test('new topic can override current stage; unrelated questions abstain',()=>{
 const hits=retrieveLessons({query:'支付请求超时',stage:'observe',field:'unknown'});
 assert.equal(hits[0].lesson.id,'T09');
 assert.deepEqual(retrieveLessons({query:'量子纠缠纠错算法'}),[]);
 assert.match(teachingContext({query:'量子纠缠纠错算法'}).text,/资料库未命中/);
});
test('curriculum field provides useful introduction for a vague beginner question',()=>{
 assert.ok(retrieveLessons({query:'我不知道',stage:'rules',field:'price'}).some(x=>x.lesson.id==='T06'));
});
test('confusion switches review to teaching while explicit modes still work',()=>{
 assert.equal(teachingMode('我没有商家端，怎么确认','review'),'teach');
 assert.equal(teachingMode('我不懂这里','review'),'teach');
 assert.equal(teachingMode('我的草稿是这样','review'),'review');
 assert.equal(teachingMode('我的草稿是这样','practice'),'practice');
 assert.equal(teachingMode('我的草稿是这样'),'teach');
});
test('attached retrieval has teaching, examples, source boundaries, and no mandatory interrogation',()=>{
 const s=emptyState();s.work.observe.fields.unknown='我没有商家端，没付款会有订单吗？';
 const text=paragraphAssignment(s,'observe','unknown','review');
 assert.match(text,/当前方式：先讲清楚/);assert.match(text,/\[T02\]/);assert.match(text,/\[T03\]/);
 assert.match(text,/shopify\.com/);assert.match(text,/没有商家端/);assert.match(text,/教学示范/);
 assert.ok(!text.includes('只能判断你知道该问什么'));
 assert.ok(!text.includes('先简要判断我理解得怎样'));
 assert.match(handoff(s,'observe'),/教学约定/);
});
test('every lesson has a teachable explanation, demonstration, boundary and valid source metadata',()=>{
 assert.equal(new Set(lessons.map(x=>x.id)).size,lessons.length);
 for(const lesson of lessons){for(const k of ['explanation','why','example','exercise','boundary'])assert.ok(lesson[k]?.length>10,`${lesson.id}.${k}`);for(const id of lesson.sources){assert.ok(sources[id]);assert.ok(sources[id].url.startsWith('https://'));assert.ok(sources[id].checked);}}
});

test('observation value and backend simulation guidance are attached to teaching handoffs',()=>{
 const value=teachingContext({query:'为什么观察这些显而易见的东西，对我有什么帮助',stage:'observe'}).text;
 assert.match(value,/\[T14\]/);assert.match(value,/局部验收示例/);assert.match(value,/不意味着必须改版/);
 const sim=teachingContext({query:'没有后台有什么意义，是不是该搭一个后台镜像',stage:'observe'}).text;
 assert.match(sim,/\[T15\]/);assert.match(sim,/前台与后台模拟/);assert.match(sim,/未知结果先提供原支付查询入口/);assert.match(sim,/不能作为品牌事实/);
 const s=emptyState();s.work.observe.fields.unknown='观察记录如何用于产品工作';
 assert.match(paragraphAssignment(s,'observe','unknown'),/\[T14\]/);
 assert.match(handoff(s,'observe'),/\[T14\]/);
});
