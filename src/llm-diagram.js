import { escapeHtml as esc } from './home.js';

function stageFrame(mode, stepIndex, focus, svgContent, readout, legend) {
  return `<div class="llm-stage llm-stage-${mode} node-${focus} is-focused" data-step="${stepIndex}">
    <div class="llm-svg-box">${svgContent}</div>
    ${readout ? `<div class="llm-readout"><span>当前演算</span><b>${esc(readout)}</b></div>` : ''}
    ${legend ? `<div class="llm-stage-hint">${esc(legend)}</div>` : ''}
  </div>`;
}

function renderTokenStage(step) {
  const tokens = [
    { text: '充电', id: '4120', x: 105, vec: '[0.21, 0.84, …]', pos: 0 },
    { text: '订单', id: '1842', x: 225, vec: '[0.76, 0.31, …]', pos: 1 },
    { text: '超时', id: '9021', x: 345, vec: '[-0.45, 0.62, …]', pos: 2 },
    { text: '退款', id: '5310', x: 465, vec: '[0.69, -0.18, …]', pos: 3 },
  ];

  let body = '';
  let readout = '';
  let hint = '';

  if (step === 0) {
    readout = '原始输入："充电订单超时退款" → GPU 无法对汉字直接做矩阵乘法';
    hint = '模型入口面对的是一整串字符，必须先拆解并编号。';
    body = `
      <g class="anim-pop" style="--d:0ms">
        <rect x="110" y="76" width="350" height="72" rx="16" class="svg-card-active"/>
        <text x="285" y="106" text-anchor="middle" class="svg-eyebrow">原始字符串（UTF-8）</text>
        <text x="285" y="132" text-anchor="middle" class="svg-title-lg">“ 充电订单超时退款 ”</text>
      </g>
      <g class="anim-pop" style="--d:220ms">
        <path d="M 285 148 L 285 186" class="svg-beam svg-beam-muted anim-draw"/>
        <rect x="155" y="190" width="260" height="44" rx="22" class="svg-pill-warn"/>
        <text x="285" y="217" text-anchor="middle" class="svg-pill-text-warn">神经网络只认浮点数，不认字符串</text>
      </g>`;
  } else if (step === 1) {
    readout = 'BPE 分词器切分为 4 个 Token → 查词表得整数 ID [4120, 1842, 9021, 5310]';
    hint = 'API 计费和上下文长度限制都以切分后的 Token 数量为准。';
    body = `
      <g class="svg-dim">
        <rect x="145" y="18" width="280" height="36" rx="10" class="svg-card-muted"/>
        <text x="285" y="41" text-anchor="middle" class="svg-sub">原句：充电订单超时退款</text>
      </g>
      ${tokens.map((t, i) => `
        <g class="anim-pop" style="--d:${i * 110}ms">
          <path d="M ${200 + i * 56} 54 L ${t.x} 92" class="svg-beam svg-beam-accent anim-draw"/>
          <rect x="${t.x - 46}" y="94" width="92" height="58" rx="12" class="svg-card-active"/>
          <text x="${t.x}" y="121" text-anchor="middle" class="svg-title">${t.text}</text>
          <text x="${t.x}" y="140" text-anchor="middle" class="svg-mono-sm">Token #${i}</text>
        </g>
        <g class="anim-pop" style="--d:${320 + i * 90}ms">
          <path d="M ${t.x} 152 L ${t.x} 182" class="svg-beam svg-beam-indigo anim-draw"/>
          <rect x="${t.x - 36}" y="184" width="72" height="34" rx="9" class="svg-badge-indigo"/>
          <text x="${t.x}" y="206" text-anchor="middle" class="svg-badge-text">${t.id}</text>
        </g>`).join('')}`;
  } else if (step === 2) {
    readout = '查 Embedding 矩阵：每个 ID 变成几千维语义坐标，相近词在空间里靠得很近';
    hint = '右侧示意 2D 语义空间：“订单”和“账单”距离仅 0.12，远离“雨伞”。';
    body = `
      <g>
        ${tokens.map((t, i) => `
          <g class="${i === 1 ? 'anim-pop' : 'svg-dim'}" style="--d:${i * 70}ms">
            <rect x="28" y="${26 + i * 54}" width="66" height="40" rx="10" class="${i === 1 ? 'svg-card-active' : 'svg-card-muted'}"/>
            <text x="61" y="${44 + i * 54}" text-anchor="middle" class="svg-bold-sm">${t.text}</text>
            <text x="61" y="${59 + i * 54}" text-anchor="middle" class="svg-mono-xs">${t.id}</text>
            <path d="M 94 ${46 + i * 54} L 136 ${46 + i * 54}" class="svg-beam ${i === 1 ? 'svg-beam-accent anim-draw' : 'svg-beam-muted'}"/>
            <rect x="138" y="${28 + i * 54}" width="142" height="36" rx="9" class="${i === 1 ? 'svg-badge-coral' : 'svg-card-muted'}"/>
            <text x="209" y="${51 + i * 54}" text-anchor="middle" class="${i === 1 ? 'svg-mono-coral' : 'svg-mono-xs'}">${t.vec}</text>
          </g>`).join('')}
      </g>
      <g class="anim-pop" style="--d:240ms">
        <rect x="314" y="24" width="234" height="210" rx="14" class="svg-panel"/>
        <text x="431" y="47" text-anchor="middle" class="svg-eyebrow">高维语义空间（二维投影示意）</text>
        <line x1="336" y1="208" x2="528" y2="208" class="svg-axis"/>
        <line x1="336" y1="62" x2="336" y2="208" class="svg-axis"/>
        <line x1="396" y1="104" x2="432" y2="122" class="svg-beam svg-beam-accent anim-draw"/>
        <text x="430" y="96" class="svg-mono-coral">距离 0.12（相近）</text>
        <line x1="396" y1="104" x2="496" y2="182" class="svg-beam svg-beam-dashed"/>
        <text x="466" y="156" class="svg-mono-xs">0.89（无关）</text>
        <circle cx="396" cy="104" r="7" class="svg-dot-coral"/>
        <text x="382" y="96" text-anchor="end" class="svg-bold-sm">订单</text>
        <circle cx="432" cy="122" r="6" class="svg-dot-indigo"/>
        <text x="444" y="126" class="svg-bold-sm">账单</text>
        <circle cx="378" cy="138" r="5" class="svg-dot-indigo"/>
        <text x="388" y="142" class="svg-sub-xs">退款</text>
        <circle cx="496" cy="182" r="5" class="svg-dot-muted"/>
        <text x="506" y="186" class="svg-sub-xs">雨伞</text>
      </g>`;
  } else {
    readout = '叠加位置编码（RoPE）：最终输入 = 语义向量 + 位置序号，模型能分清谁是主语';
    hint = '同样五个词换个顺序含义相反，位置编码让 Transformer 记住先后顺序。';
    body = `
      ${tokens.map((t, i) => `
        <g class="anim-pop" style="--d:${i * 90}ms">
          <rect x="${t.x - 48}" y="26" width="96" height="54" rx="11" class="svg-card-muted"/>
          <text x="${t.x}" y="50" text-anchor="middle" class="svg-bold-sm">${t.text}</text>
          <text x="${t.x}" y="68" text-anchor="middle" class="svg-mono-xs">${t.vec}</text>
          <text x="${t.x}" y="99" text-anchor="middle" class="svg-plus">+</text>
          <rect x="${t.x - 40}" y="108" width="80" height="32" rx="16" class="svg-badge-coral"/>
          <text x="${t.x}" y="129" text-anchor="middle" class="svg-mono-coral">Pos = ${t.pos}</text>
          <path d="M ${t.x} 140 L ${t.x} 168" class="svg-beam svg-beam-accent anim-draw"/>
          <rect x="${t.x - 48}" y="170" width="96" height="48" rx="12" class="svg-card-active"/>
          <text x="${t.x}" y="191" text-anchor="middle" class="svg-bold-sm">${t.text} @${t.pos}</text>
          <text x="${t.x}" y="208" text-anchor="middle" class="svg-sub-xs">送入注意力层</text>
        </g>`).join('')}`;
  }

  return stageFrame('token', step, ['raw', 'tokenizer', 'embedding', 'position'][step] ?? 'raw', `<svg viewBox="0 0 570 250" class="llm-svg" role="img" aria-label="Token与向量分步演算图">${body}</svg>`, readout, hint);
}

