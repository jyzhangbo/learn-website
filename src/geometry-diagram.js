import { escapeHtml as esc, icon } from './home.js';

function polarToSvg(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: +(cx + r * Math.cos(rad)).toFixed(2),
    y: +(cy - r * Math.sin(rad)).toFixed(2),
  };
}

function arrowHeadPath(x1, y1, x2, y2, size = 10) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const a1 = angle - Math.PI * 0.84;
  const a2 = angle + Math.PI * 0.84;
  const lx = +(x2 + size * Math.cos(a1)).toFixed(2);
  const ly = +(y2 + size * Math.sin(a1)).toFixed(2);
  const rx = +(x2 + size * Math.cos(a2)).toFixed(2);
  const ry = +(y2 + size * Math.sin(a2)).toFixed(2);
  return `M ${lx} ${ly} L ${x2} ${y2} L ${rx} ${ry}`;
}

function renderConcepts(diagram) {
  const items = diagram.items ?? [];
  return `<div class="geo-concepts">${items.map((item, idx) => {
    let graphic = '';
    if (item.kind === 'segment') {
      graphic = `
        <line class="geo-line-stroke" x1="48" y1="26" x2="212" y2="26"/>
        <circle class="geo-endpoint" cx="48" cy="26" r="6"/>
        <circle class="geo-endpoint" cx="212" cy="26" r="6"/>
        <text class="geo-point-label" x="48" y="48" text-anchor="middle">A</text>
        <text class="geo-point-label" x="212" y="48" text-anchor="middle">B</text>`;
    } else if (item.kind === 'ray') {
      graphic = `
        <line class="geo-line-stroke" x1="48" y1="26" x2="226" y2="26"/>
        <path class="geo-arrow-head" d="M 215 18 L 230 26 L 215 34" fill="none"/>
        <circle class="geo-endpoint" cx="48" cy="26" r="6"/>
        <circle class="geo-ref-dot" cx="152" cy="26" r="3.5"/>
        <text class="geo-point-label" x="48" y="48" text-anchor="middle">O</text>
        <text class="geo-point-label" x="152" y="48" text-anchor="middle">A</text>`;
    } else {
      graphic = `
        <line class="geo-line-stroke" x1="30" y1="26" x2="230" y2="26"/>
        <path class="geo-arrow-head" d="M 41 18 L 26 26 L 41 34" fill="none"/>
        <path class="geo-arrow-head" d="M 219 18 L 234 26 L 219 34" fill="none"/>
        <text class="geo-concept-inf" x="130" y="48" text-anchor="middle">两端无限延伸</text>`;
    }
    return `<div class="geo-concept-card ${item.highlight ? 'is-highlight' : ''}" data-kind="${esc(item.kind)}" style="--i:${idx}">
      <div class="geo-concept-head">
        <strong class="geo-concept-title">${esc(item.label)}</strong>
        <span class="geo-concept-badge">${esc(item.endpoints)}</span>
      </div>
      <svg class="geo-concept-svg" viewBox="0 0 260 56" role="img" aria-label="${esc(item.label)}示意图">${graphic}</svg>
      <p class="geo-concept-detail">${esc(item.detail)}</p>
    </div>`;
  }).join('')}</div>`;
}

