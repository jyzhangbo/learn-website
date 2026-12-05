import { icon, escapeHtml as esc } from './home.js';
const candy = (i, extra = false, missing = false) => `<svg class="candy-piece ${extra ? 'is-extra' : ''} ${missing ? 'is-missing' : ''}" style="--i:${i}" viewBox="0 0 32 24" aria-hidden="true"><path d="m9 9-7-5v16l7-5m14-6 7-5v16l-7-5"/><rect x="8" y="5" width="16" height="14" rx="5"/><path class="candy-stripe" d="m13 6 5 12"/></svg>`;
const candies = (n, base = n, missing = false) => Array.from({ length: n }, (_, i) => candy(i, i >= base, missing)).join('');
const child = () => '<svg class="child-icon" viewBox="0 0 26 32" aria-hidden="true"><circle cx="13" cy="9" r="6"/><path d="M3 30v-6a10 10 0 0 1 20 0v6"/></svg>';
const balanceLabel = balance => balance > 0 ? `剩${balance}颗` : balance < 0 ? `缺${-balance}颗` : '恰好分完';
function balanceChip(balance) {
  return `<span class="balance-chip ${balance < 0 ? 'shortage' : balance === 0 ? 'exact' : 'leftover'}">${balance > 0 ? '+' : balance < 0 ? '−' : '✓'} ${esc(balanceLabel(balance))}</span>`;
}
function allocationPlan(plan, second = false, people = '？') {
  return `<div class="allocation-plan"><div class="plan-label">${second ? '第二种分法' : '第一种分法'}</div><div class="allocation-plan-body"><div class="single-recipient">${child()}<span>每人</span><div class="candy-tray">${candies(plan.per)}</div><b>${plan.per}颗</b></div><span class="times-people">× <b>${esc(people)}</b>人</span>${balanceChip(plan.balance)}</div></div>`;
}
function conditions(model) {
  return `<div class="allocation-plans">${allocationPlan(model.first)}${allocationPlan(model.second, true)}</div><div class="same-stock-label">${icon('replay', 14)} 两种分法的糖果总数相同，人数也相同</div>`;
}
function gap(model) {
  const { first, second } = model;
  const high = Math.max(0, first.balance), low = Math.min(0, second.balance);
  const position = balance => 12 + (high - balance) / Math.max(1, high - low) * 76;
  const firstPos = position(first.balance), secondPos = position(second.balance), zeroPos = position(0);
  return `<div class="balance-line-scene"><div class="balance-end-labels"><span>有剩余</span><span>不够分</span></div><div class="balance-line"><i class="zero-mark" style="left:${zeroPos}%"></i>${first.balance !== 0 && second.balance !== 0 ? `<span class="zero-label" style="left:${zeroPos}%">恰好 0</span>` : ''}<span class="balance-point from-point" style="left:${firstPos}%"><i></i><b>${balanceLabel(first.balance)}</b></span><span class="balance-point to-point" style="left:${secondPos}%"><i></i><b>${balanceLabel(second.balance)}</b></span><div class="balance-travel" style="left:${firstPos}%;width:${secondPos - firstPos}%"></div></div><div class="gap-summary"><span>总共增加的需求</span><strong>${first.balance - second.balance}<small>颗</small></strong><p>${first.balance > 0 && second.balance < 0 ? '先分掉剩下的，再补上缺少的。' : first.balance >= 0 ? '只看剩余量减少了多少。' : '只看缺口增加了多少。'}</p></div></div>`;
}
function perGap(model) {
  return `<div class="per-child-scene"><div class="per-child-title">${child()}<span>只看同一个小朋友</span></div><div class="per-child-row"><span>原来每人</span><div class="candy-tray">${candies(model.first.per)}</div><b>${model.first.per}颗</b></div><div class="per-child-row"><span>后来每人</span><div class="candy-tray">${candies(model.second.per, model.first.per)}</div><b>${model.second.per}颗</b></div><div class="extra-label">亮起的 <b>${model.second.per - model.first.per}</b> 颗，就是每个人多拿的糖。</div></div>`;
}
function count(model) {
  const delta = model.second.per - model.first.per;
  return `<div class="people-count-scene"><p class="recipient-caption">人数算出来了，现在展开${model.count}个人</p><div class="recipient-grid">${Array.from({length:model.count}, (_,i)=>`<div class="recipient-card" style="--i:${i}">${child()}<span>第${i+1}人</span><div class="extra-candies">${candies(delta,0)}</div><b>多${delta}颗</b></div>`).join('')}</div><div class="people-summary">每人多${delta}颗 <span>×</span> ${model.count}人 <span>=</span> 共多${model.first.balance - model.second.balance}颗</div></div>`;
}
function verify(model) {
  return `<div class="stock-check"><div class="stock-total"><span>同一堆糖，一共有</span><strong>${model.total}<small>颗</small></strong></div>${[model.first,model.second].map((p,i)=>`<div class="stock-equation"><span>${i ? '第二种分法' : '第一种分法'}</span><b>${p.per} × ${model.count} ${p.balance > 0 ? `+ ${p.balance}` : p.balance < 0 ? `− ${-p.balance}` : ''} = ${model.total}</b><i>✓</i></div>`).join('')}<p class="verify-reminder">${model.first.balance < 0 ? '手中已有 = 计划需要 − 缺少的糖' : '糖果总量 = 已经分出的 + 还剩下的'}</p></div>`;
}
function unpack(diagram) {
  return `<div class="unpack-scene"><div class="candy-bag"><span>1袋</span><b>${diagram.bagSize}颗</b><i>✦</i></div><span class="unpack-arrow">→</span><div class="unpacked-candies">${candies(diagram.bagSize)}</div><span class="unpack-plus">＋</span><div class="loose-candies">${candies(diagram.loose)}<span>散糖${diagram.loose}颗</span></div></div>`;
}
function pairs(model) {
  return `<div class="pair-scene"><div class="pair-grid">${Array.from({length:model.count/2},(_,i)=>`<div class="pair-card" style="--i:${i}"><div>${child()}${child()}</div><b>第${i+1}组</b><span>2人</span></div>`).join('')}</div><div class="people-summary">${model.count}人 <span>÷</span> 每组2人 <span>=</span> ${model.count/2}组</div></div>`;
}
export function renderAllocation(diagram, paused = false) {
  const renderers = { 'changed-people': () => `<div class="allocation-plans">${allocationPlan(diagram.model.first)}${allocationPlan({...diagram.model.second,balance:diagram.change.balance},true,'（？+'+diagram.change.extraPeople+'）')}</div><div class="same-stock-label">糖果总量不变，第二次多${diagram.change.extraPeople}人；先统一人数</div>`, conditions: () => conditions(diagram.model), 'balance-gap': () => gap(diagram.model), 'per-gap': () => perGap(diagram.model), count: () => count(diagram.model), verify: () => verify(diagram.model), unpack: () => unpack(diagram), pairs: () => pairs(diagram.model) };
  return `<div class="math-scene allocation-scene allocation-${esc(diagram.mode)} ${paused ? 'is-paused' : ''}" role="group" aria-label="分步图解"><div class="scene-caption"><span class="caption-dot"></span>${esc(diagram.caption)}</div>${renderers[diagram.mode]()}<p class="scene-note">${icon('bulb',17)}${esc(diagram.note)}</p></div>`;
}
