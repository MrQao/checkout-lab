export const PAYMENT_METHODS=[{id:'card',name:'Credit / debit card',provider:'演示卡支付网关'},{id:'shop',name:'Shop Pay',provider:'演示快捷结账'},{id:'paypal',name:'PayPal',provider:'演示钱包网关'},{id:'apple',name:'Apple Pay',provider:'演示设备钱包'},{id:'klarna',name:'Klarna',provider:'演示分期网关'}];
export const SIMULATION_RULES=[
 ['R01','金额','商品单价 2550 美分，优惠码 LEARN10 九折；折后满 7500 美分免标准运费，否则 500 美分；加急 1500 美分；税费为 0 的教学简化。'],
 ['R02','订单','提交支付时创建订单并冻结商品、规格、金额、配送快照；明确失败重试保留订单，新增支付尝试。'],
 ['R03','库存','购物车不占库存；提交支付时校验并预留；成功转为已售；明确失败或取消释放。结果未知期间继续预留。'],
 ['R04','支付','浏览器超时不等于失败；处理中不能再次付款。查询与通知均更新原支付尝试。同一通知 ID 只处理一次，旧失败尝试的迟到通知不能覆盖已成功的新尝试。'],
 ['R05','履约','已支付且未退款才允许发货；发货后生成演示包裹单号。支付状态和履约状态分别管理。'],
 ['R06','退款','本练习仅支持整单退款；重复点击不会重复退款。退款记录独立于原支付记录；是否回补库存由回补选择决定，发货订单退货确认后才能回补。'],
 ['R07','支付方式','卡、Shop Pay、PayPal、Apple Pay、Klarna 均走本地模拟适配器；固定演示卡不可编辑，钱包和分期不登录、不绑定、不扣款。']
];
export function initialSimulation(scenario='normal'){return {version:2,scenario,step:'cart',qty:3,size:'M',color:'Black',method:'card',coupon:'',discount:false,shipping:'standard',message:'',events:[],order:null,attempt:null,payment:'none',saved:false,orderSnapshot:null,attempts:[],webhooks:[],refunds:[],fulfillment:'unfulfilled',cancelled:false,restocked:false,tracking:null};}
export function totals(s){const subtotal=2550*s.qty;const discount=s.discount?Math.round(subtotal*.1):0;const net=subtotal-discount;const shipping=s.qty===0?0:s.shipping==='express'?1500:net>=7500?0:500;return {subtotal,discount,net,shipping,total:net+shipping};}
export function applyCoupon(s,code){if(s.order){s.message='订单金额已冻结，当前订单不能再改优惠。';return;}const c=code.trim().toUpperCase().slice(0,40);s.coupon=c;if(c==='LEARN10'&&s.scenario!=='promo'){s.discount=true;s.message='练习优惠已应用，金额已重新计算。';}else{s.discount=false;s.message=c==='LEARN10'?'练习情景：此优惠已失效，当前未应用折扣。':'此练习优惠码无效，金额未应用折扣。';}s.events.push('校验练习优惠码：'+(s.discount?'通过':'未通过'));}
export function submitSimulation(s){
 if(s.payment==='succeeded'||s.payment==='processing'||s.cancelled||s.refunds.length)return;
 if(!Number.isInteger(s.qty)||s.qty<1||s.qty>4){s.message='购物袋为空，请先选择商品。';return;}
 if(s.scenario==='stock'&&s.qty>1){s.message='练习情景：提交时只剩 1 件。请返回购物袋调整数量。未创建订单或付款。';s.events.push('提交前库存校验失败：可售数量 1');return;}
 if(!s.order){s.order='LAB-ORDER-001';s.orderSnapshot={qty:s.qty,size:s.size,color:s.color,shippingMethod:s.shipping,...totals(s)};s.events.push('金额与库存校验通过；创建待支付练习订单 '+s.order);}
 s.attempt='LAB-PAY-'+String(s.attempts.length+1).padStart(3,'0');s.attempts.push({id:s.attempt,status:'processing',amount:s.orderSnapshot.total,method:s.method,provider:PAYMENT_METHODS.find(m=>m.id===s.method)?.provider||'演示网关'});s.events.push('发起模拟支付 '+s.attempt+'；预留 '+s.orderSnapshot.qty+' 件库存');s.step='result';s.message='';
 if(s.scenario==='timeout'){s.payment='processing';s.events.push('前端请求超时；原支付结果待确认，不再发起新扣款');}
 else if(s.scenario==='decline'){s.payment='failed';s.events.push('模拟支付明确拒绝；释放预留库存；订单保持待支付');}
 else {s.payment='succeeded';s.events.push('模拟服务端确认成功；订单标记已支付；预留库存转为已售');}
 s.attempts.at(-1).status=s.payment;
}
export function confirmSimulation(s){if(s.payment!=='processing')return;s.payment='succeeded';s.attempts.at(-1).status='succeeded';s.events.push('查询原支付 '+s.attempt+'：成功；更新同一订单，无新支付尝试');}
export function deliverWebhook(s,eventId='LAB-EVT-001',attemptId=s.attempt){
 if(!s.order||!attemptId)return;
 if(s.webhooks.some(e=>e.id===eventId)){s.events.push('通知 '+eventId+' 重复投递，幂等命中，未重复扣库存或更新订单');return;}
 const attempt=s.attempts.find(a=>a.id===attemptId);
 const accepted=!!attempt&&attempt.id===s.attempt&&s.payment==='processing'&&!s.cancelled;
 s.webhooks.push({id:eventId,type:'payment.succeeded',attempt:attemptId,result:accepted?'applied':'ignored'});
 if(accepted){s.payment='succeeded';attempt.status='succeeded';s.events.push('服务端通知 '+eventId+' 确认 '+attemptId+' 成功，更新订单与库存');}
 else s.events.push('通知 '+eventId+' 已记录；非当前处理中尝试，未改变业务状态');
}
export function fulfillSimulation(s){if(s.payment!=='succeeded'||s.refunds.length||s.cancelled||s.fulfillment!=='unfulfilled'){s.message='只有已支付、未退款且尚未发货的订单可以发货。';return;}s.fulfillment='fulfilled';s.tracking='LAB-TRACK-10001';s.events.push('仓库创建演示包裹 '+s.tracking+'；履约状态变为已发货，支付状态保持成功');s.message='演示发货完成。';}
export function refundSimulation(s,restock=false){if(s.payment!=='succeeded'||s.refunds.length||s.cancelled){s.message='仅可对已支付且未退款的订单进行一次整单退款。';return;}if(restock&&s.fulfillment==='fulfilled'){s.message='已发货商品尚未确认退货，本练习暂不能回补库存。可先仅退款。';return;}s.refunds.push({id:'LAB-REFUND-001',attempt:s.attempt,amount:s.orderSnapshot.total,status:'succeeded',restock});s.restocked=restock;s.events.push('创建整单模拟退款 LAB-REFUND-001，金额 '+s.orderSnapshot.total+' 美分；'+(restock?'已回补库存':'库存不回补')+'；保留原支付成功记录');s.message='模拟退款完成，原支付记录仍保留。';}
export function cancelSimulation(s){if(!s.order||s.payment==='processing'||s.payment==='succeeded'||s.cancelled){s.message='付款处理中需先确认结果；已支付订单请走退款。';return;}s.cancelled=true;s.events.push('取消待支付订单，释放库存，不再允许重试支付');s.message='订单已取消。';}
export function backendSnapshot(s){
 const stock=s.scenario==='stock'?1:10,qty=s.orderSnapshot?.qty||0;
 const reserved=s.payment==='processing'&&!s.cancelled?qty:0;
 const sold=s.payment==='succeeded'&&!s.restocked?qty:0;
 return {cartQty:s.qty,checkout:['cart','product','home','collection'].includes(s.step)?'尚未进入':'已保存本次演示信息',order:s.order?{id:s.order,status:s.cancelled?'已取消':s.refunds.length?'已退款':s.payment==='succeeded'?'已支付':'待支付',...s.orderSnapshot}:null,attempts:s.attempts.map(a=>({...a})),inventory:{stock,reserved,sold,available:stock-reserved-sold},fulfillment:{status:s.fulfillment,tracking:s.tracking},refunds:s.refunds.map(r=>({...r})),webhooks:s.webhooks.map(e=>({...e}))};
}
export function simulationContext(s){return {boundary:'以下全部为本平台自设计、可观察的教学后台，不是 Gymshark 真实系统。金额单位为美分。可按具体记录直接解释，不必以看不到商家端回避。',implementation:{storage:'Browser localStorage. No payment provider requests are made.',inventory:'Derived from order quantity, payment state, cancellation and refund restock state; not a warehouse database.',relations:'One order has multiple payment attempts. Webhooks reference attempts and deduplicate by event ID. Refunds reference the successful attempt. Fulfillment is independent of payment.',money:'Integer cents; order snapshot freezes amount for retries.'},screen:s.step,scenario:s.scenario,product:{name:'Arrival T-Shirt 教学款',size:s.size,color:s.color,unitPrice:2550},method:s.method,cart:totals(s),...backendSnapshot(s),events:s.events.slice(-18),rules:SIMULATION_RULES};}
export function restoreSimulation(raw){
 if(!raw||raw.version!==2||!['normal','stock','promo','timeout','decline'].includes(raw.scenario)||!['home','collection','product','cart','address','payment','result'].includes(raw.step)||!Number.isInteger(raw.qty)||raw.qty<0||raw.qty>4||!['XS','S','M','L','XL','XXL'].includes(raw.size)||!['Black','White','Navy'].includes(raw.color)||!PAYMENT_METHODS.some(m=>m.id===raw.method)||!['standard','express'].includes(raw.shipping)||!['none','processing','failed','succeeded'].includes(raw.payment)||!Array.isArray(raw.events)||raw.events.length>500||raw.events.some(e=>typeof e!=='string'||e.length>1000))throw new Error('模拟存档格式不正确。');
 const s=initialSimulation(raw.scenario);for(const k of ['step','qty','size','color','method','shipping','payment'])s[k]=raw[k];
 s.coupon=typeof raw.coupon==='string'?raw.coupon.slice(0,40):'';s.discount=raw.discount===true;s.events=[...raw.events];
 if(raw.order!==null){
  const o=raw.orderSnapshot;
  if(raw.order!=='LAB-ORDER-001'||!o||!Number.isInteger(o.qty)||o.qty<1||o.qty>4||!['Black','White','Navy'].includes(o.color)||!['XS','S','M','L','XL','XXL'].includes(o.size)||!['standard','express'].includes(o.shippingMethod))throw new Error('订单快照无效。');
  for(const k of ['subtotal','discount','net','shipping','total'])if(!Number.isInteger(o[k])||o[k]<0||o[k]>50000)throw new Error('订单金额无效。');
  if(o.subtotal!==2550*o.qty||o.net!==o.subtotal-o.discount||o.total!==o.net+o.shipping)throw new Error('订单金额不一致。');
  s.order=raw.order;s.orderSnapshot={qty:o.qty,size:o.size,color:o.color,shippingMethod:o.shippingMethod,shipping:o.shipping,subtotal:o.subtotal,discount:o.discount,net:o.net,total:o.total};
 }
 if(!Array.isArray(raw.attempts)||raw.attempts.length>100||!Array.isArray(raw.webhooks)||raw.webhooks.length>100||!Array.isArray(raw.refunds)||raw.refunds.length>1)throw new Error('支付记录无效。');
 s.attempts=raw.attempts.map((a,i)=>{if(a.id!=='LAB-PAY-'+String(i+1).padStart(3,'0')||!['processing','failed','succeeded'].includes(a.status)||a.amount!==s.orderSnapshot?.total||!PAYMENT_METHODS.some(m=>m.id===a.method))throw new Error('支付尝试无效。');return {id:a.id,status:a.status,amount:a.amount,method:a.method,provider:PAYMENT_METHODS.find(m=>m.id===a.method).provider};});
 s.attempt=s.attempts.at(-1)?.id||null;if(s.attempts.length&&!s.order||s.payment!=='none'&&s.attempts.at(-1)?.status!==s.payment)throw new Error('支付状态不一致。');
 s.webhooks=raw.webhooks.map(e=>{if(typeof e.id!=='string'||e.id.length>80||!s.attempts.some(a=>a.id===e.attempt)||!['applied','ignored'].includes(e.result))throw new Error('通知记录无效。');return {id:e.id,type:'payment.succeeded',attempt:e.attempt,result:e.result};});
 s.refunds=raw.refunds.map(r=>{if(s.payment!=='succeeded'||r.id!=='LAB-REFUND-001'||r.amount!==s.orderSnapshot.total||r.attempt!==s.attempt)throw new Error('退款记录无效。');return {id:r.id,attempt:r.attempt,amount:r.amount,status:'succeeded',restock:r.restock===true};});
 s.fulfillment=raw.fulfillment==='fulfilled'?'fulfilled':'unfulfilled';s.tracking=s.fulfillment==='fulfilled'?'LAB-TRACK-10001':null;s.cancelled=raw.cancelled===true;s.restocked=s.refunds.some(r=>r.restock);return s;
}