function renderSegments(diagram, selected, found) {
  const points = diagram.points ?? [];
  const sublabels = diagram.sublabels ?? [];
  const arcs = diagram.arcs ?? [];
  const interactive = Boolean(diagram.interactive);
  const width = 520;
  const hasSublabels = sublabels.length > 0;
  const height = hasSublabels ? 236 : 216;
  const lineY = 162;
  const padX = 64;
  const n = points.length;
  const xAt = (i) => (n <= 1 ? width / 2 : +(padX + (i / (n - 1)) * (width - padX * 2)).toFixed(2));

  const teachingArcs = arcs.map((arc, idx) => {
    const x1 = xAt(arc.from);
    const x2 = xAt(arc.to);
    const mx = +((x1 + x2) / 2).toFixed(2);
    const lvl = arc.level ?? Math.max(1, Math.abs(arc.to - arc.from));
    const h = 26 + (lvl - 1) * 28;
    const cy = lineY - h * 2;
    const labelY = lineY - h - 7;
    return `<g class="geo-arc-group ${arc.highlight ? 'is-highlight' : ''}" style="--i:${idx}" data-level="${lvl}">
      <path class="geo-arc" d="M ${x1} ${lineY} Q ${mx} ${cy} ${x2} ${lineY}" fill="none"/>
      ${arc.label ? `<text class="geo-arc-label" x="${mx}" y="${labelY}" text-anchor="middle">${esc(arc.label)}</text>` : ''}
    </g>`;
  }).join('');

  const userArcs = found.map((pair, idx) => {
    const [p1, p2] = String(pair).split('-');
    const i1 = points.indexOf(p1);
    const i2 = points.indexOf(p2);
    if (i1 < 0 || i2 < 0 || i1 === i2) return '';
    const a = Math.min(i1, i2);
    const b = Math.max(i1, i2);
    const x1 = xAt(a);
    const x2 = xAt(b);
    const mx = +((x1 + x2) / 2).toFixed(2);
    const span = b - a;
    const h = 26 + (span - 1) * 28;
    const cy = lineY - h * 2;
    const labelY = lineY - h - 6;
    return `<g class="geo-arc-group is-user-lit" style="--i:${idx}">
      <path class="geo-arc is-user-lit" d="M ${x1} ${lineY} Q ${mx} ${cy} ${x2} ${lineY}" fill="none"/>
      <text class="geo-arc-label is-user-lit" x="${mx}" y="${labelY}" text-anchor="middle">${esc(points[a] + points[b])}</text>
    </g>`;
  }).join('');

  const pointNodes = points.map((pt, i) => {
    const px = xAt(i);
    const isSelected = selected === pt;
    const sub = sublabels[i] ?? '';
    const attrs = interactive
      ? `role="button" tabindex="0" data-action="geo-point" data-geo-id="${esc(pt)}" aria-label="端点 ${esc(pt)}${sub ? `（${esc(sub)}）` : ''}"`
      : '';
    return `<g class="geo-point-node ${isSelected ? 'is-selected' : ''} ${interactive ? 'is-interactive' : ''}" ${attrs}>
      ${interactive ? `<circle class="geo-hit-target" cx="${px}" cy="${lineY}" r="22" fill="transparent"/>` : ''}
      <circle class="geo-point-ring" cx="${px}" cy="${lineY}" r="13"/>
      <circle class="geo-point-dot" cx="${px}" cy="${lineY}" r="7"/>
      <text class="geo-point-label" x="${px}" y="${lineY + 28}" text-anchor="middle">${esc(pt)}</text>
      ${sub ? `<text class="geo-point-sublabel" x="${px}" y="${lineY + 48}" text-anchor="middle">${esc(sub)}</text>` : ''}
    </g>`;
  }).join('');

  return `<div class="geo-svg-wrap">
    <svg class="geo-svg geo-svg-segments" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(diagram.caption || '数线段示意图')}">
      <line class="geo-base-line" x1="${padX - 18}" y1="${lineY}" x2="${width - padX + 18}" y2="${lineY}"/>
      ${teachingArcs}
      ${userArcs}
      ${pointNodes}
    </svg>
  </div>`;
}

