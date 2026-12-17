import { getTopic, topics } from './topics.js';
import { renderAllocation } from './allocation-diagram.js';
import { renderUnitModel } from './unit-diagram.js';
import { renderRatio } from './ratio-diagram.js';
import { renderGeometry } from './geometry-diagram.js';
import { renderHome, renderHeader, icon, escapeHtml as esc } from './home.js';
import { renderJavaCatalog, renderDataWarehouse, allWarehouseLessons } from './data-warehouse.js';

const clamp = (value, max) => Math.max(0, Math.min(max, Number.isFinite(Number(value)) ? Math.trunc(Number(value)) : 0));
const sectionKey = (topicId, sectionId) => `${topicId}:${sectionId}`;
const emptyGeo = { geoSelected: null, geoFound: [], geoMessage: '' };
function createStateForTopic(topicId = 'unitary') {
  const topic = getTopic(topicId);
  const firstSection = topic.lessons[0]?.sectionId;
  return {
    view: 'home', topicId: topic.id, lessonIndex: 0, stepIndex: 0, replayKey: 0,
    paused: false, menuOpen: false, expandedTopicIds: [topic.id],
    expandedSectionIds: firstSection ? [sectionKey(topic.id, firstSection)] : [],
    javaDomain: 'warehouse', warehouseLessonId: allWarehouseLessons[0].id, warehouseStepIndex: 0,
    expandedWarehouseSectionIds: [],
    ...emptyGeo,
  };
}
export function createInitialState() {
  return createStateForTopic();
}
export function transition(state, action) {
  const topic = getTopic(state.topicId);
  const lessons = topic.lessons;
  const lastStep = lessons[state.lessonIndex].steps.length - 1;
  switch (action.type) {
    case 'home': return createInitialState();
    case 'java-home': return { ...state, view: 'java-catalog' };
    case 'select-java-domain': {
      const javaDomain = ['warehouse', 'netty', 'llm'].includes(action.domainId) ? action.domainId : 'warehouse';
      const lessons = allWarehouseLessons.filter(item => item.domain === javaDomain);
      const expandedWarehouseSectionIds = [...new Set(lessons.map(lesson => lesson.sectionId))];
      return {
        ...state,
        view: 'java-course',
        javaDomain,
        warehouseLessonId: lessons[0].id,
        warehouseStepIndex: 0,
        expandedWarehouseSectionIds,
      };
    }
    case 'select-warehouse-lesson': {
      const lesson = allWarehouseLessons.find(item => item.id === action.lessonId) ?? allWarehouseLessons[0];
      const expandedWarehouseSectionIds = state.expandedWarehouseSectionIds ?? ['foundation'];
      return {
        ...state, view: 'java-course', javaDomain: lesson.domain, warehouseLessonId: lesson.id, warehouseStepIndex: 0,
        expandedWarehouseSectionIds: expandedWarehouseSectionIds.includes(lesson.sectionId) ? expandedWarehouseSectionIds : [...expandedWarehouseSectionIds, lesson.sectionId],
      };
    }
    case 'expand-warehouse-section': {
      const expandedWarehouseSectionIds = state.expandedWarehouseSectionIds ?? ['foundation'];
      return {
        ...state,
        expandedWarehouseSectionIds: expandedWarehouseSectionIds.includes(action.sectionId)
          ? expandedWarehouseSectionIds
          : [...expandedWarehouseSectionIds, action.sectionId],
      };
    }
    case 'warehouse-step': return { ...state, warehouseStepIndex: clamp(action.index, allWarehouseLessons.find(item => item.id === state.warehouseLessonId).steps.length - 1) };
    case 'warehouse-previous': return { ...state, warehouseStepIndex: clamp(state.warehouseStepIndex - 1, allWarehouseLessons.find(item => item.id === state.warehouseLessonId).steps.length - 1) };
    case 'warehouse-next': return { ...state, warehouseStepIndex: clamp(state.warehouseStepIndex + 1, allWarehouseLessons.find(item => item.id === state.warehouseLessonId).steps.length - 1) };
    case 'start': return { ...createStateForTopic(action.topicId), view: 'lesson' };
    case 'select-topic': return { ...createStateForTopic(action.topicId), view: 'lesson' };
    case 'toggle-topic': {
      const expandedTopicIds = state.expandedTopicIds ?? ['unitary'];
      return { ...state, expandedTopicIds: expandedTopicIds.includes(action.topicId) ? expandedTopicIds.filter(id => id !== action.topicId) : [...expandedTopicIds, action.topicId] };
    }
    case 'toggle-section': {
      const key = sectionKey(action.topicId, action.sectionId);
      const expandedSectionIds = state.expandedSectionIds ?? [];
      return { ...state, expandedSectionIds: expandedSectionIds.includes(key) ? expandedSectionIds.filter(id => id !== key) : [...expandedSectionIds, key] };
    }
    case 'select-lesson': {
      const selectedTopic = getTopic(action.topicId ?? state.topicId);
      const lessonIndex = clamp(action.index, selectedTopic.lessons.length - 1);
      const sectionId = selectedTopic.lessons[lessonIndex]?.sectionId;
      const expandedTopicIds = state.expandedTopicIds ?? [];
      const expandedSectionIds = state.expandedSectionIds ?? [];
      return {
        ...state, view: 'lesson', topicId: selectedTopic.id, lessonIndex, stepIndex: 0,
        paused: false, menuOpen: false, ...emptyGeo,
        expandedTopicIds: expandedTopicIds.includes(selectedTopic.id) ? expandedTopicIds : [...expandedTopicIds, selectedTopic.id],
        expandedSectionIds: sectionId && !expandedSectionIds.includes(sectionKey(selectedTopic.id, sectionId)) ? [...expandedSectionIds, sectionKey(selectedTopic.id, sectionId)] : expandedSectionIds,
      };
    }
    case 'next-lesson': {
      const lessonIndex = clamp(state.lessonIndex + 1, lessons.length - 1);
      const sectionId = lessons[lessonIndex]?.sectionId;
      const expandedSectionIds = state.expandedSectionIds ?? [];
      return {
        ...state, lessonIndex, stepIndex: 0, paused: false, ...emptyGeo,
        expandedSectionIds: sectionId && !expandedSectionIds.includes(sectionKey(topic.id, sectionId)) ? [...expandedSectionIds, sectionKey(topic.id, sectionId)] : expandedSectionIds,
      };
    }
    case 'previous': return { ...state, stepIndex: clamp(state.stepIndex - 1, lastStep), paused: false, ...emptyGeo };
    case 'next': return { ...state, stepIndex: clamp(state.stepIndex + 1, lastStep), paused: false, ...emptyGeo };
    case 'step': return { ...state, stepIndex: clamp(action.index, lastStep), paused: false, ...emptyGeo };
    case 'replay': return { ...state, stepIndex: 0, replayKey: state.replayKey + 1, paused: false, ...emptyGeo };
    case 'geo-reset': return { ...state, ...emptyGeo };
    case 'geo-point': {
      const id = action.geoId;
      if (!id) return state;
      if (state.geoSelected === id) return { ...state, geoSelected: null, geoMessage: '' };
      if (!state.geoSelected) return { ...state, geoSelected: id, geoMessage: '' };
      const pair = [state.geoSelected, id].sort((a, b) => a.localeCompare(b)).join('-');
      const interactive = lessons[state.lessonIndex]?.steps[state.stepIndex]?.diagram?.interactive;
      if (interactive?.kind === 'composite-segment' && Array.isArray(interactive.validPairs) && !interactive.validPairs.includes(pair)) {
        return { ...state, geoSelected: null, geoMessage: '这两个点不在同一条直线上，换一对试试吧' };
      }
      const geoFound = state.geoFound ?? [];
      if (geoFound.includes(pair)) {
        return { ...state, geoSelected: null, geoMessage: '这条线段已经数过啦' };
      }
      const nextFound = [...geoFound, pair];
      const total = interactive?.total;
      const geoMessage = total && nextFound.length >= total ? '太棒了，全部线段都数齐啦！' : '';
      return { ...state, geoSelected: null, geoFound: nextFound, geoMessage };
    }
    case 'geo-ray': {
      const id = action.geoId;
      if (!id) return state;
      const geoFound = state.geoFound ?? [];
      if (geoFound.includes(id)) {
        return { ...state, geoSelected: null, geoMessage: '这条射线已经数过啦' };
      }
      const nextFound = [...geoFound, id];
      const interactive = lessons[state.lessonIndex]?.steps[state.stepIndex]?.diagram?.interactive;
      const total = interactive?.total;
      const geoMessage = total && nextFound.length >= total ? '太棒了，全部射线都找齐啦！' : '';
      return { ...state, geoSelected: null, geoFound: nextFound, geoMessage };
    }
    case 'geo-edge': {
      const id = action.geoId;
      if (id === undefined || id === null || id === '') return state;
      if (state.geoSelected === String(id)) return { ...state, geoSelected: null, geoMessage: '' };
      if (state.geoSelected === null || state.geoSelected === undefined) return { ...state, geoSelected: String(id), geoMessage: '' };
      const a = Number(state.geoSelected);
      const b = Number(id);
      const pair = Number.isFinite(a) && Number.isFinite(b)
        ? (a < b ? `${a}-${b}` : `${b}-${a}`)
        : [String(state.geoSelected), String(id)].sort((x, y) => x.localeCompare(y)).join('-');
      const geoFound = state.geoFound ?? [];
      if (geoFound.includes(pair)) {
        return { ...state, geoSelected: null, geoMessage: '这个角已经数过啦' };
      }
      const nextFound = [...geoFound, pair];
      const interactive = lessons[state.lessonIndex]?.steps[state.stepIndex]?.diagram?.interactive;
      const total = interactive?.total;
      const geoMessage = total && nextFound.length >= total ? '太棒了，全部角都数齐啦！' : '';
      return { ...state, geoSelected: null, geoFound: nextFound, geoMessage };
    }
    case 'pause': return { ...state, paused: !state.paused };
    case 'menu': return { ...state, menuOpen: !state.menuOpen };
    default: return state;
  }
}

