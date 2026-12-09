import { renderHeader, icon, escapeHtml as esc } from './home.js';

const warehouseSections = [
  {
    id: 'foundation',
    title: '01. 基础',
    lessons: [
      {
        id: 'warehouse-purpose', title: '认识数据仓库', level: '入门', time: '8 分钟',
        summary: '从业务系统到分析报表，认识数据仓库的位置和作用。', diagram: 'overview',
        steps: [
          { title: '业务系统记录日常变化', explanation: '订单、用户和库存系统优先保障在线业务。每个系统围绕自己的业务流程保存数据，所以字段、编码和更新节奏可能各不相同。', focus: 'sources', note: '例子：订单系统保存订单明细、支付状态和每次状态变更。' },
          { title: '直接跨库分析会遇到困难', explanation: '如果报表临时连接多个业务库，字段含义可能不一致，复杂查询也会争抢在线系统资源。不同报表还可能各自定义“有效订单”。', focus: 'sources', note: '先约定状态映射和统计口径，再进行跨系统汇总。' },
          { title: '把数据整理到统一环境', explanation: '数据仓库接入不同来源的数据，记录来源和采集时间，再按稳定的业务口径完成清洗、关联和组织。历史快照让变化过程可以追溯。', focus: 'warehouse', note: '分析数据通常会保留历史，便于比较上月、本月和去年同期。' },
          { title: '为分析和应用提供数据', explanation: '报表、指标平台和推荐等分析应用读取整理后的数据。使用方可以复用公共数据集，不必反复拼接业务库和重写规则。', focus: 'consumers', note: '先统一指标定义，才能让不同报表得到可比较的结果。' },
        ],
      },
      {
        id: 'oltp-olap', title: '业务库与分析库', level: '入门', time: '8 分钟',
        summary: '用一次下单和一次月度分析，区分两类系统的工作目标。', diagram: 'workloads',
        steps: [
          { title: '在线交易重视单次操作', explanation: '用户提交订单时，业务库需要快速写入并保证事务正确。常见操作是按主键读取或更新少量记录，系统要承受大量并发请求。', focus: 'oltp', note: '典型负载：小范围读写、并发事务和较低响应延迟。' },
          { title: '事务要保持数据一致', explanation: '创建订单可能同时写订单、明细和库存流水。事务保证这些相关修改要么一起成功，要么一起回滚，业务才能看到完整状态。', focus: 'oltp', note: 'OLTP 通常关注当前状态，更新频繁，保留时间按业务规则管理。' },
          { title: '分析查询按主题汇总', explanation: '计算月销售额需要读取一段时间内的大量订单，再按地区、商品和日期分组汇总。查询会扫描和关联较多记录。', focus: 'olap', note: '典型负载：批量读取、聚合计算、跨主题关联。' },
          { title: '用数据链路隔离工作负载', explanation: '把分析数据加工后提供给分析系统，可以减少复杂报表对在线交易库的资源竞争。分析库也能针对扫描、压缩和聚合优化存储。', focus: 'bridge', note: '同步延迟、口径一致性和数据新鲜度需要按业务目标权衡。' },
        ],
      },
    ],
  },
  {
    id: 'modeling',
    title: '02. 分层与建模',
    lessons: [
      {
        id: 'warehouse-layers', title: '数仓分层', level: '核心概念', time: '10 分钟',
        summary: '沿着一笔订单，从原始接入走到报表应用。', diagram: 'layers',
        steps: [
          { title: '先明确每层负责什么', explanation: '分层将接入、清洗、汇总和应用组织拆开。每一层的产出有清楚的粒度和责任，下游可以复用上游结果。', focus: 'ods', note: '先看团队的数据规范，ODS、DWD 等名称在不同团队会有差异。' },
          { title: 'ODS 接入并保留来源', explanation: 'ODS 通常承接业务库、日志或外部数据的原始副本。保留来源字段、采集时间和关键变更信息，有助于追溯问题与重放数据。', focus: 'ods', note: 'ODS 的保留周期和是否保存原始格式由团队规范决定。' },
          { title: 'DWD 形成规范明细', explanation: 'DWD 对明细做去重、字段标准化和基础业务校验，让下游使用含义稳定的记录。处理时应明确一行数据代表的业务粒度。', focus: 'dwd', note: '例如统一订单状态编码，明确金额字段的单位和币种。' },
          { title: 'DWS 沉淀可复用汇总', explanation: 'DWS 按公共业务主题预先汇总常用指标，供多个报表或应用复用。汇总前要声明维度、时间范围和记录粒度。', focus: 'dws', note: '例如沉淀商品每日销售额，避免各报表重复计算。' },
          { title: 'ADS 面向具体使用场景', explanation: 'ADS 按具体报表或应用需要组织结果，例如月销售看板。它让消费入口清楚，也便于控制权限和刷新节奏。', focus: 'ads', note: '分层用于管理加工职责，层数和命名不必机械照搬。' },
        ],
      },
      {
        id: 'dimensional-model', title: '事实表与维度表', level: '建模', time: '10 分钟',
        summary: '把“发生了什么”和“从什么角度看”组织成可分析的数据模型。', diagram: 'star',
        steps: [
          { title: '先确定事实表粒度', explanation: '设计事实表前先用一句话说清楚一行代表什么。粒度决定一行能记录的事件、可连接的维度，以及指标可以汇总到什么层级。', focus: 'fact', note: '示例粒度：一行是一件商品在某张订单中的一条明细。' },
          { title: '事实表记录业务度量', explanation: '销售事实表保存订单明细的数量、销售金额和关联维度的键。度量要确认可加性，退货、折扣和税额也要有明确口径。', focus: 'fact', note: '事实表的主键或业务键应能识别事件，便于去重与追踪。' },
          { title: '维度表补充业务上下文', explanation: '商品、用户、门店和日期等维度描述事件发生时的背景，常包含名称、品类、地区和会员等级等筛选字段。', focus: 'dimensions', note: '维度字段要有稳定的业务含义，编码和层级也需要治理。' },
          { title: '通过键关联分析角度', explanation: '查询根据事实表中的维度键关联维度表，再按品类、地区或日期筛选和分组。星型结构让常见分析路径更直接。', focus: 'joins', note: '确认维度键唯一，否则关联会把事实记录重复展开。' },
          { title: '检查指标口径与历史变化', explanation: '订单数、件数和销售额使用不同计算方式。商品改类或用户升级时，还要决定分析历史沿用旧属性还是统一使用最新属性。', focus: 'joins', note: '先确认指标定义、去重规则和维度历史策略，再发布报表。' },
        ],
      },
    ],
  },
  {
    id: 'processing',
    title: '03. 数据加工',
    lessons: [
      {
        id: 'etl-elt', title: 'ETL 与 ELT', level: '数据加工', time: '8 分钟',
        summary: '比较转换发生的位置，理解两种常见的数据装载方式。', diagram: 'etl',
        steps: [
          { title: '抽取全量或增量数据', explanation: '从数据库、日志、文件或接口取得数据。全量适合初始化或重建，增量则使用更新时间、递增游标或变更日志缩小读取范围。', focus: 'extract', note: '明确全量与增量边界，并记录每批的水位和处理状态。' },
          { title: '转换前先做质量校验', explanation: '检查字段结构、主键、时间范围和关键字段空值。输入异常时应隔离或告警，避免错误数据经过加工后扩大影响。', focus: 'extract', note: '记录数据批次、来源和校验结果，方便重试与追溯。' },
          { title: '清洗并转换业务口径', explanation: '去重、补齐字段、处理异常值并形成统一口径。ETL 在写入目标前完成转换，转换规则应有版本并便于测试。', focus: 'transform', note: '转换逻辑应可重跑，重复执行不会造成重复数据。' },
          { title: '加载结果并验证产出', explanation: 'ETL 写入加工结果，ELT 则先把原始数据加载到目标平台，再利用目标端计算能力转换。完成后还要核对分区、行数和关键指标。', focus: 'load', note: '选型关注数据量、计算资源、时效和治理要求。' },
        ],
      },
      {
        id: 'batch-stream', title: '批处理与流处理', level: '扩展', time: '9 分钟',
        summary: '对比定时处理和持续处理，选择合适的数据时效。', diagram: 'batch-stream',
        steps: [
          { title: '批处理按窗口集中计算', explanation: '批任务在固定时间读取一段数据并完成计算，适合日结、历史回填和对分钟级延迟不敏感的指标。', focus: 'batch', note: '关注任务耗时、数据分区、重跑范围和依赖关系。' },
          { title: '流处理持续消费新事件', explanation: '流任务持续读取事件并更新结果，适合告警、实时运营和快速反馈。它需要长期运行，并管理消费进度与计算状态。', focus: 'stream', note: '低延迟会带来持续运行、状态存储和运维的复杂度。' },
          { title: '按事件时间处理乱序数据', explanation: '消息到达时间不一定等于业务发生时间。事件时间窗口需要处理重复、乱序和迟到事件，系统通常设置等待范围并定义修正策略。', focus: 'stream', note: '例如支付回调可能延迟到达，不能只依赖消息抵达顺序。' },
          { title: '组合实时结果与离线校准', explanation: '同一业务可以用流处理支持实时看板，再用批处理生成完整的日级结果。两条链路应共用指标口径，并定期比对差异。', focus: 'outputs', note: '明确最终结果以哪条链路为准，避免重复计数或覆盖错误。' },
        ],
      },
    ],
  },
  {
    id: 'engineering',
    title: '04. 工程实践',
    lessons: [
      {
        id: 'data-quality', title: '质量、调度与重跑', level: '可靠性', time: '10 分钟',
        summary: '让数据任务可观察、可恢复，并及时发现结果异常。', diagram: 'quality',
        steps: [
          { title: '定义任务输入与输出分区', explanation: '任务按日期或业务批次处理输入，并把产出写入明确分区。边界清楚，才能判断哪些数据已完成以及失败后要补跑哪里。', focus: 'scheduler', note: '记录业务日期、批次号和输入水位，不要只依赖任务启动时间。' },
          { title: '在关键边界做质量检查', explanation: '检查记录数、主键重复、空值比例、金额范围和上下游总量变化。规则覆盖结构完整性、唯一性和关键业务约束。', focus: 'checks', note: '质量规则要能定位到数据集、分区和失败原因。' },
          { title: '用依赖表达数据就绪', explanation: '调度系统按照上游数据与任务状态安排执行，并记录开始时间、输入分区、运行状态和产出位置。', focus: 'scheduler', note: '依赖表达数据就绪条件，避免只依赖固定时间。' },
          { title: '让任务可安全重试', explanation: '同一分区重复执行时应覆盖或合并为确定结果。写入操作、去重键和外部副作用都要考虑幂等，避免重跑造成重复汇总。', focus: 'recovery', note: '运行记录应包含尝试次数、耗时和本次处理范围。' },
          { title: '告警后按范围补跑恢复', explanation: '失败时先判断输入是否齐全，再修复问题并重跑受影响分区。告警携带任务、分区和错误上下文，便于快速定位责任边界。', focus: 'recovery', note: '发布前后都要演练重复执行、部分成功和历史补数的恢复路径。' },
        ],
      },
      {
        id: 'java-role', title: 'Java 开发者的切入点', level: '实践', time: '10 分钟',
        summary: '从业务系统、消息接入到数据服务，梳理 Java 工程能力如何落到数仓链路。', diagram: 'java',
        steps: [
          { title: '先理解业务事件的语义', explanation: 'Java 服务要明确事件表示“订单已创建”还是“订单状态已变化”，并提供稳定的业务键、事件时间和版本信息。', focus: 'producer', note: '先和业务确认事件含义，避免下游把技术日志误当成业务事实。' },
          { title: '保证业务提交与事件一致', explanation: '事务消息、Outbox 模式或变更数据捕获可以降低业务写入成功、事件却未送出的风险。选择方案时要考虑重复投递和消费确认。', focus: 'producer', note: '大多数消息系统提供至少一次投递，消费者仍需处理重复事件。' },
          { title: '建设接入、校验与落地', explanation: 'Java 服务可实现接口采集、格式校验、字段兼容和落地状态管理。对外调用还要设置超时、限流、重试上限和隔离策略。', focus: 'ingestion', note: '格式变化需要兼容策略，坏数据应隔离并带上可追踪的错误原因。' },
          { title: '把实时和离线加工分清职责', explanation: '消息消费者可以完成轻量过滤和路由，复杂历史重算、宽表关联和大批量聚合通常交给适合的计算引擎。Java 可负责任务控制、连接器或业务规则服务。', focus: 'warehouse', note: '不要让单个在线服务承担无限增长的历史扫描和聚合任务。' },
          { title: '提供稳定的数据消费接口', explanation: '加工后的数据可以通过查询 API、导出任务或指标服务供业务使用。接口需要明确权限、刷新频率、数据新鲜度和责任人。', focus: 'serving', note: 'SQL、数据建模、业务口径和可观测性都是数据工程的基础能力。' },
        ],
      },
    ],
  },
];