function renderAttentionStage(step) {
  const words = [
    { text: '2号桩', role: '设备实体', x: 74, score: '+4.2', weight: 76, k: 'K: 设备/主语', v: 'V: 2号充电桩' },
    { text: '离线', role: '异常状态', x: 184, score: '+2.0', weight: 16, k: 'K: 故障状态', v: 'V: 已断网离线' },
    { text: '了', role: '语气虚词', x: 294, score: '-0.5', weight: 2, k: 'K: 助词', v: 'V: 完成态' },
    { text: '它', role: '待解代词', x: 404, score: '+0.8', weight: 6, k: 'K: 代词自身', v: 'V: 通用代词' },
    { text: '需重启', role: '后续词', x: 514, score: 'Mask', weight: 0, k: '🔒 不可见', v: '🔒 遮挡' },
  ];

  let body = '';
  let readout = '';
  let hint = '';

  const wordCards = (y, highlightIdx = 3, dimOthers = false) => words.map((w, i) => {
    const isTarget = i === highlightIdx;
    const isMasked = i === 4 && step >= 2;
    const cls = isTarget ? 'svg-card-coral' : isMasked ? 'svg-card-masked' : dimOthers ? 'svg-card-muted svg-dim' : 'svg-card-indigo';
    return `<g>
      <rect x="${w.x - 45}" y="${y}" width="90" height="46" rx="11" class="${cls}"/>
      <text x="${w.x}" y="${y + 22}" text-anchor="middle" class="${isTarget ? 'svg-title-coral' : 'svg-bold-sm'}">${w.text}</text>
      <text x="${w.x}" y="${y + 38}" text-anchor="middle" class="svg-sub-xs">${isMasked ? '🔒 后文遮挡' : w.role}</text>
    </g>`;
  }).join('');

  if (step === 0) {
    readout = '痛点：刚查表得到的 "它" = [0.1, 0.2] 只是通用代词，不知道指代谁';
    hint = '自注意力的目标：让 "它" 主动去前文里找最相关的词，把它们的特征融合进来。';
    body = `
      ${wordCards(56, 3, true)}
      <g class="anim-pop" style="--d:120ms">
        <path d="M 404 102 L 404 142" class="svg-beam svg-beam-accent anim-draw"/>
        <rect x="242" y="144" width="320" height="74" rx="14" class="svg-card-coral"/>
        <text x="402" y="170" text-anchor="middle" class="svg-title-coral">“它” 现在是个空壳向量 [0.1, 0.2]</text>
        <text x="402" y="193" text-anchor="middle" class="svg-sub">指“2号桩”还是“电池”？单看这个词根本不知道！</text>
      </g>
      <g class="anim-pop" style="--d:280ms">
        <path d="M 358 79 Q 238 14 74 52" fill="none" class="svg-beam svg-beam-dashed anim-draw"/>
        <rect x="166" y="12" width="144" height="26" rx="13" class="svg-pill-warn"/>
        <text x="238" y="29" text-anchor="middle" class="svg-pill-text-warn">需要回头关联前文</text>
      </g>`;
  } else if (step === 1) {
    readout = 'Q/K/V 拆解："它" 拿出查询条件 Q，去对照前文每个词的标签 K，准备搬运内容 V';
    hint = '类比 Java Map/DB 查询：Query 是检索条件，Key 是索引标签，Value 是要取回的数据。';
    body = `
      ${wordCards(16, 3, false)}
      <g class="anim-pop" style="--d:80ms">
        <path d="M 404 62 L 404 92" class="svg-beam svg-beam-accent anim-draw"/>
        <rect x="342" y="94" width="124" height="52" rx="12" class="svg-card-coral"/>
        <text x="404" y="116" text-anchor="middle" class="svg-title-coral">Query (Q)</text>
        <text x="404" y="135" text-anchor="middle" class="svg-sub-xs">“我在找设备主语”</text>
      </g>
      ${words.slice(0, 3).map((w, i) => `
        <g class="anim-pop" style="--d:${180 + i * 100}ms">
          <path d="M ${w.x} 62 L ${w.x} 92" class="svg-beam svg-beam-indigo anim-draw"/>
          <rect x="${w.x - 46}" y="94" width="92" height="36" rx="9" class="svg-badge-indigo"/>
          <text x="${w.x}" y="116" text-anchor="middle" class="svg-badge-text-sm">${w.k}</text>
          <rect x="${w.x - 46}" y="138" width="92" height="36" rx="9" class="svg-card-muted"/>
          <text x="${w.x}" y="160" text-anchor="middle" class="svg-sub-xs">${w.v}</text>
        </g>`).join('')}
      <g class="anim-pop" style="--d:460ms">
        <rect x="70" y="196" width="440" height="36" rx="10" class="svg-panel"/>
        <text x="290" y="219" text-anchor="middle" class="svg-sub">每个词都由同一组矩阵投影出 Q / K / V：用 Q 找 K，命中后把 V 搬回来</text>
      </g>`;
  } else if (step === 2) {
    readout = 'Q · Kᵀ 两两打分："它" 与 "2号桩" 拿最高分 +4.2；后文 "需重启" 被 Mask 遮挡';
    hint = '线的粗细代表相关性打分高低；生成式模型用因果掩码遮住后面的词防止偷看答案。';
    body = `
      ${wordCards(136, 3, false)}
      ${[
        { to: 0, h: 98, cls: 'svg-beam-coral-thick', pill: 'svg-badge-coral', txt: 'svg-mono-coral', score: '+4.2（最相关）' },
        { to: 1, h: 68, cls: 'svg-beam-indigo', pill: 'svg-badge-indigo', txt: 'svg-badge-text-sm', score: '+2.0' },
        { to: 2, h: 42, cls: 'svg-beam-dashed', pill: 'svg-card-muted', txt: 'svg-mono-xs', score: '-0.5' },
      ].map((b, idx) => {
        const tx = words[b.to].x;
        const midX = (404 + tx) / 2;
        const cy = 136 - b.h;
        return `<g class="anim-pop" style="--d:${idx * 140}ms">
          <path d="M 404 134 Q ${midX} ${cy - 22} ${tx} 134" fill="none" class="svg-beam ${b.cls} anim-draw"/>
          <rect x="${midX - (idx === 0 ? 52 : 24)}" y="${cy - 8}" width="${idx === 0 ? 104 : 48}" height="24" rx="12" class="${b.pill}"/>
          <text x="${midX}" y="${cy + 8}" text-anchor="middle" class="${b.txt}">${b.score}</text>
        </g>`;
      }).join('')}
      <g class="anim-pop" style="--d:380ms">
        <path d="M 404 182 Q 459 224 514 182" fill="none" class="svg-beam svg-beam-dashed"/>
        <rect x="406" y="198" width="160" height="26" rx="13" class="svg-pill-warn"/>
        <text x="486" y="215" text-anchor="middle" class="svg-pill-text-warn">Mask = −∞（禁看后文）</text>
      </g>`;
  } else if (step === 3) {
    readout = 'Softmax([+4.2, +2.0, -0.5, +0.8]) → [76%, 16%, 2%, 6%]（总和 = 100%）';
    hint = 'Softmax 把原始打分压成百分比权重：高分被放大，无关词趋近于 0。';
    const bars = [
      { label: '2号桩', score: '+4.2', pct: 76, w: 228, hi: true },
      { label: '离线', score: '+2.0', pct: 16, w: 56, hi: false },
      { label: '它（自身）', score: '+0.8', pct: 6, w: 26, hi: false },
      { label: '了', score: '-0.5', pct: 2, w: 12, hi: false },
    ];
    body = `
      <rect x="28" y="18" width="522" height="214" rx="16" class="svg-panel"/>
      <text x="52" y="46" class="svg-eyebrow">原打分 Q·K</text>
      <text x="200" y="46" class="svg-eyebrow">Softmax 归一化后的注意力权重（决定从每个词借多少特征）</text>
      ${bars.map((b, i) => `
        <g class="anim-pop" style="--d:${i * 100}ms">
          <text x="52" y="${84 + i * 38}" class="${b.hi ? 'svg-title-coral' : 'svg-bold-sm'}">${b.label}</text>
          <rect x="132" y="${67 + i * 38}" width="48" height="24" rx="7" class="${b.hi ? 'svg-badge-coral' : 'svg-card-muted'}"/>
          <text x="156" y="${83 + i * 38}" text-anchor="middle" class="${b.hi ? 'svg-mono-coral' : 'svg-mono-xs'}">${b.score}</text>
          <text x="190" y="${84 + i * 38}" class="svg-sub-xs">→</text>
          <rect x="210" y="${68 + i * 38}" width="268" height="22" rx="11" class="svg-bar-track"/>
          <rect x="210" y="${68 + i * 38}" width="${b.w}" height="22" rx="11" class="${b.hi ? 'svg-bar-coral' : 'svg-bar-indigo'} anim-grow"/>
          <text x="526" y="${84 + i * 38}" text-anchor="end" class="${b.hi ? 'svg-mono-coral' : 'svg-bold-sm'}">${b.pct}%</text>
        </g>`).join('')}`;
  } else {
    readout = '新 "它" = 76%·V(2号桩) + 16%·V(离线) + 6%·V(它) + 2%·V(了) ≈「离线的 2号桩」';
    hint = '按权重把各词 Value 倒入同一容器融合，再送入 FFN 层提炼知识，多层堆叠后就懂了整句话。';
    body = `
      ${words.slice(0, 4).map((w, i) => `
        <g class="anim-pop" style="--d:${i * 80}ms">
          <rect x="${w.x - 45}" y="16" width="90" height="48" rx="10" class="${i === 0 ? 'svg-card-coral' : 'svg-card-indigo'}"/>
          <text x="${w.x}" y="37" text-anchor="middle" class="${i === 0 ? 'svg-title-coral' : 'svg-bold-sm'}">${w.v}</text>
          <text x="${w.x}" y="54" text-anchor="middle" class="${i === 0 ? 'svg-mono-coral' : 'svg-mono-xs'}">权重 ${w.weight}%</text>
          <path d="M ${w.x} 64 C ${w.x} 102, 285 96, 285 130" fill="none" class="svg-beam ${i === 0 ? 'svg-beam-coral-thick' : i === 1 ? 'svg-beam-indigo' : 'svg-beam-dashed'} anim-draw"/>
        </g>`).join('')}
      <g class="anim-pop" style="--d:320ms">
        <rect x="86" y="132" width="398" height="96" rx="16" class="svg-card-active"/>
        <text x="285" y="156" text-anchor="middle" class="svg-eyebrow">融合后的新向量（准备送入 FFN 前馈层继续加工）</text>
        <rect x="114" y="168" width="256" height="26" rx="6" class="svg-bar-coral anim-grow"/>
        <text x="242" y="185" text-anchor="middle" class="svg-bar-label">76% 2号桩</text>
        <rect x="372" y="168" width="56" height="26" rx="6" class="svg-bar-indigo anim-grow"/>
        <text x="400" y="185" text-anchor="middle" class="svg-bar-label">16% 离线</text>
        <rect x="430" y="168" width="26" height="26" rx="6" class="svg-bar-muted"/>
        <text x="285" y="216" text-anchor="middle" class="svg-title-coral">“它” 已进化为 → 「离线的 2号充电桩」</text>
      </g>`;
  }

  return stageFrame('attention', step, ['qkv', 'scores', 'weights', 'context', 'ffn'][step] ?? 'qkv', `<svg viewBox="0 0 580 245" class="llm-svg" role="img" aria-label="自注意力分步演算图">${body}</svg>`, readout, hint);
}