const equation = calculation => calculation ? `${calculation.a} ${calculation.op} ${calculation.b} = ${calculation.result}（${calculation.unit}）` : '';

export function renderDiagram(diagram, paused = false, interactiveState = {}) {
  if (diagram.type === 'geometry') return renderGeometry(diagram, paused, interactiveState);
  if (diagram.type === 'ratio') return renderRatio(diagram, paused);
  if (diagram.type === 'allocation') return renderAllocation(diagram, paused);
  return renderUnitModel(diagram, paused);
}

function renderCatalogue(state) {
  const totalLessons = topics.reduce((total, topic) => total + topic.lessons.length, 0);
  const topicTree = topics.map(topic => {
    const topicExpanded = state.expandedTopicIds?.includes(topic.id) ?? topic.id === state.topicId;
    const sections = topic.sections ?? [{ id: 'all', title: '全部例题' }];
    const sectionTree = sections.map((section, sectionIndex) => {
      const lessons = topic.lessons.map((lesson, index) => ({ lesson, index })).filter(({ lesson }) => (lesson.sectionId ?? 'all') === section.id);
      const key = sectionKey(topic.id, section.id);
      const expanded = state.expandedSectionIds?.includes(key) ?? (topic.id === state.topicId && lessons.some(({ index }) => index === state.lessonIndex));
      return `<div class="catalogue-section"><button class="catalogue-section-toggle ${expanded ? 'is-expanded' : ''}" data-action="toggle-section" data-topic-id="${topic.id}" data-section-id="${esc(section.id)}" aria-expanded="${expanded}" aria-controls="section-${topic.id}-${esc(section.id)}"><span class="tree-branch-mark" aria-hidden="true">${icon('chevron', 13)}</span><span class="catalogue-section-name">${esc(section.title)}</span><span class="tree-count">${lessons.length}</span></button><div class="lesson-list" id="section-${topic.id}-${esc(section.id)}" ${expanded ? '' : 'hidden'}>${lessons.map(({ lesson, index }) => `<button data-action="select-lesson" data-topic-id="${topic.id}" data-index="${index}" class="lesson-list-item ${topic.id === state.topicId && index === state.lessonIndex ? 'is-active' : ''}" ${topic.id === state.topicId && index === state.lessonIndex ? 'aria-current="page"' : ''}><span class="list-number">${String(index + 1).padStart(2, '0')}</span><span class="list-copy"><b>${esc(lesson.title)}</b><span>${esc(lesson.subtitle)}</span></span></button>`).join('')}</div></div>`;
    }).join('');
    return `<section class="catalogue-topic ${topic.id === state.topicId ? 'is-current' : ''}"><button class="catalogue-topic-toggle ${topicExpanded ? 'is-expanded' : ''}" data-action="toggle-topic" data-topic-id="${topic.id}" aria-expanded="${topicExpanded}" aria-controls="topic-${topic.id}"><span class="tree-branch-mark" aria-hidden="true">${icon('chevron', 15)}</span><span class="catalogue-topic-name">${esc(topic.title)}</span><span class="tree-count">${topic.lessons.length} 题</span></button><div class="catalogue-topic-children" id="topic-${topic.id}" ${topicExpanded ? '' : 'hidden'}>${sectionTree}</div></section>`;
  }).join('');
  return `<aside class="topic-sidebar ${state.menuOpen ? 'is-open' : ''}" aria-label="课程导航"><div class="sidebar-top"><span class="sidebar-icon">${icon('book',21)}</span><div><span class="mini-label">小学三年级</span><h2>课程目录</h2></div></div><p class="sidebar-intro">专题 · 章节 · 例题，按层级展开</p><div class="catalogue-heading"><span>全部专题</span><span>${totalLessons} 道例题</span></div><nav class="topic-tree" aria-label="课程目录">${topicTree}</nav><div class="sidebar-bottom">${icon('spark',18)}<p>每题都有完整讲解<br><b>基础逐层走，挑战可选学。</b></p></div></aside>`;
}

