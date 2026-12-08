import { getTopic, topics } from './topics.js';
import { renderAllocation } from './allocation-diagram.js';
import { renderUnitModel } from './unit-diagram.js';
import { renderRatio } from './ratio-diagram.js';
import { renderHome, renderHeader, icon, escapeHtml as esc } from './home.js';

const clamp = (value, max) => Math.max(0, Math.min(max, Number.isFinite(Number(value)) ? Math.trunc(Number(value)) : 0));
export function createInitialState() {
  return { view: 'home', topicId: 'unitary', lessonIndex: 0, stepIndex: 0, replayKey: 0, paused: false, menuOpen: false };
}
export function transition(state, action) {
  const lessons = getTopic(state.topicId).lessons;
  const lastStep = lessons[state.lessonIndex].steps.length - 1;
  switch (action.type) {
    case 'home': return createInitialState();
    case 'start': return { ...createInitialState(), view: 'lesson', topicId: getTopic(action.topicId).id };
    case 'select-topic': return { ...createInitialState(), view: 'lesson', topicId: getTopic(action.topicId).id };
    case 'select-lesson': return { ...state, view: 'lesson', lessonIndex: clamp(action.index, lessons.length - 1), stepIndex: 0, paused: false, menuOpen: false };
    case 'next-lesson': return { ...state, lessonIndex: clamp(state.lessonIndex + 1, lessons.length - 1), stepIndex: 0, paused: false };
    case 'previous': return { ...state, stepIndex: clamp(state.stepIndex - 1, lastStep), paused: false };
    case 'next': return { ...state, stepIndex: clamp(state.stepIndex + 1, lastStep), paused: false };
    case 'step': return { ...state, stepIndex: clamp(action.index, lastStep), paused: false };
    case 'replay': return { ...state, stepIndex: 0, replayKey: state.replayKey + 1, paused: false };
    case 'pause': return { ...state, paused: !state.paused };
    case 'menu': return { ...state, menuOpen: !state.menuOpen };
    default: return state;
  }
}

const equation = calculation => calculation ? `${calculation.a} ${calculation.op} ${calculation.b} = ${calculation.result}（${calculation.unit}）` : '';

export function renderDiagram(diagram, paused = false) {
  if (diagram.type === 'ratio') return renderRatio(diagram, paused);
  if (diagram.type === 'allocation') return renderAllocation(diagram, paused);
  return renderUnitModel(diagram, paused);
}

function renderCatalogue(state) {
  const topic = getTopic(state.topicId);
  const lessons = topic.lessons;
  const item = (lesson,index) => `<button data-action="select-lesson" data-index="${index}" class="lesson-list-item ${index === state.lessonIndex ? 'is-active' : ''}" ${index === state.lessonIndex ? 'aria-current="page"' : ''}><span class="list-number">${String(index+1).padStart(2,'0')}</span><span class="list-copy"><small>${esc(lesson.level)}</small><b>${esc(lesson.title)}</b><span>${esc(lesson.subtitle)}</span></span><span class="list-active-dot">${index === state.lessonIndex ? '●' : '›'}</span></button>`;
  const list = topic.sections ? topic.sections.map((section,si)=>`<section class="catalogue-section"><h3><span>${String(si+1).padStart(2,'0')} ${esc(section.title)}</span><i>${lessons.filter(l=>l.sectionId === section.id).length}题</i></h3><div class="lesson-list">${lessons.map((lesson,index)=>lesson.sectionId === section.id ? item(lesson,index) : '').join('')}</div></section>`).join('') : `<div class="lesson-list">${lessons.map(item).join('')}</div>`;
  return `<aside class="topic-sidebar ${state.menuOpen ? 'is-open' : ''}" aria-label="题目列表"><div class="sidebar-top"><span class="sidebar-icon">${icon('book',21)}</span><div><span class="mini-label">小学三年级</span><h2>${esc(topic.title)}</h2></div></div><p class="sidebar-intro">${esc(topic.pathLabel ?? '从一道母题，走向不同变式。')}</p><nav class="topic-switcher" aria-label="切换专题">${topics.map(t=>`<button data-action="select-topic" data-topic-id="${t.id}" aria-pressed="${t.id === topic.id}" class="${t.id === topic.id ? 'is-selected' : ''}">${esc(t.title)}</button>`).join('')}</nav><div class="catalogue-heading"><span>题目列表</span><span>共 ${lessons.length} 题</span></div><nav class="sectioned-lesson-list" aria-label="专题例题">${list}</nav><div class="sidebar-bottom">${icon('spark',18)}<p>每题都有完整讲解<br><b>基础逐层走，挑战可选学。</b></p></div></aside>`;
}