function renderGenerationStage(step) {
  const cands = [
    { word: '退款', logit: '6.4', pct: 62, w: 186, keep: true, picked: true },
    { word: '取消', logit: '5.3', pct: 21, w: 68, keep: true, picked: false },
    { word: '重试', logit: '4.5', pct: 9, w: 34, keep: true, picked: false },
    { word: '香蕉', logit: '-3.2', pct: 0.01, w: 4, keep: false, picked: false },
  ];
  let body = '';
  let readout = '';
  let hint = '';

  if (step === 0) {
    readout = '输入 "订单超时将自动" → 最后一层对词表 15 万个候选词打出原始分数（Logits）';
    hint = '大模型每轮只做一件事：根据前文，给词表里所有候选下一个词打分。';
    body = `
      <rect x="26" y="76" width="166" height="78" rx="14" class="svg-card-indigo"/>
      <text x="109" y="104" text-anchor="middle" class="svg-eyebrow">当前上下文</text>
      <text x="109" y="130" text-anchor="middle" class="svg-bold-sm">订单超时将自动 ___</text>
      <path d="M 192 115 L 246 115" class="svg-beam svg-beam-accent anim-draw"/>
      <rect x="250" y="24" width="294" height="196" rx="15" class="svg-panel"/>
      <text x="397" y="48" text-anchor="middle" class="svg-eyebrow">全词表打分（Logits · 共 150,000 词）</text>
      ${cands.map((c, i) => `
        <g class="anim-pop" style="--d:${i * 100}ms">
          <text x="274" y="${84 + i * 36}" class="${c.picked ? 'svg-title-coral' : 'svg-bold-sm'}">${c.word}</text>
          <rect x="336" y="${68 + i * 36}" width="184" height="24" rx="8" class="${c.picked ? 'svg-badge-coral' : 'svg-card-muted'}"/>
          <text x="428" y="${84 + i * 36}" text-anchor="middle" class="${c.picked ? 'svg-mono-coral' : 'svg-mono-xs'}">Logit = ${c.logit}</text>
        </g>`).join('')}`;
  } else if (step === 1) {
    readout = 'Softmax + Temperature：把 Logits 压成概率分布（温度越低越稳，越高越发散）';
    hint = '写代码或输出 JSON 时常设 Temperature = 0~0.2，让最高概率词稳定胜出。';
    body = `
      <rect x="30" y="20" width="510" height="206" rx="16" class="svg-panel"/>
      <text x="54" y="48" class="svg-eyebrow">候选词概率分布（Temperature = 0.7）</text>
      <rect x="378" y="30" width="142" height="26" rx="13" class="svg-badge-indigo"/>
      <text x="449" y="47" text-anchor="middle" class="svg-badge-text-sm">低温保守 ↔ 高温发散</text>
      ${cands.map((c, i) => `
        <g class="anim-pop" style="--d:${i * 100}ms">
          <text x="54" y="${88 + i * 36}" class="${c.picked ? 'svg-title-coral' : 'svg-bold-sm'}">${c.word}</text>
          <rect x="116" y="${72 + i * 36}" width="310" height="22" rx="11" class="svg-bar-track"/>
          <rect x="116" y="${72 + i * 36}" width="${Math.round(c.w * 1.4)}" height="22" rx="11" class="${c.picked ? 'svg-bar-coral' : 'svg-bar-indigo'} anim-grow"/>
          <text x="512" y="${88 + i * 36}" text-anchor="end" class="${c.picked ? 'svg-mono-coral' : 'svg-bold-sm'}">${c.pct}%</text>
        </g>`).join('')}`;
  } else if (step === 2) {
    readout = 'Top-P = 90% 截断：只保留前 3 个高概率词进入抽样池，淘汰离谱词，最终抽中「退款」';
    hint = '因为是在合格候选池里按概率抽样，同一个问题问两次措辞会略有不同。';
    body = `
      <rect x="28" y="20" width="514" height="206" rx="16" class="svg-panel"/>
      <rect x="44" y="54" width="482" height="114" rx="12" class="svg-pool-box"/>
      <text x="58" y="44" class="svg-eyebrow">Top-P 候选池（累计概率 = 92% · 淘汰长尾乱码）</text>
      ${cands.map((c, i) => `
        <g class="anim-pop ${c.keep ? '' : 'svg-dim'}" style="--d:${i * 90}ms">
          <text x="64" y="${84 + i * 35}" class="${c.picked ? 'svg-title-coral' : 'svg-bold-sm'}">${c.word}</text>
          <rect x="128" y="${68 + i * 35}" width="240" height="20" rx="10" class="svg-bar-track"/>
          <rect x="128" y="${68 + i * 35}" width="${c.w}" height="20" rx="10" class="${c.picked ? 'svg-bar-coral' : c.keep ? 'svg-bar-indigo' : 'svg-bar-muted'} anim-grow"/>
          <text x="498" y="${83 + i * 35}" text-anchor="end" class="${c.picked ? 'svg-mono-coral' : 'svg-sub-xs'}">${c.picked ? '✓ 抽中输出' : c.keep ? `${c.pct}% 保留` : '✕ 已淘汰'}</text>
        </g>`).join('')}`;
  } else {
    readout = '自回归循环：将刚吐出的「退款」拼回输入末尾，预测下一字「原路」，直到 EOS 结束';
    hint = '每次只能吐出 1 个 Token，所以前端用 SSE 流式逐字展示，且输出越长耗时越长。';
    body = `
      <g class="anim-pop" style="--d:0ms">
        <rect x="34" y="44" width="212" height="54" rx="12" class="svg-card-muted"/>
        <text x="140" y="76" text-anchor="middle" class="svg-bold-sm">订单超时将自动</text>
        <rect x="254" y="44" width="76" height="54" rx="12" class="svg-card-coral"/>
        <text x="292" y="76" text-anchor="middle" class="svg-title-coral">退款</text>
        <text x="344" y="76" class="svg-sub">→</text>
        <rect x="366" y="44" width="76" height="54" rx="12" class="svg-card-active"/>
        <text x="404" y="76" text-anchor="middle" class="svg-bold-sm">原路</text>
        <text x="456" y="76" class="svg-sub">→</text>
        <rect x="476" y="44" width="66" height="54" rx="12" class="svg-badge-indigo"/>
        <text x="509" y="76" text-anchor="middle" class="svg-badge-text-sm">EOS</text>
      </g>
      <g class="anim-pop" style="--d:240ms">
        <path d="M 292 98 C 292 162, 140 162, 140 102" fill="none" class="svg-beam svg-beam-coral-thick anim-draw"/>
        <rect x="132" y="168" width="316" height="44" rx="12" class="svg-card-active"/>
        <text x="290" y="195" text-anchor="middle" class="svg-bold-sm">每生成 1 个字就拼回输入，循环直到输出结束符</text>
      </g>`;
  }

  return stageFrame('generation', step, ['logits', 'probs', 'sampling', 'loop'][step] ?? 'logits', `<svg viewBox="0 0 570 245" class="llm-svg" role="img" aria-label="自回归生成与采样分步图">${body}</svg>`, readout, hint);
}

