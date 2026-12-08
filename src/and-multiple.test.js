import test from 'node:test';
import assert from 'node:assert/strict';
import { andMultipleLessons, andMultipleSections } from './and-multiple.js';
import { topics } from './topics.js';
import { createInitialState, renderApp, transition } from './app.js';

test('和倍专题按六种递进结构组织，每类都有对应例题', () => {
  assert.deepEqual(andMultipleSections.map(section => section.id), [
    'sum-exact', 'sum-adjusted', 'sum-changing', 'sum-three-amounts', 'sum-synthesis', 'sum-challenge',
  ]);
  assert.deepEqual(andMultipleLessons.map(lesson => lesson.sectionId), andMultipleSections.map(section => section.id));
  assert.equal(andMultipleLessons.length, 6);
  assert.deepEqual(andMultipleLessons.map(lesson => lesson.answer), [60, 48, 54, 45, 27, 92]);
  assert.equal(andMultipleLessons.at(-1).kind, 'transfer-challenge');
  assert.equal(andMultipleLessons.at(-1).level, '奥数挑战 · 选学');
});

test('六道题的答案同时符合总量与倍数、转移或相差条件', () => {
  assert.equal(20 + 60, 80); assert.equal(60, 20 * 3);
  assert.equal(20 + 48, 68); assert.equal(48, 20 * 2 + 8);
  assert.equal(54 + 18, 72); assert.equal(54 - 6, (18 + 6) * 2);
  assert.equal(15 + 30 + 45, 90); assert.equal(30, 15 * 2); assert.equal(45, 15 * 3);
  assert.equal(12 + 16 + 27, 55); assert.equal(16, 12 + 4); assert.equal(27, 12 * 2 + 3);
  assert.equal(92 + 28, 120); assert.equal(92 - 12, (28 + 12) * 2);
});

test('所有和倍例题的步骤算式正确，答案满足题目条件', () => {
  for (const lesson of andMultipleLessons) {
    assert.ok(lesson.structure && lesson.method && lesson.focus && lesson.pitfall);
    assert.ok(lesson.steps.length >= 4);
    for (const step of lesson.steps) {
      assert.ok(step.title && step.explanation && step.diagram.caption);
      if (step.calculation) {
        const { a, op, b, result } = step.calculation;
        const actual = { '+': () => a + b, '-': () => a - b, '×': () => a * b, '÷': () => a / b }[op]();
        assert.equal(actual, result, `${lesson.title}: ${step.title}`);
      }
      const html = renderApp({ ...createInitialState(), view: 'lesson', topicId: 'sum-multiple', lessonIndex: andMultipleLessons.indexOf(lesson), stepIndex: lesson.steps.indexOf(step) });
      assert.ok(html.includes(step.explanation) && html.includes(step.diagram.caption));
      assert.ok(!html.includes('undefined') && !html.includes('NaN'));
    }
    assert.equal(lesson.steps.at(-1).calculation.result, lesson.answer);
  }
});

test('和倍专题能从首页进入并显示章节目录与奥数挑战', () => {
  const topic = topics.find(item => item.id === 'sum-multiple');
  assert.ok(topic);
  assert.equal(topic.lessons, andMultipleLessons);
  let state = transition(createInitialState(), { type: 'select-topic', topicId: 'sum-multiple' });
  assert.equal(state.topicId, 'sum-multiple');
  const catalogue = renderApp(state);
  for (const section of andMultipleSections) assert.ok(catalogue.includes(section.title));
  assert.ok(catalogue.includes('奥数挑战'));
  state = transition(state, { type: 'select-lesson', index: andMultipleLessons.length - 1 });
  assert.ok(renderApp(state).includes('转移12颗后正好是2倍'));
});