function renderLesson(state) {
  const topic = getTopic(state.topicId);
  const lessons = topic.lessons;
  const lesson = lessons[state.lessonIndex];
  const step = lesson.steps[state.stepIndex];
  const lastStep = state.stepIndex === lesson.steps.length - 1;
  const lastLesson = state.lessonIndex === lessons.length - 1;
  const formula = equation(step.calculation);
  return `${renderHeader()}<main class="classroom-shell topic-${topic.id}">${renderCatalogue(state)}<section class="lesson-center" aria-label="例题与讲解步骤"><div class="classroom-breadcrumb"><button data-action="menu" class="mobile-catalogue" aria-expanded="${state.menuOpen}">☰ 题目列表</button><span>应用题</span><i>/</i><span>${esc(topic.title)}</span><i>/</i><b>例题 ${String(state.lessonIndex + 1).padStart(2, '0')}</b></div><div class="classroom-title"><p class="eyebrow">${esc(lesson.level)} <span class="title-dash">—</span> ${esc(lesson.subtitle)}</p><h1>${esc(lesson.title)}</h1></div><article class="word-problem"><span class="problem-tag">${icon('book', 16)} 读一读题目</span><p>${esc(lesson.prompt)}</p>${lesson.structure ? `<div class="structure-strip"><span>结构分析</span><p>${esc(lesson.structure)}</p></div>` : ''}<div class="constant-condition"><span>${esc(lesson.conditionLabel ?? '不变的条件')}</span>${esc(lesson.assumption)}</div></article><section class="walkthrough-card"><header class="walkthrough-heading"><span><i></i> 分步图解</span><span>步骤 <b>${state.stepIndex + 1}</b> / ${lesson.steps.length}</span></header>${renderDiagram(step.diagram, state.paused)}<div class="working-equation ${formula ? '' : 'is-thinking'}"><span>${formula ? '这一步的算式' : '先观察数量关系'}</span><strong>${formula ? esc(formula) : (topic.id === 'surplus' ? '两次分法能直接比较吗？每人差多少？' : topic.id === 'ratio' ? '谁是1份？数量差对应几份？' : topic.id === 'sum-multiple' ? '总数一共对应几份？一份是多少？' : '哪两个量对应？什么保持不变？')}</strong></div></section><nav class="lesson-timeline" aria-label="讲解步骤">${lesson.steps.map((item, index) => `<button data-action="step" data-index="${index}" class="timeline-item ${index === state.stepIndex ? 'is-current' : ''} ${index < state.stepIndex ? 'is-past' : ''}" ${index === state.stepIndex ? 'aria-current="step"' : ''}><i>${index < state.stepIndex ? icon('check', 13) : index + 1}</i><span>${esc(item.title)}</span></button>`).join('')}</nav><div class="variant-note">${icon('spark', 19)}<div><span>${lesson.sectionId === 'challenge' || lesson.sectionId === 'sum-challenge' ? '挑战的关键' : '这题多想哪一步？'}</span><p>${esc(lesson.connection)}</p></div></div><div class="lesson-bottom-nav"><button data-action="home" class="text-button">${icon('back', 16)} 回到首页</button>${lastStep ? lastLesson ? '<span class="course-finished">✓ 已到当前专题最后一道例题，可以自由回看</span>' : `<button data-action="next-lesson" class="text-button next-topic">下一道例题：${esc(lessons[state.lessonIndex + 1].title)} ${icon('arrow', 16)}</button>` : '<span>按右侧「下一步」，跟着图示往下看。</span>'}</div></section><aside class="explanation-sidebar" aria-label="操作和说明"><div class="explanation-panel"><div class="panel-label">操作和说明 <span>逐步讲解</span></div><div class="step-type">步骤 ${state.stepIndex + 1} / ${lesson.steps.length}</div><h2 id="current-step-title" tabindex="-1">${esc(step.title)}</h2><p class="step-explanation" aria-live="polite">${esc(step.explanation)}</p><div class="animation-tools"><button data-action="replay" class="replay-button" aria-label="从第一步重播当前例题" title="从第一步重播当前例题">${icon('replay', 16)} 重播</button><button data-action="pause" class="replay-button" aria-pressed="${state.paused}">${state.paused ? '▷ 继续动画' : 'Ⅱ 暂停动画'}</button></div><div class="step-navigation"><button data-action="previous" class="secondary-button" ${state.stepIndex === 0 ? 'disabled' : ''}>${icon('back', 16)} 上一步</button><button data-action="next" class="primary-button" ${lastStep ? 'disabled' : ''}>下一步 ${icon('arrow', 16)}</button></div>${lastStep ? `<div class="lesson-conclusion"><b>这道例题讲完了</b><p>${esc(lesson.takeaway)}</p>${!lastLesson ? `<button data-action="next-lesson" class="primary-button">看下一道例题 ${icon('arrow', 16)}</button>` : '<span>随时从左侧选择一道题回看。</span>'}</div>` : ''}</div><div class="pitfall-panel"><span>${icon('bulb', 19)} 容易想错的地方</span><p>${esc(lesson.pitfall)}</p></div><div class="method-panel"><span>${esc(lesson.focusLabel ?? (lesson.unitQuantity ? '这题归到什么“一”' : topic.short+'的核心'))}</span><p>${esc(lesson.focus ?? lesson.unitQuantity ?? topic.method)}</p><div>${esc(lesson.method ?? topic.rule)}</div></div></aside></main>`;
}