function renderTrainingStage(step) {
  const stages = [
    { key: 'pretrain', label: '1. 预训练', tag: '万亿语料续写', reply: '“…请点击下一页查看更多充电新闻…”', note: '懂世界知识，但只会接着文本往下续写，不像助手', bad: true },
    { key: 'sft', label: '2. 指令微调 SFT', tag: '高质量问答对', reply: '“1. 检查插座灯 2. 查看订单状态 3. 联系客服”', note: '学会听懂指令、按步骤和指定格式回答问题', bad: false },
    { key: 'rlhf', label: '3. 偏好对齐 RLHF', tag: '好坏回答对比', reply: '“别急！先确认插座是否通电，若扣费异常可点订单页申请自动退款。”', note: '更诚实、有条理、会安抚且拒绝胡乱承诺', bad: false },
    { key: 'serve', label: '4. 线上冻结推理', tag: '🔒 权重不再变', reply: '新会话不会永久记住上次聊天纠正的内容', note: '私有业务规则优先靠 Prompt / RAG 注入，而非动辄重训', bad: false },
  ];
  const cur = stages[step] ?? stages[0];
  const body = `
    ${stages.map((s, i) => `
      <g class="${i === step ? 'anim-pop' : i < step ? '' : 'svg-dim'}">
        <rect x="${24 + i * 136}" y="22" width="122" height="58" rx="12" class="${i === step ? 'svg-card-coral' : i < step ? 'svg-card-indigo' : 'svg-card-muted'}"/>
        <text x="${85 + i * 136}" y="47" text-anchor="middle" class="${i === step ? 'svg-title-coral' : 'svg-bold-sm'}">${s.label}</text>
        <text x="${85 + i * 136}" y="66" text-anchor="middle" class="svg-sub-xs">${s.tag}</text>
        ${i < 3 ? `<text x="${153 + i * 136}" y="56" text-anchor="middle" class="svg-sub">→</text>` : ''}
      </g>`).join('')}
    <g class="anim-pop" style="--d:140ms">
      <path d="M ${85 + step * 136} 80 L 285 114" class="svg-beam svg-beam-accent anim-draw"/>
      <rect x="44" y="116" width="482" height="106" rx="15" class="svg-panel"/>
      <text x="68" y="143" class="svg-eyebrow">同一提问测试：“用户充电突然断电了怎么办？”</text>
      <rect x="64" y="156" width="442" height="48" rx="10" class="${cur.bad ? 'svg-pill-warn' : 'svg-card-active'}"/>
      <text x="285" y="185" text-anchor="middle" class="${cur.bad ? 'svg-pill-text-warn' : 'svg-bold-sm'}">${esc(cur.reply)}</text>
    </g>`;

  return stageFrame('training', step, cur.key, `<svg viewBox="0 0 570 242" class="llm-svg" role="img" aria-label="模型训练与对齐演进图">${body}</svg>`, `${cur.label}：${cur.note}`, '同一句提问在四个阶段的表现变化，最直观看出预训练、微调与对齐的区别。');
}