const allWarehouseLessons = warehouseSections.flatMap(section => section.lessons.map(lesson => ({ ...lesson, sectionId: section.id, sectionTitle: section.title })));

function box(title, subtitle = '', id = '') {
  return `<div class="warehouse-node ${id ? `node-${id}` : ''}"><b>${title}</b>${subtitle ? `<span>${subtitle}</span>` : ''}</div>`;
}

function renderDiagram(type) {
  if (type === 'overview') return `<div class="warehouse-flow-diagram"><div class="diagram-group"><small>业务数据源</small><div class="warehouse-node-stack">${box('订单库', '交易记录', 'sources')}${box('用户库', '账户与属性', 'sources')}${box('业务日志', '行为事件', 'sources')}</div></div><i class="warehouse-connector">→</i><div class="warehouse-node node-process"><b>采集与加工</b><span>清洗 · 关联 · 汇总</span><small>数据链路</small></div><i class="warehouse-connector">→</i>${box('数据仓库', '统一口径 · 历史数据', 'warehouse')}<i class="warehouse-connector">→</i><div class="diagram-group"><small>数据使用方</small><div class="warehouse-node-stack">${box('经营报表', '指标分析', 'consumers')}${box('数据服务', '应用查询', 'consumers')}</div></div></div>`;
  if (type === 'workloads') return `<div class="warehouse-compare-diagram"><article class="workload-card node-oltp"><small>在线交易 · OLTP</small>${box('订单服务', '提交订单')}${box('业务数据库', '事务读写')}</article><div class="workload-bridge node-bridge"><span>数据同步与加工</span><i>→</i></div><article class="workload-card node-olap"><small>分析查询 · OLAP</small>${box('数据仓库', '历史明细与汇总')}${box('月销售分析', '地区 × 商品 × 时间')}</article></div>`;
  if (type === 'layers') return `<div class="layer-diagram"><div class="layer-source"><small>示例输入</small><b>订单明细</b><span>订单号 · 商品 · 金额 · 时间</span></div><div class="layer-stack"><div class="layer-card node-ods"><b>ODS</b><span>接入原始数据</span></div><div class="layer-arrow">清洗 · 规范化 ↓</div><div class="layer-card node-dwd"><b>DWD</b><span>标准明细记录</span></div><div class="layer-arrow">按主题汇总 ↓</div><div class="layer-card node-dws"><b>DWS</b><span>商品日销售汇总</span></div><div class="layer-arrow">按应用组织 ↓</div><div class="layer-card node-ads"><b>ADS</b><span>月销售报表数据</span></div></div><div class="layer-output">经营报表</div></div>`;
  if (type === 'star') return `<div class="star-model"><div class="dimension-card node-dimensions">日期维度<span>日期 · 月份 · 季度</span></div><div class="dimension-card node-dimensions">商品维度<span>商品 · 品类 · 品牌</span></div><div class="dimension-card node-dimensions">门店维度<span>门店 · 城市 · 区域</span></div><div class="dimension-card node-dimensions">用户维度<span>用户 · 会员等级</span></div><div class="fact-card node-fact"><b>销售事实</b><span>订单键 · 商品键 · 日期键</span><strong>数量 · 销售金额</strong></div><div class="star-caption node-joins">维度提供分析角度，事实表提供可汇总的业务度量</div></div>`;
  if (type === 'etl') return `<div class="etl-diagram"><div class="etl-lane"><small>ETL</small>${box('数据源', '业务库 / 日志', 'extract')}<i>→</i>${box('转换', '清洗与建模', 'transform')}<i>→</i>${box('目标仓库', '加载结果', 'load')}</div><div class="etl-lane elt-lane"><small>ELT</small>${box('数据源', '业务库 / 日志', 'extract')}<i>→</i>${box('目标仓库', '先加载原始数据', 'load')}<i>→</i>${box('平台内转换', '利用目标端计算', 'transform')}</div></div>`;
  if (type === 'batch-stream') return `<div class="processing-diagram"><div class="processing-lane node-batch"><b>批处理</b><span>一段时间内的数据</span><i>→</i><strong>定时计算</strong><i>→</i><em>日级汇总</em></div><div class="processing-lane node-stream"><b>流处理</b><span>持续到达的事件</span><i>→</i><strong>持续计算</strong><i>→</i><em>实时指标</em></div><div class="processing-output node-outputs">同一指标口径 · 时效不同 · 定期对账</div></div>`;
  if (type === 'quality') return `<div class="quality-diagram"><div class="quality-node node-checks"><b>数据产出</b><span>检查记录数与业务规则</span></div><i>→</i><div class="quality-node node-scheduler"><b>调度与依赖</b><span>等待上游就绪再运行</span></div><i>→</i><div class="quality-node node-recovery"><b>告警与恢复</b><span>幂等重试 · 分区补跑</span></div><div class="quality-status"><span>通过 ✓</span><span>失败 → 定位 → 重跑</span></div></div>`;
  return `<div class="java-pipeline"><div class="java-node node-producer"><b>Java 业务服务</b><span>可靠地产生事件</span></div><i>→</i><div class="java-node node-ingestion"><b>消息与采集</b><span>校验 · 去重 · 落地</span></div><i>→</i><div class="java-node node-warehouse"><b>数仓分层</b><span>明细 → 汇总</span></div><i>→</i><div class="java-node node-serving"><b>数据服务</b><span>API · 报表 · 指标</span></div><div class="java-caption">Java 工程能力贯穿数据链路的接入、可靠性与服务化</div></div>`;
}

