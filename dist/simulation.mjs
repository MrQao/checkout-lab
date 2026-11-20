export function initialSimulation(scenario='normal'){return {scenario,step:'cart',qty:3,coupon:'',discount:false,shipping:'standard',message:'',events:[],order:null,attempt:null,payment:'none',saved:false};}
export function totals(s){const subtotal=2550*s.qty;const discount=s.discount?Math.round(subtotal*.1):0;const net=subtotal-discount;const shipping=s.shipping==='express'?1500:net>=7500?0:500;return {subtotal,discount,net,shipping,total:net+shipping};}
export function applyCoupon(s,code){const c=code.trim().toUpperCase();s.coupon=c;if(c==='LEARN10'&&s.scenario!=='promo'){s.discount=true;s.message='练习优惠已应用，金额已重新计算。';}else{s.discount=false;s.message=c==='LEARN10'?'练习情景：此优惠已失效，当前未应用折扣。':'此练习优惠码无效，金额未应用折扣。';}s.events.push('校验练习优惠码：'+(s.discount?'通过':'未通过'));}
export function submitSimulation(s){
 if(s.payment==='succeeded'||s.payment==='processing')return;
 if(s.scenario==='stock'&&s.qty>1){s.message='练习情景：提交时只剩 1 件。请返回购物车调整数量。未创建订单或付款。';s.events.push('提交前库存校验失败：可售数量 1');return;}
 if(!s.order){s.order='LAB-ORDER-001';s.events.push('金额与库存校验通过；创建待支付练习订单 '+s.order);}
 s.attempt='LAB-PAY-'+String(s.events.filter(e=>e.startsWith('发起模拟支付')).length+1).padStart(3,'0');s.events.push('发起模拟支付 '+s.attempt);s.step='result';s.message='';
 if(s.scenario==='timeout'){s.payment='processing';s.events.push('前端请求超时；原支付结果待确认，不再发起新扣款');}
 else if(s.scenario==='decline'){s.payment='failed';s.events.push('模拟支付明确拒绝；订单保持待支付');}
 else {s.payment='succeeded';s.events.push('模拟服务端确认成功；订单标记已支付');}
}
export function confirmSimulation(s){if(s.payment!=='processing')return;s.payment='succeeded';s.events.push('查询原支付 '+s.attempt+'：成功；更新同一订单，无新支付尝试');}