function renderRaysLine(diagram, found) {
  const points = diagram.points ?? [];
  const highlights = diagram.highlights ?? [];
  const interactive = Boolean(diagram.interactive);
  const width = 520;
  const height = 186;
  const lineY = 126;
  const startX = 112;
  const endX = 408;
  const n = points.length;
  const xAt = (i) => (n <= 1 ? width / 2 : +(startX + (i / (n - 1)) * (endX - startX)).toFixed(2));
  const trackY = (i) => 28 + (i % 4) * 20;

  const teachingRays = highlights.map((hl, idx) => {
    const ox = xAt(hl.pointIndex);
    const y = trackY(hl.pointIndex);
    const tx = hl.dir === 'left' ? 30 : 490;
    const arrow = arrowHeadPath(ox, y, tx, y, 9);
    const labelX = hl.dir === 'left' ? Math.max(58, (ox + tx) / 2) : Math.min(462, (ox + tx) / 2);
    return `<g class="geo-ray-overlay ${hl.active ? 'is-active' : 'is-highlight'}" style="--i:${idx}">
      <line class="geo-ray-guide" x1="${ox}" y1="${lineY}" x2="${ox}" y2="${y}"/>
      <line class="geo-ray-overlay-line" x1="${ox}" y1="${y}" x2="${tx}" y2="${y}"/>
      <path class="geo-ray-overlay-arrow" d="${arrow}" fill="none"/>
      <circle class="geo-ray-origin" cx="${ox}" cy="${y}" r="4.5"/>
      ${hl.label ? `<text class="geo-ray-tag" x="${labelX.toFixed(1)}" y="${y - 6}" text-anchor="middle">${esc(hl.label)}</text>` : ''}
    </g>`;
  }).join('');

  const userRays = found.map((rayId, idx) => {
    const match = String(rayId).match(/^(.+)-(left|right)$/);
    if (!match) return '';
    const [, pt, dir] = match;
    const pIdx = points.indexOf(pt);
    if (pIdx < 0) return '';
    const ox = xAt(pIdx);
    const y = trackY(pIdx);
    const tx = dir === 'left' ? 30 : 490;
    const arrow = arrowHeadPath(ox, y, tx, y, 9);
    return `<g class="geo-ray-overlay is-user-lit" style="--i:${idx}">
      <line class="geo-ray-guide is-user-lit" x1="${ox}" y1="${lineY}" x2="${ox}" y2="${y}"/>
      <line class="geo-ray-overlay-line is-user-lit" x1="${ox}" y1="${y}" x2="${tx}" y2="${y}"/>
      <path class="geo-ray-overlay-arrow is-user-lit" d="${arrow}" fill="none"/>
      <circle class="geo-ray-origin is-user-lit" cx="${ox}" cy="${y}" r="5"/>
    </g>`;
  }).join('');

  const pointDots = points.map((pt, i) => {
    const px = xAt(i);
    return `<g class="geo-point-node">
      <circle class="geo-point-dot" cx="${px}" cy="${lineY}" r="6.5"/>
      <text class="geo-point-label" x="${px}" y="${lineY + 28}" text-anchor="middle">${esc(pt)}</text>
    </g>`;
  }).join('');

  const chips = interactive
    ? `<div class="geo-ray-chips" role="group" aria-label="选择端点与方向点亮射线">${points.map((pt) => {
      const leftId = `${pt}-left`;
      const rightId = `${pt}-right`;
      const leftLit = found.includes(leftId);
      const rightLit = found.includes(rightId);
      return `<div class="geo-ray-chip-group">
        <button type="button" class="geo-ray-chip ${leftLit ? 'is-lit' : ''}" data-action="geo-ray" data-geo-id="${esc(leftId)}" aria-pressed="${leftLit ? 'true' : 'false'}">← ${esc(pt)}向左</button>
        <button type="button" class="geo-ray-chip ${rightLit ? 'is-lit' : ''}" data-action="geo-ray" data-geo-id="${esc(rightId)}" aria-pressed="${rightLit ? 'true' : 'false'}">${esc(pt)}向右 →</button>
      </div>`;
    }).join('')}</div>`
    : '';

  return `<div class="geo-svg-wrap">
    <svg class="geo-svg geo-svg-rays-line" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(diagram.caption || '直线上数射线示意图')}">
      <line class="geo-base-line" x1="34" y1="${lineY}" x2="486" y2="${lineY}"/>
      <path class="geo-arrow-head" d="M 45 ${lineY - 8} L 28 ${lineY} L 45 ${lineY + 8}" fill="none"/>
      <path class="geo-arrow-head" d="M 475 ${lineY - 8} L 492 ${lineY} L 475 ${lineY + 8}" fill="none"/>
      ${teachingRays}
      ${userRays}
      ${pointDots}
    </svg>
    ${chips}
  </div>`;
}

