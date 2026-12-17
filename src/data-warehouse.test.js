import test from 'node:test';
import assert from 'node:assert/strict';
import { allWarehouseLessons, warehouseSections } from './data-warehouse.js';
import { createInitialState, renderApp, transition } from './app.js';

test('warehouse lessons give layered modeling and engineering topics enough detail', () => {
  const expectedStepCounts = {
    'warehouse-purpose': 4,
    'oltp-olap': 4,
    'warehouse-layers': 5,
    'dimensional-model': 5,
    'etl-elt': 4,
    'batch-stream': 4,
    'data-quality': 5,
    'java-role': 5,
    'netty-overview': 4,
    'netty-reactor': 5,
    'netty-channel': 4,
    'netty-pipeline': 5,
    'netty-bytebuf': 4,
    'netty-framing': 5,
    'llm-token-embedding': 4,
    'llm-attention': 5,
    'llm-autoregressive': 4,
    'llm-training': 4,
    'llm-kv-cache': 5,
    'llm-rag': 5,
    'llm-agent-mcp': 5,
  };

  for (const lesson of allWarehouseLessons) {
    assert.equal(lesson.steps.length, expectedStepCounts[lesson.id], `${lesson.title} should have a detailed step sequence`);
    for (const step of lesson.steps) {
      assert.ok(step.title.length > 2);
      assert.ok(step.explanation.length >= 40, `${lesson.title} / ${step.title} needs a fuller explanation`);
      assert.ok(step.note.length >= 14, `${lesson.title} / ${step.title} needs a useful example or note`);
    }
  }
});

test('Netty courses appear under their own chapter and explain core components', () => {
  const section = warehouseSections.find(item => item.id === 'netty');
  assert.ok(section, 'Netty should have a dedicated course chapter');
  assert.equal(section.title, '05. Netty 核心原理');
  assert.deepEqual(section.lessons.map(item => item.id), [
    'netty-overview',
    'netty-reactor',
    'netty-channel',
    'netty-pipeline',
    'netty-bytebuf',
    'netty-framing',
  ]);

  const state = transition(createInitialState(), { type: 'select-warehouse-lesson', lessonId: 'netty-pipeline' });
  const html = renderApp(state);
  assert.ok(html.includes('05. Netty 核心原理'));
  assert.ok(html.includes('Java 技术知识'));
  assert.ok(html.includes('Pipeline 与 Handler'));
  assert.ok(html.includes('ChannelPipeline'));
});

test('Java entry opens a subject chooser with data warehouse and Netty as parallel subjects', () => {
  const state = transition(createInitialState(), { type: 'java-home' });
  const html = renderApp(state);

  assert.equal(state.view, 'java-catalog');
  assert.ok(html.includes('data-action="select-java-domain" data-domain-id="warehouse"'));
  assert.ok(html.includes('data-action="select-java-domain" data-domain-id="netty"'));
  assert.ok(html.includes('data-action="select-java-domain" data-domain-id="llm"'));
  assert.ok(html.includes('数据仓库'));
  assert.ok(html.includes('Netty'));
  assert.ok(html.includes('大模型底层原理'));
  assert.ok(html.includes('8 个专题'));
  assert.ok(html.includes('6 个专题'));
  assert.ok(html.includes('7 个专题'));
});

test('opening a Java subject limits the lesson directory to that subject', () => {
  let state = transition(createInitialState(), { type: 'java-home' });
  state = transition(state, { type: 'select-java-domain', domainId: 'netty' });
  const html = renderApp(state);

  assert.equal(state.view, 'java-course');
  assert.equal(state.javaDomain, 'netty');
  assert.equal(state.warehouseLessonId, 'netty-overview');
  assert.ok(html.includes('Netty 核心原理'));
  assert.ok(!html.includes('数仓分层'));
});

