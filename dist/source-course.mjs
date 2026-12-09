// The reading itself lives at the publisher. Guides and examples below are ours.
export const sourceCourseVersion='2026-12-07';
const article=(id,title,path,date,sections,boundary)=>({id,title,url:'https://www.woshipm.com/'+path,author:'书丰',publisher:'人人都是产品经理',date,checked:sourceCourseVersion,access:'公开图文教程 · 已核对正文',sections,boundary});
export const tutorialSources=[
 article('goods','产品经理必学：电商后台设计—商品模块','pmd/4732854.html','2021-06-21',['一、商品基本信息','二、全方位解构商品','三、商品拓展'],'类目层数与属性结构是作者的设计建议，按商品类型调整。'),
 article('stock','5000字干货：产品经理必学之电商后台设计—库存模块','pmd/4766085.html','2021-06-27',['一、库存基本概念','二、库存分层流转'],'作者使用的销售、实物、锁定库存口径与 Shopify 不完全一致，不能混用等式。'),
 article('promo','产品经理必学：电商后台设计—促销模块（上）','pmd/4821709.html','2021-07-08',['一、促销基本概念','促销后台','满X促销'],'活动策略不是收益保证；叠加次序、门槛口径应另写清楚。'),
 article('promo2','5000字干货！带你了解电商后台促销模块设计（下）','operate/4888037.html','2021-07-20',['一、单品/套装促销','促销策略'],'仅用作促销结构的历史设计参考。原文预售不可退款等说法不能作为当前法律或通用政策依据，本路径不采用。'),
 article('coupon','如何设计优惠券产品？5000字干货带你详细了解','pd/4959773.html','2021-07-30',['一、优惠券基本概念','优惠券创建、发放与使用相关部分'],'券的返还、失效、叠加和退款政策由具体业务确定。'),
 article('user','8000字干货教你打造电商产品的用户体系','pd/5048293.html','2021-08-16',['一、用户账号','用户画像、付费会员、免费会员相关部分'],'账号不等于自然人；用户标签、身份处理与权限需按实际场景设计。'),
 article('cart','你真的了解你的购物车吗？电商购物车解析','pd/5112651.html','2021-08-28',['一、你真的需要购物车吗？','二、购物车设计方法'],'文中各平台界面和功能描述属于2021年观察，不当作当前平台事实；Cookie/Redis 是示例实现。'),
 article('order','如何设计电商订单产品？','pd/5133740.html','2021-09-13',['一、订单的生成与状态','父子订单','订单发货'],'订单生成时机、拆分维度、金额分摊及状态名称依业务设计，不是行业唯一方案。'),
 article('pay','一文带你全面了解电商在线支付','pd/5148079.html','2021-09-23',['一、网银支付','第三方支付','对账'],'历史支付方式介绍不代表当前接入规则；本文不作为金融合规依据。'),
 article('after','电商售后—售后流程与状态详解','pd/5180417.html','2021-10-18',['一、售后概览','退款、退货与换货流程相关部分'],'申请时限与退款规则是文中场景设计，不能视为现行法定期限或所有平台政策。'),
 article('merchant','万字长文——关于平台电商生态建设','pd/5207940.html','2021-11-10',['一、理解不同视角的商家体系','平台方与店铺方核心模块相关部分'],'适用于平台与入驻商家的分析，不能直接套到单品牌自营站。'),
 {id:'research',title:'Plan user research for your service',url:'https://www.gov.uk/service-manual/user-research/plan-user-research-for-your-service',author:'User research community',publisher:'GOV.UK',checked:sourceCourseVersion,access:'官方方法指南 · 已核对正文',sections:['Decide your objectives and approach','Map out rounds of research','Involve your team','Share your findings'],boundary:'政府服务研究方法参考，不是电商专门课程。'},
 {id:'prd',title:'What is a Product Requirements Document (PRD)?',url:'https://www.atlassian.com/agile/product-management/requirements',author:'Atlassian',publisher:'Atlassian',checked:sourceCourseVersion,access:'官方方法教程 · 已核对正文',sections:['What is a product requirements document (PRD)?','What should a PRD include?'],boundary:'团队协作方法参考；不要求照搬工具或固定文档格式。'},
 {id:'ga4',title:'Measure ecommerce',url:'https://developers.google.com/analytics/devguides/collection/ga4/ecommerce',author:'Google',publisher:'Google for Developers',checked:sourceCourseVersion,access:'官方实现教程 · 已核对正文',sections:['Initiate the checkout process','Make a purchase or issue a refund'],boundary:'用来认识事件和字段；事件采集不自动证明产品改动带来增长。'},
 {id:'states',title:'How inventory states work',url:'https://help.shopify.com/en/manual/inventory-and-locations/fundamentals/inventory-states',author:'Shopify',publisher:'Shopify Help Center',checked:sourceCourseVersion,access:'官方操作指南 · 已核对正文',sections:['Inventory states','On hand inventory state'],boundary:'仅代表 Shopify 的状态口径。'},
 {id:'payment-status',title:'Payment status updates',url:'https://docs.stripe.com/payments/payment-intents/verifying-status',author:'Stripe',publisher:'Stripe Docs',checked:sourceCourseVersion,access:'官方实现教程 · 已核对正文',sections:['Monitor a PaymentIntent with webhooks'],boundary:'仅代表 Stripe 的支付模型，不代表微信、支付宝或案例品牌实现。'},
 {id:'refund',title:'Refunding orders',url:'https://help.shopify.com/en/manual/fulfillment/managing-orders/refunding-orders',author:'Shopify',publisher:'Shopify Help Center',checked:sourceCourseVersion,access:'官方操作指南 · 已核对正文',sections:['Refund part of an order','Restock an order'],boundary:'仅代表 Shopify 的操作行为，不代表商家售后承诺。'}
];
export const careerEvidence=[
 {title:'慧策集团 · 2026校招/实习产品经理 J15149',url:'https://job.hdu.edu.cn/attachment/hdu/ueditor/file/20260127/8491_%E6%85%A7%E7%AD%96-2026%E6%8B%9B%E8%81%98%E7%AE%80%E7%AB%A0-CYZ.pdf',publisher:'企业招聘简章，由杭州电子科技大学就业网托管',level:'校招 / 实习',scope:'在导师带教下参与电商企业级 SaaS 产品；覆盖需求分析、产品设计、开发跟进、测试验收和用户培训。',boundary:'用于入门能力对照，未验证当前是否仍可投递。'},
 {title:'唯思 / Akulaku · 电商产品经理 J12422',url:'https://akulaku.zhiye.com/zpdetail/311203520',publisher:'企业招聘官网 · 发布于2026-11-19',level:'社会招聘 · 3–5年经验',scope:'交易、商品、商家链路；调研、PRD、上线验收与复盘；转化漏斗、GMV及AI应用。',boundary:'用于了解后续进阶方向，不是零基础入职门槛；两个样本不代表整体就业行情。'}
];
// These are teaching adaptations, not excerpts or reconstructions of paid lessons.
const units=[
 ['R01','商品体系与规格管理',['goods'],'先认识商品怎样被发布，再区分同款商品与具体规格，最后看分类如何服务买家和运营。读完能解释为什么库存要落到具体规格。',
 '教学设定：运营准备上架一种水杯，有白、蓝两色，各有350和500毫升。顾客只说“买这个杯子”，仓库却没法据此拣货；它还需要知道颜色和容量。',
 '同款杯子的名称、材质可以共用，每种颜色与容量的组合却要单独记录数量。描述同款的一组信息常称SPU；用于具体库存管理的单位称SKU。先明确卖的是什么，再决定字段放在哪一层。',
 '本站补充示范：建立一个杯子款式，下面列出白350、白500、蓝350、蓝500四个规格。白350售出1件，只影响这一行数量。若把所有数量只存成“杯子20件”，客服无法承诺顾客要的颜色是否有货。',
 '继续读原文的前后台类目部分：关注“商品归哪一类”和“买家从哪个入口找到它”为何可以不同。然后再看品牌与属性；不要先背所有字段。','商品信息结构与发布规则'],
 ['R02','库存数量与订单占用',['stock','states'],'承接上一章具体规格，学习仓内实物、可售数量和已分配数量的区别，再认识多仓带来的配送差异。',
 '教学设定：白色350毫升杯仓库里有10件，其中2件已经分给未发出的订单，还有1件破损。运营看到货架上10件，想再承诺卖出10件。',
 '货还在仓库，不等于还能卖给下一位顾客。先把已经答应给别人的和暂不能出售的分开，剩下的才是本例能承诺的数量。这是认识库存口径的起点。不同系统给这些数量起的名字可能不同。',
 '本站补充示范：按 Shopify 本页口径，现有10=已分配2+不可用1+可售7。再有1件分配给订单后，现有仍是10，可售变6、已分配变3。此处没有假定通用的付款扣库存时机。',
 '先读作者的库存变动，再对照 Shopify 的状态表。把两个系统的定义分别写在各自表头。理解后再读多仓部分，区分全国有货与收货地区可配送。','库存口径与变动表'],
 ['R03','促销活动与计算规则',['promo','promo2'],'先弄清活动希望改变什么，再学习运营如何配置商品、时间、资格与优惠；最后认识单品与组合活动。',
 '教学设定：运营要清理一批旧款杯子，提出“满100减20”。新款也在商城里，顾客混着买到100元后发现没有减价，客服却不知道哪些杯子参加。',
 '一句宣传语没有说明参与范围。计算前必须知道哪些商品算门槛、活动何时有效、哪些用户能参加。这些决定把一个营销想法变成系统可以执行的业务规则。',
 '本站补充示范：本例只让旧款参加。顾客买旧款80元和新款30元，订单共110元，但活动金额只有80元，因此未达到100元。页面可解释“参加活动商品还差20元”。这条规则是教学选择。',
 '按上篇的场景→后台→满X规则阅读，再读下篇的单品与套装配置。预售退款与法律问题另行核实，不采用旧文的绝对表述。','活动规则和边界样例'],
 ['R04','优惠券的领取、占用与使用',['coupon'],'把促销活动延伸为发给特定用户的权益，理解创建、发放、领取、使用以及取消订单后的处理。',
 '教学设定：顾客领到一张券，在订单A选中后又打开订单B。若两张订单都能享受这张券，商家会多让利一次；若A取消后一直不能再用，顾客又会不满。',
 '券的存在、属于谁、能否使用、是否已经兑现，是不同的问题。把这些时刻分开记录，才能解释当前为什么可用或不可用。课程里把暂时留给订单的动作叫占用，把兑现优惠叫核销。',
 '本站补充示范：本例选择A提交后暂占券；A确认付款成功才核销；A明确取消后释放，且仍需检查券是否过期。若付款结果未知，先核实原支付，不能直接把券发回去。这是本例方案，原文不是所有平台的配置表。',
 '从原文的使用场景读起，再看创建、发放与生命周期。带着同一张券走一次，分清活动模板、用户领到的券和关联订单，不急着设计整套营销平台。','券生命周期与取消规则'],
 ['R05','用户账号与会员权益',['user'],'学习账号如何连接行为与交易，再区分普通注册、会员等级和付费权益，为后续购物车与订单关联铺垫。',
 '教学设定：顾客换手机登录后，希望还能找到买过的杯子；运营同时想给常购用户发券。若只按设备记住购买记录，换设备后就难以继续服务。',
 '账号为记录提供稳定的关联入口；会员则是在这个入口上附加资格与权益。拥有账号、达到等级、买了会员，不能默认是同一件事。',
 '本站补充示范：用户U有订单O，另有一条会员权益，写明起止时间与免邮范围。会员到期不删除订单O；退款也不自动意味着注销账号。先把三者关系说明白，再考虑如何展示会员页面。',
 '原文先读账号价值和登录，再读会员。用户画像部分作为扩展，不在未理解账号关系时一次引入。文中平台登录流程属于历史观察。','账号与会员关系'],
 ['R06','购物车与结算前校验',['cart'],'把前面的商品、库存、促销和用户连接起来，学习购物车保存什么，以及为什么结算前还需检查。',
 '教学设定：顾客昨天把蓝杯放进购物车，今天回来时杯子涨价了且只剩1件。她以为昨天加购就已经留货，店铺却没有作出过这个承诺。',
 '购物车帮助保存待买清单，但商品价格与供给可能继续变化。展示、勾选与最终提交之间，需要明确何时检查和向用户说明变化。加购是否占货是业务选择。',
 '本站补充示范：本例加购不预留。顾客结算时重新检查该规格库存和当前价格；若价格由40变45元，先展示新总额供确认。不能仅靠购物车昨天保存的数字发起收款。',
 '先读原文为什么需要购物车，再沿身份、展示、库存与更新理解设计。凑单推荐放在后面读；Cookie/Redis 不作为产品必选方案。','购物车变化与提交条件'],
 ['R07','订单生成、拆分与履约',['order'],'从一次提交购买开始，连接订单信息、金额与仓库发货；增加多商家或多仓条件后，再理解为什么拆单。',
 '教学设定：顾客一次购买水杯和滤芯，水杯在华东仓，滤芯在华南仓。她只付了一次款，却收到了两个包裹，需要知道各自进度。',
 '购买记录回答买了什么、多少钱；包裹回答哪一部分从哪里发出。它们可以关联而不强求一一对应。父子订单是组织拆分的一种模型，拆包裹与拆交易订单也不能直接画等号。',
 '本站补充示范：先记下购买的两行商品与总额，再列水杯包裹P1、滤芯包裹P2，各有运单和进度。P1送达时，只把水杯对应履约标为完成，不能宣称整单所有商品已送达。是否另设子订单，要看结算和商家边界。',
 '跟随原文下单页面顺序读生成与计算，再读父子订单和发货。新增字段时说明谁用它完成什么，不把订单详情当成字段堆积。','订单关联与履约流程'],
 ['R08','支付结果与对账',['pay','payment-status'],'从顾客付款后的等待开始，区分页面返回与资金结果；理解确认结果、推动订单以及核对记录的关系。',
 '教学设定：顾客跳到支付页面完成操作，回商城时断网了。商城没有成功页曝光，但顾客看到了扣款通知。直接让她再付一次可能重复收款。',
 '浏览器未返回只说明这次页面通信没完成，无法单凭它判断资金结果。支付服务与商城需要有可关联的记录，才能继续确认。对账则用来核对双方记录是否一致。',
 '本站补充示范：本例订单O关联支付P，页面显示“结果确认中”。后端确认P成功后推进O；若仅前端超时，保留查询原支付结果的入口。Stripe 的通知模型用来说明一种实现，不扩展成所有支付渠道规则。',
 '主文先读买方、卖方与支付方的关系，再读第三方支付和对账；Stripe 补充只读状态与通知职责，不要求写SDK或进行真实支付。','支付异常处理与记录核对'],
 ['R09','售后申请、退款与退货',['after','refund'],'在订单与支付基础上，分别跟踪用户诉求、资金返还与实物退回，再理解部分售后为什么需要独立记录。',
 '教学设定：顾客买了两个杯子，其中一个漏水。客服同意退其中一件，但另一个仍正常使用；仓库尚未收到退回的杯子。',
 '购买事实不会因为一次售后而消失。需要保留哪一件申请、审核到哪、退了多少钱、货是否回来。退款是资金动作，退货是实物流转，不能互相替代。',
 '本站补充示范：订单O保留两件购买明细，售后A只关联漏水的那件。A通过不等于退款成功；退款成功也不等于实物已入库。收到后还需检查能否再售，本例破损杯不回补可售。',
 '先按主文的订单节点理解售后原因，再分别读仅退款、退货退款和换货。对照 Shopify 的退款与补货选项，理解它们可分开处理。','售后单与资金实物状态'],
 ['R10','平台与商家后台',['merchant'],'把自营网店扩展到多商家平台，学习买家、商家与平台职责，以及商品、订单和服务管理怎样连接。',
 '教学设定：商城原来只卖自己的杯子，现在允许独立商家入驻。某店迟迟不发货，顾客找平台投诉，平台需要知道是谁承诺了发货以及如何处理。',
 '商家负责经营自己的商品和订单，平台需要管理准入与共同规则。不同角色可见的信息、可执行的动作不一样，后台不是把买家页面复制一次。',
 '本站补充示范：商家只能修改自家待发货订单的物流信息；平台处理投诉时能查看必要的跨角色记录。不能因为商家能看订单列表，就默认它能看别家买家手机号。权限规则先明确，再画后台。',
 '先读三方关系，再分平台方与店铺方阅读模块。结算合规只记录为需专业核实的进阶议题，不从旧文推导当前法律结论。','角色权限与商家操作流程'],
 ['R11','需求调研与问题定位',['research'],'额外内容：从业务知识走向产品工作，学习先确定要了解什么，再选择对象和方法；不是电商系列作者的原课。',
 '教学设定：客服说很多人不会退杯子，运营要求把退货入口放大。产品经理需要先知道顾客是找不到入口，还是找到了却填不完申请。',
 '这两个困难对应不同改动。先明确研究问题，再找有相关经历的人回看过程。访谈能了解经历和理由，观察操作能定位卡住的步骤；方法取决于问题。',
 '本站补充示范：先选一轮了解“为什么申请未提交”。记录一位顾客找到了入口，却卡在凭证上传。于是本次先检查上传限制与错误提示。这个发现只能说明一类原因，不能从一个人推算全体比例。',
 '按指南的目标与方法→分轮计划→团队参与→分享发现阅读。把发现连回要改的业务环节；没有真实用户资源时，用已标明的模拟经历学习方法。','调研计划与问题记录'],
 ['R12','需求文档与原型说明',['prd'],'额外内容：把已理解的问题和业务规则表达给设计、研发与测试；学习目标、范围、行为与未决问题如何协作。',
 '教学设定：团队已决定优化退货图片上传。设计画了新按钮，开发仍不知道支持多大图片，测试也不知道上传失败应该看到什么。',
 '页面只能展示部分行为。需求文档把为什么改、覆盖哪些情况、系统如何回应连接起来，原型帮助大家看见信息和操作。PRD就是产品需求文档，不是固定篇幅的作文。',
 '本站补充示范：本例先写“帮助顾客提交可审核凭证”；范围只含图片上传。规则写明大小上限需与研发确认；超限时提示原因并保留已填内容。原型标注提示出现的位置，未确认限制列入待定问题。',
 '先读PRD目的，再读组成部分。用同一个小功能逐项对应目标、假设、需求和设计；不照抄一整份商城文档来冒充项目经验。','小功能PRD与状态原型'],
 ['R13','验收与交付沟通',['prd'],'额外内容：继续上一章上传需求，把文字规则变成可检查的结果，并说明版本调整后谁需要同步。',
 '教学设定：开发完成图片上传，但超限时直接清空整个申请表。团队都说功能做完了，顾客却得重填地址和原因。',
 '仅验证按钮能点，不足以验证需求。团队需要约定在具体条件下做哪个动作、应得到什么结果，这样研发与测试才能检查同一件事。这里称验收条件。',
 '本站补充示范：给定顾客已填写原因并选了超限图片，点击上传后应看到大小提示，原因文本仍保留。若本期暂不支持压缩，记录范围而不临时承诺。需求变更后同步设计、开发和测试版本。',
 '回看PRD中需求、范围与协作更新的说明。这里的验收写法是本站补充，不宣称原文提供了电商测试课程；上线还需团队的发布与监控流程。','验收样例与变更说明'],
 ['R14','交易数据与效果分析',['ga4'],'额外内容：区分业务完成、行为事件与指标，理解如何观察改动结果，以及数据为什么不能单独解释原因。',
 '教学设定：改版后成功页访问减少，运营以为支付出了问题。财务却说收款没减少，可能是部分顾客付款后没有返回页面。',
 '页面被看见与交易成立是两个动作。记录动作的消息叫事件；按约定对象与时间计算的数值叫指标。先决定要衡量哪个业务结果，再决定采哪些事件。',
 '本站补充示范：本例同一批100次结账有60笔确认成功，只有50次成功页访问。业务成功率为60%，页面到达率为50%，不能互换。用交易标识核对是否重复或漏报，再讨论改版效果。数字是教学设定。',
 '先认识 begin_checkout、purchase、refund 的用途，再看交易标识、金额与币种。代码只作为字段关系示例；GA4教程不提供因果实验或完整求职训练。','事件口径与结果核对']
];
export const sourceCourseLessons=units.map(([id,title,sourceIds,synopsis,scenario,mechanism,workedExample,reading,deliverable],i)=>({
 id,title,sourceIds,synopsis,scenario,mechanism,workedExample,reading,deliverable,order:i+1,
 track:'sources',group:i<10?'电商业务主线':'产品工作补充',chapterId:id,
 overview:synopsis,explanation:scenario+'\n\n'+mechanism,example:workedExample,why:synopsis,
 concept:'本课围绕上面的具体过程理解术语；原文请按指定段落阅读。',
 stages:['source-course'],fields:[],tags:[title,...title.split('与')],sources:[],deepDive:[],
 exercise:'可选：选上面的一次状态变化，说清楚谁做了什么、记录如何改变；有疑问也可以直接提问。',
 boundary:'站内场景、数字与示范为本站补充教学设定，非原作者案例；公开教程为作者经验，不等于平台实际配置。',
 chapterReferences:sourceIds.map(id=>{const s=tutorialSources.find(s=>s.id===id);return {...s,scope:s.boundary};})
}));
export const paidCourse={title:'起点课堂 · 电商产品经理从入门到进阶 / 电商产品经理必修课',url:'https://ke.qidianla.com/courses/ecpm1',status:'仅核实公开大纲，未访问付费视频与练习',scope:'公开目录覆盖商品、库存、促销、优惠券、用户、购物车、订单、支付、售后、商家和项目实战。',boundary:'付费可选，不要求购买。不能据目录保证授课质量、内容更新程度或就业结果。'};