export function renderApp(state) {
  return state.view === 'home' ? renderHome() : renderLesson(state);
}

const root = typeof document === 'undefined' ? null : document.querySelector('#app');
let state = createInitialState();
function render() {
  if (!root) return;
  const scroll = root.querySelector('.topic-sidebar')?.scrollTop ?? 0;
  root.innerHTML = renderApp(state);
  const sidebar = root.querySelector('.topic-sidebar');
  if (sidebar) sidebar.scrollTop = scroll;
}
if (root) {
  root.addEventListener('click', event => {
    const control = event.target.closest('[data-action]');
    if (!control || control.hasAttribute('disabled')) return;
    event.preventDefault();
    const type = control.dataset.action;
    if (type === 'catalogue') {
      state = transition(state, { type: 'home' });
      render();
      root.querySelector('#course')?.scrollIntoView({ behavior: 'instant' });
      return;
    }
    if (type === 'pause') {
      state = transition(state, { type });
      root.querySelector('.math-scene')?.classList.toggle('is-paused', state.paused);
      control.setAttribute('aria-pressed', String(state.paused));
      control.textContent = state.paused ? '▷ 继续动画' : 'Ⅱ 暂停动画';
      return;
    }
    const oldState = state;
    state = transition(state, { type, index: control.dataset.index, topicId: control.dataset.topicId });
    render();
    const focusTarget = root.querySelector(`[data-action="${type}"]${control.dataset.topicId !== undefined ? `[data-topic-id="${control.dataset.topicId}"]` : control.dataset.index !== undefined ? `[data-index="${control.dataset.index}"]` : ''}:not(:disabled)`);
    if (focusTarget) focusTarget.focus({ preventScroll: true });
    else root.querySelector('#current-step-title')?.focus({ preventScroll: true });
    if (oldState.view !== state.view || oldState.lessonIndex !== state.lessonIndex || oldState.topicId !== state.topicId) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  });
  render();
}