test('Java course directories stay expanded while navigating lessons', () => {
  let state = transition(createInitialState(), { type: 'java-home' });
  state = transition(state, { type: 'select-java-domain', domainId: 'netty' });
  state = transition(state, { type: 'expand-warehouse-section', sectionId: 'netty' });
  state = transition(state, { type: 'select-warehouse-lesson', lessonId: 'netty-pipeline' });
  const html = renderApp(state);

  assert.ok(html.includes('Pipeline 与 Handler'));
  assert.ok(html.includes('data-action="expand-warehouse-section"'));
  assert.ok(!html.includes('data-action="toggle-warehouse-section"'));
  assert.ok(!html.includes('class="warehouse-course-lessons" hidden'));
});

test('Netty diagram focus follows every explanation step', () => {
  for (const lesson of allWarehouseLessons.filter(item => item.id.startsWith('netty-'))) {
    for (let index = 0; index < lesson.steps.length; index++) {
      const state = transition(createInitialState(), { type: 'select-warehouse-lesson', lessonId: lesson.id });
      const html = renderApp(transition(state, { type: 'warehouse-step', index }));
      assert.ok(html.includes(`node-${lesson.steps[index].focus} is-focused`), `${lesson.title} / ${lesson.steps[index].title} should highlight its related diagram node`);
    }
  }
});

test('warehouse lessons render and navigate every expanded explanation step', () => {
  const lesson = allWarehouseLessons.find(item => item.id === 'warehouse-layers');
  let state = transition(createInitialState(), { type: 'select-warehouse-lesson', lessonId: lesson.id });

  for (let index = 0; index < lesson.steps.length; index++) {
    const html = renderApp(state);
    assert.ok(html.includes(lesson.steps[index].title));
    assert.ok(html.includes(lesson.steps[index].explanation));
    assert.ok(html.includes(`步骤 ${index + 1} / ${lesson.steps.length}`));
    if (index < lesson.steps.length - 1) state = transition(state, { type: 'warehouse-next' });
  }

  assert.equal(state.warehouseStepIndex, lesson.steps.length - 1);
  assert.equal(transition(state, { type: 'warehouse-next' }).warehouseStepIndex, lesson.steps.length - 1);
});

test('each warehouse step highlights a related part of its diagram', () => {
  for (const lesson of allWarehouseLessons) {
    for (let index = 0; index < lesson.steps.length; index++) {
      const state = transition(createInitialState(), { type: 'select-warehouse-lesson', lessonId: lesson.id });
      const html = renderApp(transition(state, { type: 'warehouse-step', index }));
      assert.ok(html.includes('is-focused'), `${lesson.title} / ${lesson.steps[index].title} should highlight its diagram`);
    }
  }
});

test('LLM subject opens its 3-chapter curriculum and highlights diagram nodes on every step', () => {
  let state = transition(createInitialState(), { type: 'java-home' });
  state = transition(state, { type: 'select-java-domain', domainId: 'llm' });
  const initialHtml = renderApp(state);

  assert.equal(state.view, 'java-course');
  assert.equal(state.javaDomain, 'llm');
  assert.equal(state.warehouseLessonId, 'llm-token-embedding');
  assert.ok(initialHtml.includes('大模型底层原理'));
  assert.ok(initialHtml.includes('01. 文本与注意力'));
  assert.ok(initialHtml.includes('02. 生成、训练与推理'));
  assert.ok(initialHtml.includes('03. Java 工程落地'));
  assert.ok(!initialHtml.includes('数仓分层'));
  assert.ok(!initialHtml.includes('Netty 核心原理'));

  const llmLessons = allWarehouseLessons.filter(item => item.domain === 'llm');
  assert.equal(llmLessons.length, 7);
  for (const lesson of llmLessons) {
    for (let index = 0; index < lesson.steps.length; index++) {
      const lessonState = transition(state, { type: 'select-warehouse-lesson', lessonId: lesson.id });
      const stepState = transition(lessonState, { type: 'warehouse-step', index });
      const html = renderApp(stepState);
      assert.ok(html.includes(`node-${lesson.steps[index].focus} is-focused`), `${lesson.title} / ${lesson.steps[index].title} should highlight node-${lesson.steps[index].focus}`);
      assert.ok(html.includes(`步骤 ${index + 1} / ${lesson.steps.length}`));
    }
  }
});