function renderKvCacheStage(step) {
  let body = '';
  let readout = '';
  let hint = '';

  if (step === 0) {
    readout = 'Prefill 阶段：整段 Prompt（T1~T4）一次性并行计算 → 决定首字延迟 TTFT';
    hint = '输入 Prompt 越长，Prefill 计算矩阵越大，用户看到第一个字前的等待就越久。';
    body = `
      ${[1, 2, 3, 4].map((n, i) => `
        <g class="anim-pop" style="--d:${i * 70}ms">
          <rect x="${42 + i * 76}" y="30" width="60" height="40" rx="10" class="svg-card-coral"/>
          <text x="${72 + i * 76}" y="55" text-anchor="middle" class="svg-title-coral">T${n}</text>
          <path d="M ${72 + i * 76} 70 L ${72 + i * 76} 112" class="svg-beam svg-beam-accent anim-draw"/>
        </g>`).join('')}
      <rect x="34" y="114" width="302" height="58" rx="14" class="svg-card-active"/>
      <text x="185" y="140" text-anchor="middle" class="svg-bold-sm">GPU 并行矩阵计算（Prefill）</text>
      <text x="185" y="159" text-anchor="middle" class="svg-sub-xs">算力密集 · 一次性吃下全部输入</text>
      <path d="M 336 143 L 402 143" class="svg-beam svg-beam-coral-thick anim-draw"/>
      <rect x="406" y="114" width="132" height="58" rx="14" class="svg-badge-coral"/>
      <text x="472" y="140" text-anchor="middle" class="svg-mono-coral">吐出首字 T5</text>
      <text x="472" y="159" text-anchor="middle" class="svg-sub-xs">耗时 = TTFT</text>`;
  } else if (step === 1) {
    readout = '写入 KV Cache：把刚算好的 K1~K4 / V1~V4 存入显存，后续每一步直接复用';
    hint = '用显存空间换算力时间，避免每吐一个新字就把几万字历史重算一遍。';
    body = `
      <rect x="30" y="24" width="510" height="72" rx="14" class="svg-panel"/>
      <text x="50" y="48" class="svg-eyebrow">Prefill 已计算完成的历史 Token</text>
      ${[1, 2, 3, 4].map((n, i) => `
        <rect x="${50 + i * 116}" y="56" width="96" height="28" rx="8" class="svg-card-indigo"/>
        <text x="${98 + i * 116}" y="75" text-anchor="middle" class="svg-bold-sm">K${n} / V${n}</text>
        <path d="M ${98 + i * 116} 84 L ${98 + i * 116} 136" class="svg-beam svg-beam-accent anim-draw"/>`).join('')}
      <g class="anim-pop" style="--d:220ms">
        <rect x="30" y="138" width="510" height="78" rx="15" class="svg-card-coral"/>
        <text x="50" y="164" class="svg-title-coral">GPU 显存 KV Cache 缓存池</text>
        ${[1, 2, 3, 4].map((n, i) => `
          <rect x="${50 + i * 116}" y="176" width="96" height="28" rx="8" class="svg-badge-coral"/>
          <text x="${98 + i * 116}" y="195" text-anchor="middle" class="svg-mono-coral">缓存 K${n},V${n}</text>`).join('')}
      </g>`;
  } else if (step === 2) {
    readout = 'Decode 阶段：生成 T6 时只需算最新 1 个 Token（T5），直接读取显存里的 K1~K4';
    hint = '计算量骤降，此时瓶颈从 GPU 算力变成显存读取带宽。';
    body = `
      <rect x="32" y="28" width="290" height="76" rx="14" class="svg-card-muted"/>
      <text x="50" y="52" class="svg-eyebrow">显存 KV Cache（直接读取，免重算）</text>
      ${[1, 2, 3, 4].map((n, i) => `
        <rect x="${48 + i * 64}" y="62" width="54" height="28" rx="7" class="svg-badge-indigo"/>
        <text x="${75 + i * 64}" y="81" text-anchor="middle" class="svg-badge-text-sm">KV${n}</text>`).join('')}
      <g class="anim-pop" style="--d:120ms">
        <rect x="346" y="28" width="192" height="76" rx="14" class="svg-card-coral"/>
        <text x="442" y="54" text-anchor="middle" class="svg-eyebrow">本步唯一新计算</text>
        <text x="442" y="82" text-anchor="middle" class="svg-title-coral">仅算 1 个：T5</text>
      </g>
      <path d="M 178 104 L 266 146" class="svg-beam svg-beam-indigo anim-draw"/>
      <path d="M 442 104 L 314 146" class="svg-beam svg-beam-coral-thick anim-draw"/>
      <g class="anim-pop" style="--d:260ms">
        <rect x="130" y="148" width="320" height="62" rx="14" class="svg-card-active"/>
        <text x="290" y="176" text-anchor="middle" class="svg-bold-sm">T5 的 Q × [KV1..KV5] → 吐出 T6</text>
        <text x="290" y="196" text-anchor="middle" class="svg-sub-xs">瓶颈在显存带宽（反复搬运 KV Cache）</text>
      </g>`;
  } else if (step === 3) {
    readout = '高并发显存管理：PagedAttention 像操作系统分页一样切块，Prefix Caching 共享系统提示词';
    hint = '并发请求越多、对话越长，KV Cache 越快吃满显存，是线上扩容的主要瓶颈。';
    const blocks = [
      { label: '共享Sys', cls: 'svg-badge-indigo' },
      { label: '共享Sys', cls: 'svg-badge-indigo' },
      { label: '请求A-1', cls: 'svg-badge-coral' },
      { label: '请求B-1', cls: 'svg-card-active' },
      { label: '请求A-2', cls: 'svg-badge-coral' },
      { label: '请求C-1', cls: 'svg-pill-warn' },
      { label: '请求B-2', cls: 'svg-card-active' },
      { label: '空闲页', cls: 'svg-card-muted' },
    ];
    body = `
      <rect x="30" y="24" width="510" height="196" rx="16" class="svg-panel"/>
      <text x="52" y="54" class="svg-eyebrow">GPU 显存分页视图（vLLM PagedAttention + Prefix Caching）</text>
      ${blocks.map((b, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        return `<g class="anim-pop" style="--d:${i * 70}ms">
          <rect x="${52 + col * 120}" y="${72 + row * 62}" width="106" height="46" rx="10" class="${b.cls}"/>
          <text x="${105 + col * 120}" y="${100 + row * 62}" text-anchor="middle" class="svg-bold-sm">${b.label}</text>
        </g>`;
      }).join('')}
      <text x="285" y="206" text-anchor="middle" class="svg-sub-xs">按页分配零碎片 · 固定系统提示词多请求共享同一份缓存</text>`;
  } else {
    readout = '长上下文权衡：无脑塞满 128K 日志 → 费用飙升 + 首字变慢 + 中间关键信息注意力稀释';
    hint = '工程实践：做好历史摘要、字段裁剪与 RAG 按需召回，保持上下文高信噪比。';
    body = `
      <rect x="30" y="26" width="510" height="192" rx="16" class="svg-panel"/>
      <text x="52" y="54" class="svg-eyebrow">上下文窗口占用对比（短而精 vs 塞满无关日志）</text>
      <text x="52" y="88" class="svg-bold-sm">精简 4K</text>
      <rect x="130" y="72" width="110" height="24" rx="12" class="svg-bar-indigo anim-grow"/>
      <text x="252" y="89" class="svg-sub-xs">快 · 便宜 · 注意力集中</text>
      <text x="52" y="138" class="svg-title-coral">塞满 128K</text>
      <rect x="130" y="122" width="380" height="24" rx="12" class="svg-bar-track"/>
      <rect x="130" y="122" width="368" height="24" rx="12" class="svg-bar-coral anim-grow"/>
      <rect x="296" y="122" width="38" height="24" rx="4" class="svg-badge-indigo"/>
      <text x="315" y="138" text-anchor="middle" class="svg-bar-label">关键</text>
      <text x="130" y="176" class="svg-pill-text-warn">⚠ 中间关键信息易“大海捞针”，同时 Token 费用与 TTFT 大幅上涨</text>`;
  }

  return stageFrame('kvcache', step, ['prefill', 'cache', 'decode', 'memory', 'window'][step] ?? 'prefill', `<svg viewBox="0 0 570 242" class="llm-svg" role="img" aria-label="KV Cache与推理性能分步图">${body}</svg>`, readout, hint);
}

