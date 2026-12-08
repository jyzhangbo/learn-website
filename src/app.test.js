import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, transition, renderApp } from './app.js';
import { lessons } from './course.js';
import { topics } from './topics.js';

test('catalogue renders every topic as a collapsible hierarchy with section and lesson counts', () => {
  const state = transition(createInitialState(), { type: 'start' });
  const html = renderApp(state);
  assert.ok(html.includes('aria-label="课程目录"'));
  for (const topic of topics) {
    assert.ok(html.includes(`data-topic-id="${topic.id}"`));
    assert.ok(html.includes(topic.title));
    assert.ok(html.includes(`${topic.lessons.length} 题`));
    for (const section of topic.sections) assert.ok(html.includes(section.title));
  }
  assert.ok(html.includes('data-action="toggle-topic"'));
  assert.ok(html.includes('data-action="toggle-section"'));
  assert.ok(html.includes('data-action="select-lesson"'));
  assert.ok(html.includes('aria-expanded="true"'));
});

test('catalogue branch controls toggle independently and selecting a leaf opens its parent branch', () => {
  let state = createInitialState();
  assert.ok(state.expandedTopicIds.includes('unitary'));
  assert.ok(state.expandedSectionIds.includes('unitary:single'));

  state = transition(state, { type: 'toggle-topic', topicId: 'ratio' });
  assert.ok(state.expandedTopicIds.includes('ratio'));
  state = transition(state, { type: 'toggle-section', topicId: 'ratio', sectionId: 'exact-ratio' });
  assert.ok(state.expandedSectionIds.includes('ratio:exact-ratio'));
  state = transition(state, { type: 'select-lesson', topicId: 'ratio', index: 0 });
  assert.equal(state.topicId, 'ratio');
  assert.equal(state.lessonIndex, 0);
  assert.ok(state.expandedTopicIds.includes('ratio'));
  assert.ok(state.expandedSectionIds.includes('ratio:exact-ratio'));
});

test('next lesson opens its newly reached section in the catalogue', () => {
  let state = transition(createInitialState(), { type: 'start' });
  state = transition(state, { type: 'select-lesson', index: 4 });
  state = transition(state, { type: 'next-lesson' });
  assert.equal(state.lessonIndex, 5);
  assert.ok(state.expandedSectionIds.includes('unitary:synthesis'));
});

test('switching lessons resets steps; navigation clamps to the active lesson', () => {
  let state = transition(createInitialState(), { type: 'start' });
  state = transition(state, { type: 'step', index: 999 });
  assert.equal(state.stepIndex, lessons[0].steps.length - 1);
  state = transition(state, { type: 'select-lesson', index: 4 });
  assert.equal(state.lessonIndex, 4);
  assert.equal(state.stepIndex, 0);
  state = transition(state, { type: 'previous' });
  assert.equal(state.stepIndex, 0);
  state = transition(state, { type: 'step', index: 999 });
  assert.equal(state.stepIndex, lessons[4].steps.length - 1);
  state = transition(state, { type: 'select-lesson', index: 999 });
  assert.equal(state.lessonIndex, lessons.length - 1);
  state = transition(state, { type: 'next-lesson' });
  assert.equal(state.lessonIndex, lessons.length - 1);
});

test('replay restarts the current lesson at step one for all topics and clears pause', () => {
  for (const topicId of ['unitary', 'surplus', 'ratio']) {
    let state = transition(createInitialState(), { type: 'select-topic', topicId });
    state = transition(state, { type: 'select-lesson', index: 3 });
    state = transition(state, { type: 'step', index: 999 });
    state = transition(state, { type: 'pause' });
    const replayed = transition(state, { type: 'replay' });
    assert.equal(replayed.view, 'lesson');
    assert.equal(replayed.topicId, topicId);
    assert.equal(replayed.lessonIndex, 3);
    assert.equal(replayed.stepIndex, 0);
    assert.equal(replayed.paused, false);
    assert.equal(replayed.replayKey, state.replayKey + 1);
    assert.ok(renderApp(replayed).includes('从第一步重播当前例题'));
    const replayedAgain = transition(replayed, { type: 'replay' });
    assert.equal(replayedAgain.stepIndex, 0);
    assert.equal(replayedAgain.replayKey, replayed.replayKey + 1);
  }
});

test('every lesson renders a catalogue, central diagram, and explanation controls with no quiz', () => {
  for (let index = 0; index < lessons.length; index++) {
    const html = renderApp(transition(createInitialState(), { type: 'select-lesson', index }));
    for (const label of ['题目列表', '分步图解', '操作和说明']) assert.ok(html.includes(label));
    assert.ok(html.includes(lessons[index].prompt));
    assert.ok(!html.includes('<form') && !html.includes('检查答案'));
    assert.ok(html.includes('disabled'));
  }
});

test('all classified lessons render their own diagrams and equations', () => {
  assert.equal(lessons.length, 7);
  for (let lessonIndex = 0; lessonIndex < lessons.length; lessonIndex++) {
    const lesson = lessons[lessonIndex];
    for (let stepIndex = 0; stepIndex < lesson.steps.length; stepIndex++) {
      const step = lesson.steps[stepIndex];
      const html = renderApp({ ...createInitialState(), view: 'lesson', lessonIndex, stepIndex });
      assert.ok(html.includes(step.title));
      assert.ok(html.includes(step.explanation));
      assert.ok(html.includes(step.diagram.caption));
      assert.ok(!html.includes('undefined') && !html.includes('NaN'));
      if (step.calculation) {
        const { a, op, b, result, unit } = step.calculation;
        assert.ok(html.includes(`${a} ${op} ${b} = ${result}（${unit}）`));
      }
    }
  }
});
