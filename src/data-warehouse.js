import { renderHeader, icon, escapeHtml as esc } from './home.js';

const warehouseSections = [
  {
    id: 'foundation',
    title: '01. 基础',
    lessons: [
      {
        id: 'warehouse-purpose', title: '认识数据仓库', level: '入门', time: '6 分钟',
        summary: '从业务系统到分析报表，认识数据仓库的位置和作用。', diagram: 'overview',
        steps: [
          { title: '业务系统记录日常变化', explanation: '订单、用户和库存系统优先保障在线业务。它们各自保存自己的数据，字段和更新节奏也不相同。', focus: 'sources', note: '例子：订单系统保存每笔订单及其状态变化。' },
          { title: '把数据整理到统一环境', explanation: '数据仓库接入不同来源的数据，保留来源和时间信息，再按约定的业务口径清洗、关联和组织。', focus: 'warehouse', note: '分析数据通常会保留历史，便于观察变化趋势。' },
          { title: '为分析和应用提供数据', explanation: '报表、指标平台和推荐等分析应用读取整理后的数据，避免每个使用者都直接拼接多个业务库。', focus: 'consumers', note: '先统一指标定义，才能让不同报表得到可比较的结果。' },
        ],
      },
      {
        id: 'oltp-olap', title: '业务库与分析库', level: '入门', time: '5 分钟',
        summary: '用一次下单和一次月度分析，区分两类系统的工作目标。', diagram: 'workloads',
        steps: [
          { title: '在线交易处理一笔操作', explanation: '用户提交订单时，业务库需要快速写入并保证事务正确，常见操作是按主键读取或更新少量记录。', focus: 'oltp', note: '典型负载：小范围读写、并发事务、低延迟。' },
          { title: '分析查询扫描一段历史', explanation: '计算月销售额需要读取一段时间内的大量订单，并按地区、商品等维度聚合。', focus: 'olap', note: '典型负载：批量读取、聚合计算、跨主题关联。' },
          { title: '用数据链路隔离工作负载', explanation: '把分析数据加工后提供给分析系统，可以减少复杂报表对在线交易库的资源竞争。', focus: 'bridge', note: '同步延迟、口径一致性和数据新鲜度需要按业务目标权衡。' },
        ],
      },
    ],
  },
  {
    id: 'modeling',
    title: '02. 分层与建模',
    lessons: [
      {
        id: 'warehouse-layers', title: '数仓分层', level: '核心概念', time: '8 分钟',
        summary: '沿着一笔订单，从原始接入走到报表应用。', diagram: 'layers',
        steps: [
          { title: 'ODS 保存来源数据', explanation: 'ODS 通常承接业务库、日志或外部数据的原始副本。保留来源字段和采集时间，有助于追溯与重放。', focus: 'ods', note: 'ODS 的具体定义和保留周期由团队规范决定。' },
          { title: 'DWD 形成规范明细', explanation: 'DWD 对明细数据做清洗、去重和字段标准化，让下游使用稳定、可理解的记录。', focus: 'dwd', note: '例如统一订单状态编码，明确金额字段的单位。' },
          { title: 'DWS 汇总后交给 ADS', explanation: 'DWS 沉淀可复用的主题汇总，ADS 则面向具体报表或应用整理所需结果。', focus: 'dws', note: '分层用于管理加工职责，层数和命名不必机械照搬。' },
        ],
      },
      {
        id: 'dimensional-model', title: '事实表与维度表', level: '建模', time: '7 分钟',
        summary: '把“发生了什么”和“从什么角度看”组织成可分析的数据模型。', diagram: 'star',
        steps: [
          { title: '事实表记录业务事件', explanation: '销售事实表一行可以代表一条订单明细，并记录数量、金额等可度量的数值，以及关联维度的键。', focus: 'fact', note: '先定义事实表的粒度，例如“一行是一件商品的一笔订单明细”。' },
          { title: '维度表描述分析角度', explanation: '商品、用户、门店和日期等维度补充事件的上下文，方便按品类、地区、日期筛选和分组。', focus: 'dimensions', note: '维度字段要有稳定的业务含义和维护规则。' },
          { title: '通过键关联并计算指标', explanation: '查询把事实与维度关联，再按业务口径汇总金额、订单数等指标。模型让常见分析路径更清楚。', focus: 'joins', note: '不同指标可能有不同粒度，汇总前要确认关联不会放大数据。' },
        ],
      },
    ],
  },
  {
    id: 'processing',
    title: '03. 数据加工',
    lessons: [
      {
        id: 'etl-elt', title: 'ETL 与 ELT', level: '数据加工', time: '6 分钟',
        summary: '比较转换发生的位置，理解两种常见的数据装载方式。', diagram: 'etl',
        steps: [
          { title: '抽取需要的数据', explanation: '从数据库、日志、文件或接口取得数据。增量抽取通常需要可靠的游标、更新时间或变更日志。', focus: 'extract', note: '明确全量与增量边界，并记录每批数据的处理状态。' },
          { title: '清洗并转换口径', explanation: '去重、补齐字段、处理异常值并形成统一口径。ETL 在写入目标前完成转换。', focus: 'transform', note: '转换逻辑应可重跑，重复执行不会造成重复数据。' },
          { title: '加载并供下游使用', explanation: 'ELT 先把原始数据加载到目标平台，再利用平台的计算能力完成转换。两种方式可以按链路和平台能力组合。', focus: 'load', note: '选型关注数据量、计算资源、时效和治理要求。' },
        ],
      },
      {
        id: 'batch-stream', title: '批处理与流处理', level: '扩展', time: '7 分钟',
        summary: '对比定时处理和持续处理，选择合适的数据时效。', diagram: 'batch-stream',
        steps: [
          { title: '批处理按窗口集中计算', explanation: '批任务在固定时间读取一段数据并完成计算，适合日结、历史回填和对分钟级延迟不敏感的指标。', focus: 'batch', note: '关注任务耗时、数据分区、重跑范围和依赖关系。' },
          { title: '流处理持续计算事件', explanation: '流任务持续消费新事件，适合需要更快反馈的场景。事件时间、乱序、重复和迟到数据都需要明确处理方式。', focus: 'stream', note: '低延迟会带来持续运行和状态管理的复杂度。' },
          { title: '让两条链路满足不同目标', explanation: '同一业务可以用流处理支持实时看板，也用批处理生成可靠的日级汇总。两边应约定指标口径并校验差异。', focus: 'outputs', note: '实时与离线结果对账，是常见的数据质量措施。' },
        ],
      },
    ],
  },
  {
    id: 'engineering',
    title: '04. 工程实践',
    lessons: [
      {
        id: 'data-quality', title: '质量、调度与重跑', level: '可靠性', time: '7 分钟',
        summary: '让数据任务可观察、可恢复，并及时发现结果异常。', diagram: 'quality',
        steps: [
          { title: '在关键边界做质量检查', explanation: '检查记录数、主键重复、空值比例、金额范围和上下游总量变化。阈值要结合业务波动设定。', focus: 'checks', note: '质量规则要能定位到数据集、分区和失败原因。' },
          { title: '用依赖关系安排任务', explanation: '调度系统根据数据依赖启动任务，并记录开始时间、输入分区、运行状态和产出位置。', focus: 'scheduler', note: '依赖表达数据就绪条件，避免只依赖固定时间。' },
          { title: '安全重试并补跑缺失数据', explanation: '失败后先判断输入是否齐全，再按幂等设计重试或补跑。告警需要携带任务、分区和错误上下文。', focus: 'recovery', note: '发布前后都要考虑重复执行和部分成功的恢复路径。' },
        ],
      },
      {
        id: 'java-role', title: 'Java 开发者的切入点', level: '实践', time: '6 分钟',
        summary: '从业务系统、消息接入到数据服务，梳理 Java 工程能力如何落到数仓链路。', diagram: 'java',
        steps: [
          { title: '从业务数据可靠地产生事件', explanation: 'Java 服务可以通过事务消息、变更数据捕获或可靠事件投递，减少业务提交成功而数据事件丢失的风险。', focus: 'producer', note: '先保证事件语义、主键、事件时间和重试策略明确。' },
          { title: '构建接入和校验服务', explanation: 'Java 程序可实现接口采集、格式校验、数据落地和任务编排集成。处理逻辑要支持限流、超时、重试和幂等。', focus: 'ingestion', note: '不同团队会使用不同的消息、计算和调度平台。' },
          { title: '为下游提供稳定的数据接口', explanation: '加工后的数据可以通过查询 API、导出任务或指标服务供业务使用。接口需要明确权限、刷新频率和数据责任人。', focus: 'serving', note: 'SQL、数据建模和业务口径仍是数据工程的基础能力。' },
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
  return `<div class="java-pipeline"><div class="java-node node-producer"><b>Java 业务服务</b><span>可靠地产生事件</span></div><i>→</i><div class="java-node node-ingestion"><b>消息与采集</b><span>校验 · 去重 · 落地</span></div><i>→</i><div class="java-node java-warehouse"><b>数仓分层</b><span>明细 → 汇总</span></div><i>→</i><div class="java-node node-serving"><b>数据服务</b><span>API · 报表 · 指标</span></div><div class="java-caption">Java 工程能力贯穿数据链路的接入、可靠性与服务化</div></div>`;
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
