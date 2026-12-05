import { icon, escapeHtml as esc } from './home.js';
function bars(diagram) {
  if(diagram.qualitative) return `<div class="ratio-facts">${diagram.rows.map(row=>`<div><span>${esc(row.label)}</span><b>${esc(row.result ?? '数量未知')}</b></div>`).join('')}</div>`;
  const base=diagram.base ?? diagram.rows.find(r=>r.value)?.value ?? 1;
  const max=Math.max(...diagram.rows.map(r=>r.parts+Math.max(0,r.extra??0)/base));
  return `<div class="ratio-bars">${diagram.rows.map((r,ri)=>{
    const extra=r.extra??0;
    const extent=r.parts+Math.max(0,extra)/base;
    const units=Array.from({length:r.parts},(_,i)=>`<span class="ratio-part ${i<(r.common??0)?'is-common':''}" style="--i:${i}">${r.value !== undefined ? esc(r.value) : '1份'}</span>`).join('');
    return `<div class="ratio-row" style="--row:${ri}"><div class="ratio-label"><span>${esc(r.label)}</span><b>${esc(r.result??'')}</b></div><div class="ratio-length ${r.tone==='accent'?'is-accent':''}" style="width:${extent/max*100}%"><div class="ratio-units" style="width:${r.parts/extent*100}%;--count:${r.parts}">${units}</div>${extra>0?`<span class="ratio-extra" style="width:${(extra/base)/extent*100}%">+${extra}</span>`:''}${extra<0?`<span class="ratio-removed" style="width:${Math.abs(extra)/base/r.parts*100}%">−${Math.abs(extra)}</span>`:''}</div></div>`;
  }).join('')}</div>`;
}
function overlap(removed) {
  return `<div class="ratio-overlap ${removed?'is-removed':''}"><svg viewBox="0 0 350 210" role="img" aria-label="圆与三角形共用同一块重叠面积；示意图不按面积比例绘制"><defs><clipPath id="ratio-common"><circle cx="120" cy="75" r="60"/></clipPath><pattern id="ratio-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="7" height="7" fill="${removed?'#eeeae3':'#ddd5e6'}"/><line y2="7" stroke="#a69bb4" stroke-width="2"/></pattern></defs><circle class="whole-circle" cx="120" cy="75" r="60"/><polygon class="whole-triangle" points="120,100 70,175 170,175"/><polygon class="shared-area" points="120,100 70,175 170,175" clip-path="url(#ratio-common)" fill="url(#ratio-hatch)"/><text x="200" y="55">整个圆：3份</text><text x="200" y="80">整个三角形：1份</text><path d="M130 115 192 119" fill="none" stroke="#ad9ebc" stroke-dasharray="3 3"/><text x="200" y="125">${removed?'两边同减此块':'同一块重叠'}</text><text x="200" y="155">${removed?'整个面积差也是14':'剩余面积差：14'}</text></svg><p>图形不按比例绘制，以题目面积条件为准</p></div>`;
}
export function renderRatio(diagram,paused=false) {
  return `<div class="math-scene ratio-scene ${paused?'is-paused':''}" role="group" aria-label="分步图解"><div class="scene-caption"><span class="caption-dot"></span>${esc(diagram.caption)}</div>${diagram.mode==='overlap'?overlap(diagram.removed):bars(diagram)}${diagram.annotation?`<div class="ratio-annotation">${esc(diagram.annotation)}</div>`:''}<p class="scene-note">${icon('bulb',17)}${esc(diagram.note)}</p></div>`;
}