function renderRagStage(step) {
  let body = '';
  let readout = '';
  let hint = '';

  if (step === 0) {
    readout = '离线切块：把长业务手册按语义切分为带重叠的 Chunk，防止前提和结论被腰斩';
    hint = 'Chunk 太大混入噪音，太小丢失上下文；通常保留 10%~20% 重叠区。';
    body = `
      <rect x="34" y="28" width="150" height="178" rx="14" class="svg-card-muted"/>
      <text x="109" y="56" text-anchor="middle" class="svg-bold-sm">充电计费手册.md</text>
      <line x1="52" y1="84" x2="166" y2="84" class="svg-beam-dashed"/>
      <line x1="52" y1="138" x2="166" y2="138" class="svg-beam-dashed"/>
      <text x="109" y="114" text-anchor="middle" class="svg-sub-xs">按章节 + 重叠切分</text>
      <path d="M 184 116 L 234 116" class="svg-beam svg-beam-accent anim-draw"/>
      ${['Chunk #1：预付费规则', 'Chunk #2：充满自停 10 分钟内结算', 'Chunk #3：异常断电退款口径'].map((t, i) => `
        <g class="anim-pop" style="--d:${i * 120}ms">
          <rect x="240" y="${28 + i * 64}" width="298" height="48" rx="11" class="${i === 1 ? 'svg-card-coral' : 'svg-card-active'}"/>
          <text x="389" y="${57 + i * 64}" text-anchor="middle" class="${i === 1 ? 'svg-title-coral' : 'svg-bold-sm'}">${t}</text>
        </g>`).join('')}`;
  } else if (step === 1) {
    readout = '双路建库：同时写入「向量索引（搜语义）」+「BM25（搜单号/术语）」+「权限元数据」';
    hint = '纯向量搜索经常漏掉精确错误码或型号，企业落地通常用混合检索。';
    body = `
      <rect x="32" y="76" width="150" height="78" rx="14" class="svg-card-active"/>
      <text x="107" y="108" text-anchor="middle" class="svg-bold-sm">Chunk #2</text>
      <text x="107" y="130" text-anchor="middle" class="svg-sub-xs">充满自停 10 分钟结算</text>
      <path d="M 182 102 L 244 62" class="svg-beam svg-beam-accent anim-draw"/>
      <path d="M 182 128 L 244 166" class="svg-beam svg-beam-indigo anim-draw"/>
      <g class="anim-pop" style="--d:120ms">
        <rect x="248" y="30" width="290" height="72" rx="14" class="svg-card-coral"/>
        <text x="393" y="58" text-anchor="middle" class="svg-title-coral">向量索引（Embedding）</text>
        <text x="393" y="81" text-anchor="middle" class="svg-sub-xs">[0.42, -0.18, …] · 理解同义表达</text>
      </g>
      <g class="anim-pop" style="--d:240ms">
        <rect x="248" y="128" width="290" height="72" rx="14" class="svg-card-indigo"/>
        <text x="393" y="156" text-anchor="middle" class="svg-bold-sm">BM25 倒排 + 权限标签</text>
        <text x="393" y="179" text-anchor="middle" class="svg-sub-xs">精确匹配错误码 · tenant=两轮车业务</text>
      </g>`;
  } else if (step === 2) {
    readout = '在线召回 + Rerank 精排：先捞出候选片段，精排后只留 Top 2 高相关依据，淘汰噪音';
    hint = 'RAG 答错八成是“找错资料”，Rerank + 权限过滤最能直接提升准确率。';
    const hits = [
      { txt: '#2 充满自停 10 分钟内自动结算', score: '0.94 ✓', hi: true },
      { txt: '#5 弱网延迟上报最长顺延 3 分钟', score: '0.87 ✓', hi: true },
      { txt: '#9 站点物业分成比例说明', score: '0.28 ✕ 淘汰', hi: false },
    ];
    body = `
      <rect x="30" y="22" width="510" height="44" rx="12" class="svg-badge-indigo"/>
      <text x="285" y="49" text-anchor="middle" class="svg-bold-sm">用户提问：“两轮车充满自停后多久扣费？”</text>
      ${hits.map((h, i) => `
        <g class="anim-pop ${h.hi ? '' : 'svg-dim'}" style="--d:${120 + i * 110}ms">
          <rect x="44" y="${84 + i * 48}" width="482" height="38" rx="10" class="${h.hi ? 'svg-card-coral' : 'svg-card-muted'}"/>
          <text x="64" y="${108 + i * 48}" class="${h.hi ? 'svg-bold-sm' : 'svg-sub-xs'}">${h.txt}</text>
          <text x="506" y="${108 + i * 48}" text-anchor="end" class="${h.hi ? 'svg-mono-coral' : 'svg-mono-xs'}">${h.score}</text>
        </g>`).join('')}`;
  } else if (step === 3) {
    readout = '拼装 Prompt：Java 服务把精选依据塞进模板，要求模型“只凭资料答，无依据就拒答”';
    hint = '规则变化只需更新知识库文档，无需重新训练或微调大模型。';
    body = `
      <rect x="44" y="20" width="482" height="202" rx="16" class="svg-panel"/>
      <text x="66" y="46" class="svg-eyebrow">发给大模型的最终 Prompt 结构</text>
      <g class="anim-pop" style="--d:60ms">
        <rect x="64" y="58" width="442" height="38" rx="9" class="svg-card-indigo"/>
        <text x="82" y="82" class="svg-bold-sm">[System] 只依据下方参考资料作答，未提及请直说不知道</text>
      </g>
      <g class="anim-pop" style="--d:170ms">
        <rect x="64" y="106" width="442" height="52" rx="9" class="svg-card-coral"/>
        <text x="82" y="128" class="svg-title-coral">[Context 引用依据] #2 充满自停10分钟结算；#5 弱网顺延3分钟</text>
        <text x="82" y="148" class="svg-sub-xs">仅放入高信噪比 Top 2 片段</text>
      </g>
      <g class="anim-pop" style="--d:280ms">
        <rect x="64" y="168" width="442" height="38" rx="9" class="svg-card-active"/>
        <text x="82" y="192" class="svg-bold-sm">[User] 两轮车充满自停后多久扣费？</text>
      </g>`;
  } else {
    readout = '输出带引用的答案 + 线上 Eval 评估：每条结论都可追溯原文，持续沉淀评测集';
    hint = 'RAG 适合查文档和规则；强事务精确查单仍应走下一课的 Tool Calling。';
    body = `
      <rect x="40" y="34" width="490" height="106" rx="15" class="svg-card-active"/>
      <text x="64" y="62" class="svg-eyebrow">模型生成的可追溯回答</text>
      <text x="64" y="92" class="svg-bold-sm">充满自停后通常在 10 分钟内自动结算扣费 [来源 #2]；</text>
      <text x="64" y="118" class="svg-bold-sm">如遇弱网延迟上报，最长顺延约 3 分钟 [来源 #5]。</text>
      <g class="anim-pop" style="--d:200ms">
        <rect x="40" y="160" width="236" height="52" rx="12" class="svg-badge-indigo"/>
        <text x="158" y="191" text-anchor="middle" class="svg-bold-sm">✓ 召回命中率监控</text>
        <rect x="294" y="160" width="236" height="52" rx="12" class="svg-badge-coral"/>
        <text x="412" y="191" text-anchor="middle" class="svg-mono-coral">✓ 幻觉样本回流 Eval 集</text>
      </g>`;
  }

  return stageFrame('rag', step, ['chunk', 'index', 'retrieve', 'prompt', 'eval'][step] ?? 'chunk', `<svg viewBox="0 0 570 242" class="llm-svg" role="img" aria-label="RAG检索增强分步图">${body}</svg>`, readout, hint);
}

