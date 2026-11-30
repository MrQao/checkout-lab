from pathlib import Path
import json
r=Path('dist');s=(r/'curriculum.mjs').read_text();refs=json.loads(s.split('export const curriculumReferences=',1)[1].split(';\n',1)[0]);old=json.loads(s.split('export const curriculumChapters=',1)[1].rstrip(';\n'));lessons=json.loads((r/'academy-data.mjs').read_text().split('=',1)[1].rstrip(';\n'));diagrams=json.loads((r/'diagram-data.mjs').read_text().split('=',1)[1].rstrip(';\n'))
rows=[
('PM1','用户研究与问题定义','P01 P02','从业务诉求出发，识别真实用户任务，形成可研究、可验证的问题。','先分清请求、问题与证据，再选择研究对象和方法。研究材料要支持一项实际决策，而不是只收集意见。问题定义不必一次确定，但应允许后续证据修正。','问题简报、研究计划与发现记录。','能说明问题影响谁、依据是什么、还有哪些备选解释。','PM1-1 PM1-2'),
('PM2','产品目标与规划决策','P03 P05','把已识别的问题转成结果目标，并在容量和约束下决定先做什么。','规划连接问题与资源。先定义目标、范围和不可牺牲的约束，再比较可选机会的影响、证据和投入。评分辅助取舍，不替代判断；本阶段应给出做与不做的理由。','目标与范围、优先级决策和阶段计划。','目标不是功能清单；取舍有依据并写明重新评估条件。','PM2-1 PM3-1'),
('PM3','业务架构与产品方案','P04 P06','比较解法并建立对象、规则与状态模型，让方案能够解释正常和异常业务。','先保留多个候选解法，再通过业务建模检验它们是否闭环。对象记录事实，事件驱动状态变化，规则限制允许动作。模型也可能暴露原方案遗漏的恢复路径，从而反过来改变方案选择。','候选方案比较、对象关系和状态模型。','能解释方案的收益机制、依赖、失败和恢复，而非只有成功路径。','PM2-2 PM3-2'),
('PM4','产品设计与需求表达','P07 P08','将业务方案转成可理解的交互和可协作的需求规格。','页面、规则、数据对象和验收应指向同一套业务行为。先表达任务、信息、动作与反馈，再完善视觉。需求文档维护共同理解，并记录规则的来源、范围和变更影响。','任务流、交互状态、规则表和PRD。','页面操作与业务状态一致，别人能按需求理解和执行。','PM4-1 PM4-2'),
('PM5','项目交付与质量管理','P09 P10','协调依赖和未决事项，把需求落实为可以实现、复现与核对的交付。','交付需要明确跨角色责任与实现边界。评审暴露依赖和分歧，验收将规则转成可复现场景；问题不因文档签字而消失。未完成的依赖需要负责人、影响说明与降级路径。','评审决策、依赖清单和验收矩阵。','关键规则有可核对场景，异常和未决项有处理路径。','PM5-1 PM5-2'),
('PM6','上线运营与效果评估','P11 P12','发布后验证价值、管理风险，并用结果决定后续迭代。','上线不是产品工作的终点。先管理发布范围和风险护栏，再检查测量质量、用户结构与外部因素。区分相关变化和因果结论，将复盘落实为保留、调整、验证或停止的决定。','发布与回滚计划、指标字典和复盘决定。','同时解释收益与风险，不把交付完成当作价值已经实现。','PM6-1 PM6-2'),
('EC1','商业模式与经营基础','E01 E10','先理解谁创造价值、谁承担责任、收入和成本如何形成。','渠道、商品所有权、履约与资金责任需要分别识别。自营与平台可能有不同收入口径，GMV也不等于利润。后续的商品、交易与服务设计，都需要回到经营责任和成本约束解释。','交易责任图、经营模式和指标口径表。','能说明钱、货和责任如何流转，并区分流水、收入与贡献。','EC1-1 EC5-2'),
('EC2','商品体系与购物体验','E02 E03','建立可销售商品模型，再理解用户如何找到、比较和选择它们。','商品信息是购买与后续履约的共同基础。款式、规格、价格和库存关联决定可以买什么；搜索、筛选与推荐帮助用户缩小选择。发现链路应服务合适的购买，不只追求点击。','商品规格与价格模型、商品发现任务流。','能将用户选择关联到明确的可售规格，而不是仅展示商品卡片。','EC1-2 EC2-1'),
('EC3','交易系统与库存管理','E05 E06','解释购买承诺如何形成，以及库存、订单和资金状态怎样保持一致。','库存既是供给约束，也是交易承诺的基础。现货、可售、预留和在途有不同含义；订单与支付尝试分别记录业务和资金事实。明确失败、结果未知、重复通知和重试需要不同处理。','库存口径、订单支付模型和异常恢复表。','每次状态与数量变化有来源，结果未知不被直接当作失败。','EC3-1 EC3-2'),
('EC4','履约体系与售后服务','E07 E08','从交易承诺进入仓配交付，并处理逆向物流和退款。','订单可以关联多个商品与包裹，交付进度需要按受影响对象表达。售后又把资金处理、实物退回、质检和库存回补分开。服务设计要能解释部分完成，而不是只给整单一个状态。','订单包裹关系、履约流程与售后状态规则。','部分履约有明确进度；退款和实物回补分别核对。','EC4-1 EC4-2'),
('EC5','营销增长与客户经营','E04 E09','在完整交易与服务链路基础上，判断促销与留存是否带来持续价值。','优惠改变购买条件，也改变成本和行为。会员与留存关注持续任务和长期服务。不能用首单成交代替长期价值，也不能用销量增加直接证明促销赚钱；需要一致的观察窗口、客户分组与贡献口径。','优惠规则、贡献分析、客户批次与留存验证。','能解释新增购买、让利成本与后续价值，并保留未证实的归因。','EC2-2 EC5-1'),
('EC6','经营分析与复杂业务场景','E11 E12','用数据诊断问题，并将业务模型扩展到多商家、多地区和多规则环境。','漏斗定位流失位置，分群寻找差异，归因讨论贡献，三者不能互相替代。多主体与跨境会改变规则作用范围、责任和数据来源。分析既要核对口径，也要回到具体业务机制。','漏斗分群诊断、多主体规则矩阵与验证计划。','解释有备选原因和核对路径，不用平均指标掩盖业务差异。','EC6-1 EC6-2')]
chapters=[];newdiagrams=[]
for cid,title,ids,goal,theory,output,rubric,dids in rows:
 i=int(cid[-1]);track='pm' if cid.startswith('PM') else 'commerce';pair=ids.split();c0=next(c for c in old if c['id']==cid);cs=next(l for l in lessons if l['id']==pair[0])['caseStudy'];c={**c0,'title':f'第{i}章 {title}','part':('产品经理能力主线' if track=='pm' else '电商业务主线')+f' · 阶段{i}/6','lessons':pair,'goal':goal,'theory':theory,'output':output,'rubric':rubric,'method':'先阅读本章案例，围绕两课的工作任务组织分析，再用本章产出和质量标准进行复盘。','case':cs['facts']+' 本章视角：'+goal,'caseStudy':cs,'prerequisite':('从业务目标与用户任务开始，不要求商家后台权限。' if i==1 else '已完成上一阶段的基本理解；本章将使用上一章的产出继续推进。')}
 c['terms']=list(dict.fromkeys(t for l in lessons if l['id'] in pair for t in [l['group']]))
 c['references']=list(dict.fromkeys(ref for oc in old if any(l in oc['lessons'] for l in pair) for ref in oc['references']))
 chapters.append(c)
 for j,did in enumerate(dids.split()):d=next(d for d in diagrams if d['id']==did);newdiagrams.append({**d,'id':cid+'-'+str(j+1),'chapter':cid})
 for id in pair:
  l=next(l for l in lessons if l['id']==id);l['chapterId']=cid;core=l['explanation'].split('本课重点：')[-1];l['explanation']=theory+'\n\n本课重点：'+core;l['deliverable']=output;l['assessment']=rubric;l['method']='围绕本课主题「'+l['group']+'」，先确认要支持的决定，整理已有依据与未决事项，再选择合适的图或文档表达。具体案例推演见下方深入分析。'
(r/'curriculum.mjs').write_text('export const curriculumReferences='+json.dumps(refs,ensure_ascii=False)+';\nexport const curriculumChapters='+json.dumps(chapters,ensure_ascii=False)+';\n')
(r/'academy-data.mjs').write_text('export const academyLessons='+json.dumps(lessons,ensure_ascii=False)+';\n')
(r/'diagram-data.mjs').write_text('export const chapterDiagrams='+json.dumps(newdiagrams,ensure_ascii=False)+';\n')