function renderRaysVertex(diagram, found) {
  const rays = diagram.rays ?? [];
  const anglesDeg = diagram.anglesDeg ?? [];
  const highlightRays = diagram.highlightRays ?? [];
  const interactive = Boolean(diagram.interactive);
  const maxAngle = anglesDeg.length ? Math.max(...anglesDeg) : 90;
  const cx = maxAngle > 100 ? 260 : 168;
  const cy = 200;
  const rayLen = 152;

  const rayEls = rays.map((rayName, i) => {
    const deg = anglesDeg[i] ?? 0;
    const end = polarToSvg(cx, cy, rayLen, deg);
    const lbl = polarToSvg(cx, cy, rayLen + 22, deg);
    const isHighlight = highlightRays.includes(i);
    const isLit = found.includes(rayName);
    const attrs = interactive
      ? `role="button" tabindex="0" data-action="geo-ray" data-geo-id="${esc(rayName)}" aria-label="射线 ${esc(rayName)}"`
      : '';
    return `<g class="geo-ray-group ${isHighlight ? 'is-highlight' : ''} ${isLit ? 'is-user-lit' : ''} ${interactive ? 'is-interactive' : ''}" style="--i:${i}" ${attrs}>
      ${interactive ? `<line class="geo-hit-line" x1="${cx}" y1="${cy}" x2="${end.x}" y2="${end.y}" stroke="transparent" stroke-width="24"/>` : ''}
      <line class="geo-ray-line" x1="${cx}" y1="${cy}" x2="${end.x}" y2="${end.y}"/>
      <path class="geo-ray-arrow" d="${arrowHeadPath(cx, cy, end.x, end.y, 11)}" fill="none"/>
      <text class="geo-ray-label" x="${lbl.x}" y="${lbl.y}" text-anchor="middle" dominant-baseline="middle">${esc(rayName)}</text>
    </g>`;
  }).join('');

  return `<div class="geo-svg-wrap">
    <svg class="geo-svg geo-svg-rays-vertex" viewBox="0 0 520 240" role="img" aria-label="${esc(diagram.caption || '公共端点射线示意图')}">
      ${rayEls}
      <circle class="geo-vertex-dot" cx="${cx}" cy="${cy}" r="7"/>
      <text class="geo-vertex-label" x="${cx - 16}" y="${cy + 18}" text-anchor="middle">${esc(diagram.vertex || 'O')}</text>
    </svg>
  </div>`;
}