function renderLesson(state) {
  const topic = getTopic(state.topicId);
  const lessons = topic.lessons;
  const lesson = lessons[state.lessonIndex];
  const step = lesson.steps[state.stepIndex];
  const lastStep = state.stepIndex === lesson.steps.length - 1;
  const lastLesson = state.lessonIndex === lessons.length - 1;
  const formula = equation(step.calculation);
  return `${renderHeader()}<main class="classroom-shell topic-${topic.id}">${renderCatalogue(state)}<section class="lesson-center" aria-label="例题与讲解步骤"><div class="classroom-breadcrumb"><button data-action="menu" class="mobile-catalogue" aria-expanded="${state.menuOpen}">☰ 题目列表</button><span>应用题</span><i>/</i><span>${esc(topic.title)}</span><i>/</i><b>例题 ${String(state.lessonIndex + 1).padStart(2, '0')}</b></div><div class="classroom-title"><p class="eyebrow">${esc(lesson.level)} <span class="title-dash">—</span> ${esc(lesson.subtitle)}</p><h1>${esc(lesson.title)}</h1></div><article class="word-problem"><span class="problem-tag">${icon('book', 16)} 读一读题目</span><p>${esc(lesson.prompt)}</p>${lesson.structure ? `<div class="structure-strip"><span>结构分析</span><p>${esc(lesson.structure)}</p></div>` : ''}<div class="constant-condition"><span>${esc(lesson.conditionLabel ?? '不变的条件')}</span>${esc(lesson.assumption)}</div></article><section class="walkthrough-card"><header class="walkthrough-heading"><span><i></i> 分步图解</span><span>步骤 <b>${state.stepIndex + 1}</b> / ${lesson.steps.length}</span></header>${renderDiagram(step.diagram, state.paused, { selected: state.geoSelected, found: state.geoFound ?? [], message: state.geoMessage ?? '' })}<div class="working-equation ${formula ? '' : 'is-thinking'}"><span>${formula ? '这一步的算式' : '先观察数量关系'}</span><strong>${formula ? esc(formula) : (topic.id === 'surplus' ? '两次分法能直接比较吗？每人差多少？' : topic.id === 'ratio' ? '谁是1份？数量差对应几份？' : topic.id === 'sum-multiple' ? '总数一共对应几份？一份是多少？' : topic.id === 'geometry' ? '按顺序分类数，怎样才能不重不漏？' : '哪两个量对应？什么保持不变？')}</strong></div></section><nav class="lesson-timeline" aria-label="讲解步骤">${lesson.steps.map((item, index) => `<button data-action="step" data-index="${index}" class="timeline-item ${index === state.stepIndex ? 'is-current' : ''} ${index < state.stepIndex ? 'is-past' : ''}" ${index === state.stepIndex ? 'aria-current="step"' : ''}><i>${index < state.stepIndex ? icon('check', 13) : index + 1}</i><span>${esc(item.title)}</span></button>`).join('')}</nav><div class="variant-note">${icon('spark', 19)}<div><span>${lesson.sectionId === 'challenge' || lesson.sectionId === 'sum-challenge' ? '挑战的关键' : '这题多想哪一步？'}</span><p>${esc(lesson.connection)}</p></div></div><div class="lesson-bottom-nav"><button data-action="home" class="text-button">${icon('back', 16)} 回到首页</button>${lastStep ? lastLesson ? '<span class="course-finished">✓ 已到当前专题最后一道例题，可以自由回看</span>' : `<button data-action="next-lesson" class="text-button next-topic">下一道例题：${esc(lessons[state.lessonIndex + 1].title)} ${icon('arrow', 16)}</button>` : '<span>点击「下一步」，跟着图示一步步往下看。</span>'}</div></section><aside class="explanation-sidebar" aria-label="操作和说明"><div class="explanation-panel"><div class="panel-label">操作和说明 <span>逐步讲解</span></div><div class="step-type">步骤 ${state.stepIndex + 1} / ${lesson.steps.length}</div><h2 id="current-step-title" tabindex="-1">${esc(step.title)}</h2><p class="step-explanation" aria-live="polite">${esc(step.explanation)}</p><div class="animation-tools"><button data-action="replay" class="replay-button" aria-label="从第一步重播当前例题" title="从第一步重播当前例题">${icon('replay', 16)} 重播</button><button data-action="pause" class="replay-button" aria-pressed="${state.paused}">${state.paused ? '▷ 继续动画' : 'Ⅱ 暂停动画'}</button></div><div class="step-navigation"><button data-action="previous" class="secondary-button" ${state.stepIndex === 0 ? 'disabled' : ''}>${icon('back', 16)} 上一步</button><button data-action="next" class="primary-button" ${lastStep ? 'disabled' : ''}>下一步 ${icon('arrow', 16)}</button></div>${lastStep ? `<div class="lesson-conclusion"><b>这道例题讲完了</b><p>${esc(lesson.takeaway)}</p>${!lastLesson ? `<button data-action="next-lesson" class="primary-button">看下一道例题 ${icon('arrow', 16)}</button>` : '<span>随时从左侧选择一道题回看。</span>'}</div>` : ''}</div><div class="pitfall-panel"><span>${icon('bulb', 19)} 容易想错的地方</span><p>${esc(lesson.pitfall)}</p></div><div class="method-panel"><span>${esc(lesson.focusLabel ?? (lesson.unitQuantity ? '这题归到什么“一”' : topic.short+'的核心'))}</span><p>${esc(lesson.focus ?? lesson.unitQuantity ?? topic.method)}</p><div>${esc(lesson.method ?? topic.rule)}</div></div></aside></main>`;
}