const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sourceHTML=s=>`<li><a href="${safe(s.url)}" target="_blank" rel="noopener noreferrer">${safe(s.title)} ↗</a><p>${safe(s.author)} · ${safe(s.publisher)}${s.date?' · '+s.date:''} · ${safe(s.access)}</p><p>阅读定位：${safe(s.sections.join(' → '))}</p><p>${safe(s.boundary)}</p></li>`;
export function renderSourceCourse(selected='',note=''){
 const l=sourceCourseLessons.find(x=>x.id===selected);
 if(l){const prev=sourceCourseLessons[l.order-2],next=sourceCourseLessons[l.order];return `<article class="academy-reading source-reading"><button class="button quiet" data-track="sources">← 教程目录</button><p class="eyebrow">${safe(l.group)} / ${l.id}</p><h2>${l.order}. ${safe(l.title)}</h2><section class="chapter-synopsis"><h3>本章梗概与本课内容</h3><p>${safe(l.synopsis)}</p></section><section class="lesson-scene"><h3>先理解一件具体的事</h3><p>${safe(l.scenario)}</p></section><section><h3>本站补充讲解</h3><p>${safe(l.mechanism)}</p></section><section class="lesson-example"><h3>本站补充：逐步示范</h3><p>${safe(l.workedExample)}</p></section><section class="source-original"><h3>原教程与阅读顺序</h3><p>${safe(l.reading)}</p><ul class="curriculum-sources">${l.chapterReferences.map(sourceHTML).join('')}</ul><p>原文在发布方网站阅读；以上补充讲解不是原作者课程的转录。</p></section><section><h3>连接到产品工作</h3><p>本课对应：${safe(l.deliverable)}。先跟上局部示范，再逐渐尝试自己的方案；学习作品标为模拟项目，不写成真实上线经历。</p></section><details class="optional-practice"><summary>记录疑问或做一小步</summary><p>${safe(l.exercise)}</p><label for="source-course-note">笔记</label><textarea id="source-course-note" maxlength="10000">${safe(note)}</textarea><small id="source-save-status">笔记保存在当前浏览器。</small><button class="button quiet" data-source-export>导出新版笔记</button></details><button class="button primary" data-source-ask>请讲解本课</button><nav class="lesson-bottom-nav">${prev?`<button class="button quiet" data-source-lesson="${prev.id}">← ${safe(prev.title)}</button>`:''}${next?`<button class="button primary" data-source-lesson="${next.id}">下一课：${safe(next.title)} →</button>`:'<button class="button quiet" data-track="sources">回到目录</button>'}</nav></article>`;}
 return `<section class="curriculum-intro"><h2>真实教程学习路径 · 电商产品经理</h2><p>主线使用书丰发表于2021年的电商产品设计系列图文教程，共10个业务模块、11篇原文。按作者的业务顺序阅读，本站补充初学者讲解与示范。需求调研、PRD、验收与数据分析另列4课。</p><p>原文链接、作者、年代和阅读位置在每课直接显示。旧文的平台界面、政策和实现建议需要区别对待；本站例子均标为教学设定。核对日期：${sourceCourseVersion}。</p><button class="button primary" data-source-lesson="R01">从商品体系开始</button></section><section class="curriculum-chapter"><h2>业务主线与工作方法</h2><div class="chapter-lessons">${sourceCourseLessons.map(l=>`<button data-source-lesson="${l.id}"><span>${String(l.order).padStart(2,'0')}</span><div><strong>${safe(l.title)}</strong><small>${safe(l.group)} · ${l.sourceIds.length}份原资料</small><p>${safe(l.synopsis)}</p></div><span>学习 →</span></button>`).join('')}</div></section><section class="curriculum-chapter"><h2>与岗位工作的对应</h2><p>业务主线用于理解商品到售后的协作；第11–14课连接调研、方案表达、验收和数据核对。还需逐渐补足原型工具实操、真实团队协作与项目经历，本路径不能替代它们。</p>${careerEvidence.map(j=>`<article><h3><a href="${safe(j.url)}" target="_blank" rel="noopener noreferrer">${safe(j.title)} ↗</a></h3><p>${safe(j.publisher)} · ${safe(j.level)}</p><p>${safe(j.scope)}</p><p>${safe(j.boundary)}</p></article>`).join('')}<p>AI商品、商家工具属于本次社招样本的进阶要求，目前未编入主线，也不声称已覆盖全部招聘要求。</p></section><details class="curriculum-chapter"><summary>可选付费体系课：仅核实目录</summary><h3><a href="${paidCourse.url}" target="_blank" rel="noopener noreferrer">${paidCourse.title} ↗</a></h3><p>${paidCourse.status}。</p><p>${paidCourse.scope}</p><p>${paidCourse.boundary}</p></details>`;
}