function renderAgentStage(step) {
  let body = '';
  let readout = '';
  let hint = '';

  if (step === 0) {
    readout = '模型只做决策，不连数据库：看到订单号后输出结构化 Tool Call JSON';
    hint = '后端只把声明好的安全工具 Schema 传给模型，严禁让模型拼任意 SQL。';
    body = `
      <rect x="26" y="42" width="194" height="72" rx="13" class="svg-card-indigo"/>
      <text x="123" y="70" text-anchor="middle" class="svg-eyebrow">用户提问</text>
      <text x="123" y="94" text-anchor="middle" class="svg-bold-sm">“查 ORD-8821 咋没退款”</text>
      <path d="M 220 78 L 274 78" class="svg-beam svg-beam-accent anim-draw"/>
      <g class="anim-pop" style="--d:140ms">
        <rect x="278" y="28" width="264" height="174" rx="15" class="svg-card-coral"/>
        <text x="410" y="56" text-anchor="middle" class="svg-title-coral">模型输出 Tool Call 指令</text>
        <rect x="298" y="72" width="224" height="110" rx="10" class="svg-panel"/>
        <text x="314" y="100" class="svg-mono-coral">{ "tool": "queryOrder",</text>
        <text x="314" y="126" class="svg-mono-coral">  "args": {</text>
        <text x="314" y="152" class="svg-mono-coral">    "orderId": "ORD-8821"</text>
        <text x="314" y="174" class="svg-mono-coral">  } }</text>
      </g>`;
  } else if (step === 1) {
    readout = 'MCP 统一协议层：像 USB-C 一样把不同业务工具标准化暴露给各类 AI 客户端';
    hint = 'Java 团队可通过 Spring AI / MCP Server 一次封装，多端复用，不用反复写胶水代码。';
    body = `
      <rect x="26" y="82" width="122" height="66" rx="13" class="svg-card-indigo"/>
      <text x="87" y="112" text-anchor="middle" class="svg-bold-sm">大模型 / Host</text>
      <text x="87" y="132" text-anchor="middle" class="svg-sub-xs">发起调用</text>
      <path d="M 148 115 L 204 115" class="svg-beam svg-beam-coral-thick anim-draw"/>
      <g class="anim-pop" style="--d:100ms">
        <rect x="208" y="56" width="136" height="118" rx="15" class="svg-card-coral"/>
        <text x="276" y="100" text-anchor="middle" class="svg-title-coral">MCP 协议层</text>
        <text x="276" y="124" text-anchor="middle" class="svg-sub-xs">统一 Tools /</text>
        <text x="276" y="142" text-anchor="middle" class="svg-sub-xs">Resources Schema</text>
      </g>
      ${['订单查询工具', '设备状态工具', '账单明细工具'].map((name, i) => `
        <path d="M 344 115 L 398 ${56 + i * 58}" class="svg-beam svg-beam-indigo anim-draw"/>
        <g class="anim-pop" style="--d:${200 + i * 90}ms">
          <rect x="402" y="${36 + i * 58}" width="140" height="40" rx="10" class="svg-card-active"/>
          <text x="472" y="${61 + i * 58}" text-anchor="middle" class="svg-bold-sm">${name}</text>
        </g>`).join('')}`;
  } else if (step === 2) {
    readout = 'Java 业务服务真实执行：先过鉴权/校验/幂等三道关，再查微服务返回真实 JSON';
    hint = '模型只给参数，所有权限边界和真实数据访问都牢牢掌握在 Java 后端手里。';
    body = `
      <rect x="30" y="28" width="510" height="92" rx="15" class="svg-card-coral"/>
      <text x="52" y="54" class="svg-title-coral">Java OrderService 执行受控工具：queryOrder("ORD-8821")</text>
      ${['✓ 用户归属鉴权', '✓ 参数格式校验', '✓ 超时与限流保护'].map((g, i) => `
        <g class="anim-pop" style="--d:${i * 100}ms">
          <rect x="${52 + i * 160}" y="68" width="146" height="36" rx="9" class="svg-card-active"/>
          <text x="${125 + i * 160}" y="91" text-anchor="middle" class="svg-bold-sm">${g}</text>
        </g>`).join('')}
      <path d="M 285 120 L 285 154" class="svg-beam svg-beam-accent anim-draw"/>
      <g class="anim-pop" style="--d:260ms">
        <rect x="64" y="156" width="442" height="58" rx="12" class="svg-card-indigo"/>
        <text x="285" y="182" text-anchor="middle" class="svg-eyebrow">返回真实 Observation 结果</text>
        <text x="285" y="203" text-anchor="middle" class="svg-mono-coral">{ "refundStatus": "FAILED", "reason": "微信支付通道超时" }</text>
      </g>`;
  } else if (step === 3) {
    readout = 'Observation 回填循环：模型拿到真实报错后继续推理，信息足够就总结答复（限制最大步数）';
    hint = '这就是 ReAct / Agent 循环：思考 → 调工具 → 看结果 → 再决策，直到任务闭环。';
    body = `
      <rect x="36" y="32" width="150" height="66" rx="13" class="svg-card-indigo"/>
      <text x="111" y="61" text-anchor="middle" class="svg-bold-sm">模型思考决策</text>
      <text x="111" y="81" text-anchor="middle" class="svg-sub-xs">Step 1 / Max 5</text>
      <path d="M 186 65 L 378 65" class="svg-beam svg-beam-accent anim-draw"/>
      <text x="282" y="54" text-anchor="middle" class="svg-mono-coral">Tool Call</text>
      <rect x="382" y="32" width="152" height="66" rx="13" class="svg-card-active"/>
      <text x="458" y="61" text-anchor="middle" class="svg-bold-sm">Java 工具执行</text>
      <text x="458" y="81" text-anchor="middle" class="svg-sub-xs">查到真实原因</text>
      <path d="M 458 98 C 458 148, 111 148, 111 102" fill="none" class="svg-beam svg-beam-coral-thick anim-draw"/>
      <text x="282" y="138" text-anchor="middle" class="svg-mono-coral">Observation 回填上下文</text>
      <g class="anim-pop" style="--d:260ms">
        <rect x="62" y="160" width="446" height="58" rx="13" class="svg-card-coral"/>
        <text x="285" y="185" text-anchor="middle" class="svg-title-coral">最终回复：“订单 ORD-8821 退款失败，原因是微信通道超时…”</text>
        <text x="285" y="206" text-anchor="middle" class="svg-sub-xs">有真实数据支撑，不再瞎编</text>
      </g>`;
  } else {
    readout = '生产级护栏：把大模型当成不可靠外部依赖——写操作人工确认、全链路追踪、规则兜底';
    hint = '这正是资深 Java 工程师的核心护城河：把不确定的 AI 封装成稳定可控的企业服务。';
    body = `
      <rect x="32" y="28" width="506" height="186" rx="16" class="svg-panel"/>
      <text x="54" y="56" class="svg-eyebrow">Java 生产级 AI 服务四道护栏</text>
      ${[
        { t: '🛡 写操作人工确认', d: '退款/断电等高危动作禁止全自动盲跑' },
        { t: '⏱ 预算与步数熔断', d: '限制 Max Steps、单次超时与 Token 上限' },
        { t: '🔍 全链路可观测', d: '记录 TraceID、Prompt、工具入参出参' },
        { t: '🛟 失败降级兜底', d: '模型超时或格式漂移时切回确定性规则' },
      ].map((item, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        return `<g class="anim-pop" style="--d:${i * 95}ms">
          <rect x="${52 + col * 240}" y="${72 + row * 68}" width="226" height="56" rx="12" class="${i === 0 ? 'svg-card-coral' : 'svg-card-active'}"/>
          <text x="${165 + col * 240}" y="${96 + row * 68}" text-anchor="middle" class="${i === 0 ? 'svg-title-coral' : 'svg-bold-sm'}">${item.t}</text>
          <text x="${165 + col * 240}" y="${116 + row * 68}" text-anchor="middle" class="svg-sub-xs">${item.d}</text>
        </g>`;
      }).join('')}`;
  }

  return stageFrame('agent', step, ['decision', 'mcp', 'java', 'loop', 'guard'][step] ?? 'decision', `<svg viewBox="0 0 570 242" class="llm-svg" role="img" aria-label="Agent与MCP工具调用分步图">${body}</svg>`, readout, hint);
}

export function renderLlmDiagram(type, stepIndex = 0) {
  if (type === 'llm-token') return renderTokenStage(stepIndex);
  if (type === 'llm-attention') return renderAttentionStage(stepIndex);
  if (type === 'llm-generation') return renderGenerationStage(stepIndex);
  if (type === 'llm-training') return renderTrainingStage(stepIndex);
  if (type === 'llm-kvcache') return renderKvCacheStage(stepIndex);
  if (type === 'llm-rag') return renderRagStage(stepIndex);
  return renderAgentStage(stepIndex);
}