function renderDataWarehouse(state) {
  const lesson = allWarehouseLessons.find(item => item.id === state.warehouseLessonId) ?? allWarehouseLessons[0];
  const stepIndex = Math.max(0, Math.min(lesson.steps.length - 1, state.warehouseStepIndex ?? 0));
  const step = lesson.steps[stepIndex];
  const lessonCount = allWarehouseLessons.length;
  const diagram = renderDiagram(lesson.diagram).replaceAll(`node-${step.focus}`, `node-${step.focus} is-focused`);
  const lessonNav = warehouseSections.map(section => `<section class="warehouse-course-section"><button class="warehouse-course-heading" data-action="toggle-warehouse-section" data-section-id="${section.id}" aria-expanded="${state.expandedWarehouseSectionIds?.includes(section.id) ?? section.id === lesson.sectionId}"><span>${esc(section.title)}</span><small>${section.lessons.length}</small></button><div class="warehouse-course-lessons" ${state.expandedWarehouseSectionIds?.includes(section.id) ?? section.id === lesson.sectionId ? '' : 'hidden'}>${section.lessons.map(item => `<button class="warehouse-lesson-link ${item.id === lesson.id ? 'is-current' : ''}" data-action="select-warehouse-lesson" data-lesson-id="${item.id}" ${item.id === lesson.id ? 'aria-current="page"' : ''}><span>${esc(item.title)}</span><small>${esc(item.level)}</small></button>`).join('')}</div></section>`).join('');
  return `${renderHeader(true)}<main class="warehouse-shell">
    <aside class="warehouse-course-nav" aria-label="数仓课程目录"><div class="warehouse-nav-title"><span class="warehouse-nav-mark">DW</span><div><small>JAVA 技术专栏</small><h2>数据仓库</h2></div></div><p class="warehouse-nav-intro">从基础概念到工程实践</p><div class="warehouse-nav-count">课程目录 <span>${lessonCount} 课</span></div><nav>${lessonNav}</nav><div class="warehouse-nav-foot">基础概念 · 图解步骤 · 工程实践</div></aside>
    <section class="warehouse-center" aria-label="课程图解"><div class="warehouse-breadcrumb"><button data-action="home">首页</button><i>/</i><span>数据仓库</span><i>/</i><b>${esc(lesson.sectionTitle)}</b></div><header class="warehouse-lesson-heading"><div><p class="eyebrow">${esc(lesson.level)} <span class="title-dash">—</span> ${esc(lesson.time)}</p><h1>${esc(lesson.title)}</h1><p>${esc(lesson.summary)}</p></div><span class="warehouse-lesson-count">${allWarehouseLessons.indexOf(lesson) + 1} / ${lessonCount} 课</span></header><div class="warehouse-diagram-card"><div class="warehouse-diagram-topline"><span><i></i> 知识图解</span><span>步骤 ${stepIndex + 1} / ${lesson.steps.length}</span></div><div class="warehouse-diagram-stage">${diagram}</div><div class="warehouse-diagram-legend"><span><i></i> 数据流向</span><span><i></i> 当前讲解</span><span><i></i> 数据处理</span></div></div><div class="warehouse-step-track"><div class="warehouse-track-heading"><b>本课内容</b><span>第 ${stepIndex + 1} 步，共 ${lesson.steps.length} 步</span></div><div class="warehouse-step-items">${lesson.steps.map((item, index) => `<button class="warehouse-step-item ${index === stepIndex ? 'is-current' : ''} ${index < stepIndex ? 'is-past' : ''}" data-action="warehouse-step" data-step-index="${index}" ${index === stepIndex ? 'aria-current="step"' : ''}><i>${index + 1}</i><span>${esc(item.title)}</span></button>`).join('')}</div></div></section>
    <aside class="warehouse-explainer" aria-label="当前步骤讲解"><article class="warehouse-explanation-card"><div class="warehouse-explanation-topline"><span>第 ${stepIndex + 1} / ${lesson.steps.length} 步</span><b>${esc(lesson.level)}</b></div><h2>${esc(step.title)}</h2><p class="warehouse-explanation-copy">${esc(step.explanation)}</p><div class="warehouse-example-note"><span>例子与提示</span><p>${esc(step.note)}</p></div><div class="warehouse-step-navigation"><button data-action="warehouse-previous" ${stepIndex === 0 ? 'disabled' : ''}>${icon('back', 15)} 上一步</button><button class="warehouse-next-button" data-action="warehouse-next" ${stepIndex === lesson.steps.length - 1 ? 'disabled' : ''}>下一步 ${icon('arrow', 15)}</button></div></article><article class="warehouse-learning-card"><b>本课要点</b><p>${esc(lesson.summary)}</p><span>理解流程后，再看具体工具和实现方式。</span></article><button class="warehouse-home-link" data-action="home">${icon('back', 15)} 回到学习首页</button></aside>
  </main>`;
}

export { renderDataWarehouse, warehouseSections, allWarehouseLessons };