function renderAngleSector(cx, cy, r, startDeg, endDeg, opts = {}) {
  const delta = Math.abs(endDeg - startDeg);
  const sDeg = Math.min(startDeg, endDeg);
  const eDeg = Math.max(startDeg, endDeg);
  const pStart = polarToSvg(cx, cy, r, sDeg);
  const pEnd = polarToSvg(cx, cy, r, eDeg);
  const largeArc = delta > 180 ? 1 : 0;
  const sectorPath = `M ${cx} ${cy} L ${pStart.x} ${pStart.y} A ${r} ${r} 0 ${largeArc} 0 ${pEnd.x} ${pEnd.y} Z`;
  const arcPath = `M ${pStart.x} ${pStart.y} A ${r} ${r} 0 ${largeArc} 0 ${pEnd.x} ${pEnd.y}`;
  const midDeg = (sDeg + eDeg) / 2;
  const lblPos = polarToSvg(cx, cy, r + 15, midDeg);

  let rightAngleMark = '';
  if (opts.rightAngle) {
    const sq = 20;
    const p1 = polarToSvg(cx, cy, sq, sDeg);
    const p2 = polarToSvg(cx, cy, sq, eDeg);
    const pc = { x: +(p1.x + p2.x - cx).toFixed(2), y: +(p1.y + p2.y - cy).toFixed(2) };
    rightAngleMark = `<path class="geo-right-angle-mark" d="M ${p1.x} ${p1.y} L ${pc.x} ${pc.y} L ${p2.x} ${p2.y}" fill="none"/>`;
  }

  return `<g class="geo-angle-sector ${opts.extraClass || ''}" style="--i:${opts.index ?? 0}" data-level="${opts.level ?? 1}">
    <path class="geo-angle-fill" d="${sectorPath}"/>
    <path class="geo-angle-arc" d="${arcPath}" fill="none"/>
    ${rightAngleMark}
    ${opts.label ? `<text class="geo-angle-label" x="${lblPos.x}" y="${lblPos.y}" text-anchor="middle" dominant-baseline="middle">${esc(opts.label)}</text>` : ''}
  </g>`;
}

function renderAngles(diagram, selected, found) {
  const rays = diagram.rays ?? [];
  const anglesDeg = diagram.anglesDeg ?? [];
  const arcs = diagram.arcs ?? [];
  const interactive = Boolean(diagram.interactive);
  const maxAngle = anglesDeg.length ? Math.max(...anglesDeg) : 90;
  const cx = maxAngle > 100 ? 260 : 168;
  const cy = 200;
  const rayLen = 154;

  const teachingSectors = arcs.map((arc, idx) => {
    const a1 = anglesDeg[arc.from];
    const a2 = anglesDeg[arc.to];
    if (a1 === undefined || a2 === undefined) return '';
    const lvl = arc.level ?? Math.max(1, Math.abs(arc.to - arc.from));
    const r = 38 + (lvl - 1) * 26;
    return renderAngleSector(cx, cy, r, a1, a2, {
      index: idx,
      level: lvl,
      label: arc.label,
      rightAngle: Boolean(arc.rightAngle),
      extraClass: arc.highlight ? 'is-highlight' : '',
    });
  }).join('');

  const resolveEdgeIdx = (token) => {
    const num = Number(token);
    if (Number.isInteger(num) && num >= 0 && num < anglesDeg.length) return num;
    return rays.indexOf(token);
  };

  const userSectors = found.map((pair, idx) => {
    const [t1, t2] = String(pair).split('-');
    const i1 = resolveEdgeIdx(t1);
    const i2 = resolveEdgeIdx(t2);
    if (i1 < 0 || i2 < 0 || i1 === i2) return '';
    const a1 = anglesDeg[i1];
    const a2 = anglesDeg[i2];
    const span = Math.abs(i2 - i1);
    const r = 38 + (span - 1) * 26;
    const isRight = Math.abs(Math.abs(a2 - a1) - 90) < 0.5;
    return renderAngleSector(cx, cy, r, a1, a2, {
      index: idx,
      level: span,
      rightAngle: isRight,
      extraClass: 'is-user-lit',
    });
  }).join('');

  const rayEls = rays.map((rayName, i) => {
    const deg = anglesDeg[i] ?? 0;
    const end = polarToSvg(cx, cy, rayLen, deg);
    const lbl = polarToSvg(cx, cy, rayLen + 22, deg);
    const isSelected = selected !== null && String(selected) === String(i);
    const attrs = interactive
      ? `role="button" tabindex="0" data-action="geo-edge" data-geo-id="${i}" aria-label="角的边 ${esc(rayName)}"`
      : '';
    return `<g class="geo-ray-group geo-edge-group ${isSelected ? 'is-selected' : ''} ${interactive ? 'is-interactive' : ''}" style="--i:${i}" ${attrs}>
      ${interactive ? `<line class="geo-hit-line" x1="${cx}" y1="${cy}" x2="${end.x}" y2="${end.y}" stroke="transparent" stroke-width="24"/>` : ''}
      <line class="geo-ray-line" x1="${cx}" y1="${cy}" x2="${end.x}" y2="${end.y}"/>
      <path class="geo-ray-arrow" d="${arrowHeadPath(cx, cy, end.x, end.y, 10)}" fill="none"/>
      <text class="geo-ray-label" x="${lbl.x}" y="${lbl.y}" text-anchor="middle" dominant-baseline="middle">${esc(rayName)}</text>
    </g>`;
  }).join('');

  return `<div class="geo-svg-wrap">
    <svg class="geo-svg geo-svg-angles" viewBox="0 0 520 240" role="img" aria-label="${esc(diagram.caption || '数角示意图')}">
      ${teachingSectors}
      ${userSectors}
      ${rayEls}
      <circle class="geo-vertex-dot" cx="${cx}" cy="${cy}" r="7"/>
      <text class="geo-vertex-label" x="${cx - 16}" y="${cy + 18}" text-anchor="middle">${esc(diagram.vertex || 'O')}</text>
    </svg>
  </div>`;
}

