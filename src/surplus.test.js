import test from 'node:test';
import assert from 'node:assert/strict';
import { surplusLessons } from './surplus.js';
import { topics } from './topics.js';
import { createInitialState, transition, renderApp } from './app.js';

test('盈亏包含八种递进结构，每种标准化分法都还原同一总量', () => {
  assert.deepEqual(surplusLessons.map(l => l.kind), ['mixed', 'exact', 'two-surpluses', 'two-deficits', 'hidden-balance', 'hidden-share', 'indirect-count', 'changing-people']);
  for (const lesson of surplusLessons) {
    const { count, total, first, second } = lesson.model;
    assert.equal(first.per * count + first.balance, total);
    assert.equal(second.per * count + second.balance, total);
    assert.ok(second.per > first.per);
    assert.ok(lesson.steps.length >= 5);
    for (const step of lesson.steps) {
      assert.ok(step.explanation && step.diagram.caption && step.diagram.mode);
      if (step.calculation) {
        const { a, op, b, result } = step.calculation;
        const actual = { '+': () => a + b, '-': () => a - b, '×': () => a * b, '÷': () => a / b }[op]();
        assert.equal(actual, result, `${lesson.title} ${step.title}`);
      }
    }
    assert.equal(lesson.steps.at(-1).calculation.result, lesson.answer);
  }
});

test('母题明确剩缺相加，两盈和两亏只计算差', () => {
  assert.ok(surplusLessons[0].steps.some(s => s.calculation?.op === '+' && s.calculation.result === 5));
  assert.ok(surplusLessons[2].steps.some(s => s.calculation?.op === '-' && s.calculation.result === 10));
  assert.ok(surplusLessons[3].steps.some(s => s.calculation?.op === '-' && s.calculation.result === 10));
});

test('首页五个专题切换会重置例题与步骤', () => {
  const home = renderApp(createInitialState());
  assert.ok(home.includes('归一问题') && home.includes('盈亏问题') && home.includes('图形计数'));
  assert.equal(topics.length, 5);
  let state = transition(createInitialState(), { type: 'start' });
  state = transition(state, { type: 'step', index: 3 });
  state = transition(state, { type: 'select-topic', topicId: 'surplus' });
  assert.equal(state.topicId, 'surplus');
  assert.equal(state.stepIndex, 0);
  assert.equal(state.lessonIndex, 0);
  state = transition(state, { type: 'step', index: 999 });
  assert.equal(state.stepIndex, surplusLessons[0].steps.length - 1);
  state = transition(state, { type: 'select-topic', topicId: 'unitary' });
  assert.equal(state.stepIndex, 0);
  assert.equal(state.topicId, 'unitary');
});

test('盈亏的每一步都有分配图解、操作说明，没有答题表单', () => {
  for (let lessonIndex = 0; lessonIndex < surplusLessons.length; lessonIndex++) {
    const lesson = surplusLessons[lessonIndex];
    for (let stepIndex = 0; stepIndex < lesson.steps.length; stepIndex++) {
      const html = renderApp({ ...createInitialState(), view: 'lesson', topicId: 'surplus', lessonIndex, stepIndex });
      assert.ok(html.includes(lesson.title) && html.includes(lesson.prompt));
      assert.ok(html.includes(lesson.steps[stepIndex].explanation));
      assert.ok(html.includes('分步图解') && html.includes('操作和说明'));
      assert.ok(!html.includes('NaN') && !html.includes('undefined') && !html.includes('<form'));
    }
  }
});

test('盈亏总差除以每人差与人数一致，专题末尾不会串入另一专题', () => {
  for (const { model } of surplusLessons) {
    const totalDifference = model.first.balance - model.second.balance;
    const perDifference = model.second.per - model.first.per;
    assert.equal(totalDifference / perDifference, model.count);
  }
  let state = transition(createInitialState(), { type: 'select-topic', topicId: 'surplus' });
  state = transition(state, { type: 'select-lesson', index: surplusLessons.length - 1 });
  state = transition(state, { type: 'step', index: 999 });
  state = transition(state, { type: 'next' });
  assert.equal(state.stepIndex, surplusLessons.at(-1).steps.length - 1);
  state = transition(state, { type: 'next-lesson' });
  assert.equal(state.topicId, 'surplus');
  assert.equal(state.lessonIndex, surplusLessons.length - 1);
});
