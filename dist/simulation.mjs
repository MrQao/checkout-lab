export function initialSimulation(scenario='normal'){return {scenario,step:'cart',qty:3,coupon:'',discount:false,shipping:'standard',message:'',events:[],order:null,attempt:null,payment:'none',saved:false,orderSnapshot:null,attempts:[]};}
export function totals(s){const subtotal=2550*s.qty;const discount=s.discount?Math.round(subtotal*.1):0;const net=subtotal-discount;const shipping=s.shipping==='express'?1500:net>=7500?0:500;return {subtotal,discount,net,shipping,total:net+shipping};}
export function applyCoupon(s,code){const c=code.trim().toUpperCase();s.coupon=c;if(c==='LEARN10'&&s.scenario!=='promo'){s.discount=true;s.message='练习优惠已应用，金额已重新计算。';}else{s.discount=false;s.message=c==='LEARN10'?'练习情景：此优惠已失效，当前未应用折扣。':'此练习优惠码无效，金额未应用折扣。';}s.events.push('校验练习优惠码：'+(s.discount?'通过':'未通过'));}
export function submitSimulation(s){
 if(s.payment==='succeeded'||s.payment==='processing')return;
 if(s.scenario==='stock'&&s.qty>1){s.message='练习情景：提交时只剩 1 件。请返回购物车调整数量。未创建订单或付款。';s.events.push('提交前库存校验失败：可售数量 1');return;}
 if(!s.order){s.order='LAB-ORDER-001';s.orderSnapshot={qty:s.qty,...totals(s)};s.events.push('金额与库存校验通过；创建待支付练习订单 '+s.order);}
 s.attempt='LAB-PAY-'+String(s.events.filter(e=>e.startsWith('发起模拟支付')).length+1).padStart(3,'0');s.attempts.push({id:s.attempt,status:'processing',amount:s.orderSnapshot.total});s.events.push('发起模拟支付 '+s.attempt+'；预留 '+s.orderSnapshot.qty+' 件库存');s.step='result';s.message='';
 if(s.scenario==='timeout'){s.payment='processing';s.events.push('前端请求超时；原支付结果待确认，不再发起新扣款');}
 else if(s.scenario==='decline'){s.payment='failed';s.events.push('模拟支付明确拒绝；释放预留库存；订单保持待支付');}
 else {s.payment='succeeded';s.events.push('模拟服务端确认成功；订单标记已支付；预留库存转为已售');}
 s.attempts.at(-1).status=s.payment;
}
export function confirmSimulation(s){if(s.payment!=='processing')return;s.payment='succeeded';s.attempts.at(-1).status='succeeded';s.events.push('查询原支付 '+s.attempt+'：成功；更新同一订单，无新支付尝试');}

export function backendSnapshot(s){
 const stock=s.scenario==='stock'?1:10;
 const qty=s.orderSnapshot?.qty||0;
 const reserved=s.payment==='processing'?qty:0;
 const sold=s.payment==='succeeded'?qty:0;
 return {cartQty:s.qty,checkout:s.step==='cart'?'尚未进入':'已保存本次演示信息',order:s.order?{id:s.order,status:s.payment==='succeeded'?'已支付':'待支付',...s.orderSnapshot}:null,attempts:s.attempts.map(a=>({...a})),inventory:{stock,reserved,sold,available:stock-reserved-sold}};
}