function compositeArcPath(p1, p2, span = 1) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (ny > 0.05) {
    nx = -nx;
    ny = -ny;
  }
  const height = 20 + (span - 1) * 18;
  const cx = +((p1.x + p2.x) / 2 + nx * height * 2).toFixed(2);
  const cy = +((p1.y + p2.y) / 2 + ny * height * 2).toFixed(2);
  return `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;
}

function renderComposite(diagram, selected, found) {
  const lines = diagram.lines ?? [];
  const arcs = diagram.arcs ?? [];
  const interactive = Boolean(diagram.interactive);

  const pointMap = new Map();
  lines.forEach((line) => {
    (line.points ?? []).forEach((pt) => {
      if (!pointMap.has(pt.id)) pointMap.set(pt.id, pt);
    });
  });

  const lineEls = lines.map((line, idx) => {
    const pts = line.points ?? [];
    if (pts.length < 2) return '';
    const first = pts[0];
    const last = pts[pts.length - 1];
    return `<line class="geo-composite-line ${line.highlight ? 'is-highlight' : ''}" style="--i:${idx}" x1="${first.x}" y1="${first.y}" x2="${last.x}" y2="${last.y}"/>`;
  }).join('');

  const teachingArcs = arcs.map((arc, idx) => {
    const line = lines.find((l) => l.id === arc.lineId);
    if (!line) return '';
    const p1 = line.points?.[arc.from];
    const p2 = line.points?.[arc.to];
    if (!p1 || !p2) return '';
    const span = Math.max(1, Math.abs(arc.to - arc.from));
    return `<path class="geo-arc ${arc.highlight ? 'is-highlight' : ''}" style="--i:${idx}" d="${compositeArcPath(p1, p2, span)}" fill="none"/>`;
  }).join('');

  const userOverlays = found.map((pair, idx) => {
    const [id1, id2] = String(pair).split('-');
    const p1 = pointMap.get(id1);
    const p2 = pointMap.get(id2);
    if (!p1 || !p2) return '';
    let span = 1;
    for (const line of lines) {
      const i1 = (line.points ?? []).findIndex((p) => p.id === id1);
      const i2 = (line.points ?? []).findIndex((p) => p.id === id2);
      if (i1 >= 0 && i2 >= 0) {
        span = Math.max(1, Math.abs(i2 - i1));
        break;
      }
    }
    return `<g class="geo-composite-lit-group" style="--i:${idx}">
      <line class="geo-composite-lit-line" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}"/>
      <path class="geo-arc is-user-lit" d="${compositeArcPath(p1, p2, span)}" fill="none"/>
    </g>`;
  }).join('');

  const pointNodes = Array.from(pointMap.values()).map((pt) => {
    const isSelected = selected === pt.id;
    const labelY = pt.y > 195 ? pt.y - 16 : pt.y + 24;
    const attrs = interactive
      ? `role="button" tabindex="0" data-action="geo-point" data-geo-id="${esc(pt.id)}" aria-label="端点 ${esc(pt.label || pt.id)}"`
      : '';
    return `<g class="geo-point-node ${isSelected ? 'is-selected' : ''} ${interactive ? 'is-interactive' : ''}" ${attrs}>
      ${interactive ? `<circle class="geo-hit-target" cx="${pt.x}" cy="${pt.y}" r="22" fill="transparent"/>` : ''}
      <circle class="geo-point-ring" cx="${pt.x}" cy="${pt.y}" r="13"/>
      <circle class="geo-point-dot" cx="${pt.x}" cy="${pt.y}" r="7"/>
      <text class="geo-point-label" x="${pt.x}" y="${labelY}" text-anchor="middle">${esc(pt.label || pt.id)}</text>
    </g>`;
  }).join('');

  return `<div class="geo-svg-wrap">
    <svg class="geo-svg geo-svg-composite" viewBox="0 0 520 240" role="img" aria-label="${esc(diagram.caption || '复合图形数线段示意图')}">
      ${lineEls}
      ${teachingArcs}
      ${userOverlays}
      ${pointNodes}
    </svg>
  </div>`;
}

function renderToolbar(interactive, found, message) {
  if (!interactive) return '';
  const hintMap = {
    segment: '试试点两个端点连出线段',
    'composite-segment': '试试点同一条线上的两个端点连出线段',
    'ray-line': '试试点按钮点亮每条射线',
    'ray-vertex': '试试点一条射线把它点亮',
    angle: '试试点两条边点亮一个角',
  };
  const hint = hintMap[interactive.kind] ?? '试试在图上点一点，亲手数出来';
  const foundCount = found.length;
  const total = interactive.total ?? 0;
  const isComplete = total > 0 && foundCount >= total;

  return `<div class="geo-toolbar" role="region" aria-label="动手数一数工具栏">
    <div class="geo-toolbar-top">
      <span class="geo-toolbar-hint">${esc(hint)}</span>
      <div class="geo-toolbar-actions">
        <span class="geo-count-badge ${isComplete ? 'is-complete' : ''}">我已点亮 <b>${foundCount}</b> / 共 ${total} 个${isComplete ? ' <span class="geo-complete-badge">🎉 全部找齐啦！</span>' : ''}</span>
        <button type="button" class="geo-reset-btn" data-action="geo-reset">清空重数</button>
      </div>
    </div>
    ${message ? `<p class="geo-status-msg" role="status" aria-live="polite">${esc(message)}</p>` : ''}
  </div>`;
}

export function renderGeometry(diagram, paused = false, interactiveState = {}) {
  const selected = interactiveState?.selected ?? null;
  const found = Array.isArray(interactiveState?.found) ? interactiveState.found : [];
  const message = interactiveState?.message ?? '';

  let content = '';
  switch (diagram.mode) {
    case 'concepts':
      content = renderConcepts(diagram);
      break;
    case 'segments':
      content = renderSegments(diagram, selected, found);
      break;
    case 'rays-line':
      content = renderRaysLine(diagram, found);
      break;
    case 'rays-vertex':
      content = renderRaysVertex(diagram, found);
      break;
    case 'angles':
      content = renderAngles(diagram, selected, found);
      break;
    case 'composite':
      content = renderComposite(diagram, selected, found);
      break;
    default:
      content = '';
  }

  const toolbar = renderToolbar(diagram.interactive, found, message);
  return `<div class="math-scene geometry-scene geometry-mode-${esc(diagram.mode)} ${paused ? 'is-paused' : ''}" role="group" aria-label="分步图解">
    <div class="scene-caption"><span class="caption-dot"></span>${esc(diagram.caption)}</div>
    ${content}
    ${toolbar}
    <p class="scene-note">${icon('bulb', 17)}${esc(diagram.note)}</p>
  </div>`;
}