export function renderApp(state) {
  if (state.view === 'home') return renderHome();
  if (state.view === 'java-catalog') return renderJavaCatalog();
  if (state.view === 'java-course' || state.view === 'java') return renderDataWarehouse(state);
  return renderLesson(state);
}

const root = typeof document === 'undefined' ? null : document.querySelector('#app');
let state = createInitialState();
function render() {
  if (!root) return;
  const scroll = root.querySelector('.topic-sidebar')?.scrollTop ?? 0;
  root.innerHTML = renderApp(state);
  document.title = state.view === 'java-catalog' ? 'Java 技术知识 · 课程分类' : state.view === 'java-course' || state.view === 'java' ? `Java 技术知识 · ${allWarehouseLessons.find(lesson => lesson.id === state.warehouseLessonId)?.title ?? '课程'}` : '慢慢学 · 三年级应用题';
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
    state = transition(state, {
      type,
      index: control.dataset.index ?? control.dataset.stepIndex,
      topicId: control.dataset.topicId,
      sectionId: control.dataset.sectionId,
      lessonId: control.dataset.lessonId,
      domainId: control.dataset.domainId,
      geoId: control.dataset.geoId,
    });
    render();
    const focusTarget = root.querySelector(`[data-action="${type}"]${control.dataset.topicId !== undefined ? `[data-topic-id="${control.dataset.topicId}"]` : ''}${control.dataset.sectionId !== undefined ? `[data-section-id="${control.dataset.sectionId}"]` : control.dataset.index !== undefined ? `[data-index="${control.dataset.index}"]` : control.dataset.lessonId !== undefined ? `[data-lesson-id="${control.dataset.lessonId}"]` : control.dataset.stepIndex !== undefined ? `[data-step-index="${control.dataset.stepIndex}"]` : control.dataset.domainId !== undefined ? `[data-domain-id="${control.dataset.domainId}"]` : control.dataset.geoId !== undefined ? `[data-geo-id="${control.dataset.geoId}"]` : ''}:not(:disabled)`);
    if (focusTarget) focusTarget.focus({ preventScroll: true });
    else root.querySelector('#current-step-title')?.focus({ preventScroll: true });
    if (oldState.view !== state.view || oldState.lessonIndex !== state.lessonIndex || oldState.topicId !== state.topicId || oldState.warehouseLessonId !== state.warehouseLessonId || oldState.javaDomain !== state.javaDomain) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  });
  window.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.target?.closest?.('input, textarea, select')) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (state.view === 'java-course' || state.view === 'java') {
      const next = transition(state, { type: event.key === 'ArrowRight' ? 'warehouse-next' : 'warehouse-previous' });
      if (next.warehouseStepIndex !== state.warehouseStepIndex) {
        event.preventDefault();
        state = next;
        render();
      }
    } else if (state.view === 'lesson') {
      const next = transition(state, { type: event.key === 'ArrowRight' ? 'next' : 'previous' });
      if (next.stepIndex !== state.stepIndex) {
        event.preventDefault();
        state = next;
        render();
      }
    }
  });
  render();
}
