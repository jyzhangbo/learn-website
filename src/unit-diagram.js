import { escapeHtml as esc, icon } from './home.js';
function cards(items) {
  return `<div class="unit-flow">${items.map((item,i)=>`<div class="unit-flow-link">${i ? `<span class="unit-operator">${esc(item.operator ?? '→')}</span>` : ''}<div class="unit-value-card ${item.active ? 'is-active' : ''}" style="--i:${i}"><span>${esc(item.label)}</span><strong>${esc(item.value)}</strong><small>${esc(item.unit)}</small></div></div>`).join('')}</div>`;
}
function matrix(g) {
  const rowUnit = g.rowUnit ?? '人', colUnit = g.colUnit ?? '小时';
  return `<div class="unit-matrix-scene"><div class="matrix-dimensions"><span>${g.rows}${esc(rowUnit)}</span><b>×</b><span>${g.cols}${esc(colUnit)}</span><span class="matrix-key">一格 = 1${esc(rowUnit)}1${esc(colUnit)}</span></div><div class="matrix-scroll"><div class="unit-matrix ${g.focus ? 'is-unit-focus' : ''}" style="--columns:${g.cols};--rows:${g.rows}">${Array.from({length:g.rows*g.cols},(_,i)=>`<span class="matrix-cell" style="--i:${i}" aria-label="第${Math.floor(i/g.cols)+1}${esc(rowUnit)}的第${i%g.cols+1}${esc(colUnit)}${g.value == null ? '，数量还未知' : `，${g.value}${esc(g.unit)}`}">${g.value == null ? '<i>?</i>' : `<b>${g.value}</b>`}</span>`).join('')}</div></div><div class="matrix-summary"><span>${g.value == null ? '总量已知，每一格的量还未知' : `每格${g.value}${esc(g.unit)}，一共${g.rows*g.cols}格`}</span><b>合计 ${g.total}${esc(g.unit)}</b></div></div>`;
}
function workBar(work) {
  if (!work) return '';
  return `<div class="work-budget"><div class="work-budget-label"><span>已做 ${work.done}份</span><b>总量 ${work.total}份</b>${work.remaining !== undefined ? `<span>还剩 ${work.remaining}份</span>` : ''}</div><div class="work-budget-track"><span style="width:${work.done/work.total*100}%">已完成</span><i>${work.remaining === undefined ? '未完成' : `剩余${work.remaining}份`}</i></div></div>`;
}
const person = kind => `<svg viewBox="0 0 24 32" class="team-person ${kind}" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M2 31v-7a10 10 0 0 1 20 0v7"/></svg>`;
function teams(team) {
  return `<div class="team-model"><div class="one-team"><div>${person('skilled')}${person('ordinary')}${person('ordinary')}</div><p><b>1小组</b><span>1名模范 + 2名普通</span></p></div><div class="team-counts"><span>${team.skilled}名模范 <b>+</b> ${team.ordinary}名普通</span><strong>= ${team.groups}个同样的小组</strong></div><div class="team-unit">1小组工作1小时的量，统一记作 <b>1份</b></div></div>`;
}
export function renderUnitModel(diagram, paused=false) {
  const content = diagram.mode === 'grid' ? matrix(diagram.grid) : diagram.mode === 'team' ? teams(diagram.team) : cards(diagram.cards) + workBar(diagram.work);
  return `<div class="math-scene unit-model-scene unit-mode-${esc(diagram.mode)} ${paused ? 'is-paused' : ''}" role="group" aria-label="分步图解"><div class="scene-caption"><span class="caption-dot"></span>${esc(diagram.caption)}</div>${content}<p class="scene-note">${icon('bulb',17)}${esc(diagram.note)}</p></div>`;
}
