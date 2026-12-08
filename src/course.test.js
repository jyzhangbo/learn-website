import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons, courseSections } from './course.js';
import { surplusSections } from './surplus.js';
import { renderApp, createInitialState, transition } from './app.js';

test('按单归一、双归一、综合、奥数四章组织七道参考结构的例题', () => {
  assert.deepEqual(courseSections.map(x => x.id), ['single', 'double', 'synthesis', 'challenge']);
  assert.deepEqual(lessons.map(x => x.kind), ['single-multiply', 'single-divide', 'single-transfer', 'double-multiply', 'double-divide', 'work-synthesis', 'team-challenge']);
  assert.deepEqual(lessons.map(x => x.answer), [240, 7, 15, 2000, 20, 2, 4]);
  assert.deepEqual(courseSections.map(s => lessons.filter(l => l.sectionId === s.id).length), [3, 2, 1, 1]);
  for (const lesson of lessons) assert.ok(lesson.structure && lesson.unitQuantity && lesson.method);
});

test('所有例题逐步算式正确，最终结果回答原问题', () => {
  for (const lesson of lessons) {
    assert.ok(lesson.steps.length >= 4);
    assert.ok(lesson.assumption && lesson.pitfall && lesson.connection);
    for (const step of lesson.steps) {
      assert.ok(step.title && step.explanation && step.diagram.caption);
      if (step.diagram.rows) for (const row of step.diagram.rows) {
        assert.ok(Number.isFinite(row.parts) && row.parts > 0);
        assert.ok(Number.isFinite(row.total) && row.total >= 0);
        assert.ok(row.label && row.unit);
      }
      if (step.calculation) {
        const { a, op, b, result } = step.calculation;
        const actual = { '+': () => a + b, '-': () => a - b, '×': () => a * b, '÷': () => a / b }[op]();
        assert.equal(actual, result, `${lesson.title}: ${step.title}`);
      }
    }
    assert.equal(lesson.steps.at(-1).calculation.result, lesson.answer);
  }
});

test('两次归一落到1人1小时或1车1趟，效率和实际总量一致', () => {
  assert.equal(600 / 4 / 3, 50);
  assert.equal(50 * 5 * 8, lessons[3].answer);
  assert.equal(48 / 6 / 4, 2);
  assert.equal(400 / (2 * 10), lessons[4].answer);
  assert.equal(12 * 8 * 10, 20 * 6 * 8);
  assert.equal(10 - 8, lessons[5].answer);
});

test('奥数题按同配比小组计算，不假定两种工人效率相同', () => {
  const challenge = lessons[6];
  assert.ok(challenge.pitfall.includes('不能'));
  assert.ok(challenge.steps.some(s => s.explanation.includes('1名模范职工和2名普通职工')));
  const planned = 6 * 14;
  const completed = 6 * 4;
  const remaining = planned - completed;
  assert.equal(remaining, 10 * 6);
  assert.equal(14 - (4 + remaining / 10), challenge.answer);
});

test('课程树呈现所有分章与乘除分支，盈亏节点只包含盈亏章节', () => {
  const unitary = renderApp(transition(createInitialState(), {type: 'start'}));
  for (const section of courseSections) assert.ok(unitary.includes(section.title));
  assert.ok(unitary.includes('乘法求总量') && unitary.includes('除法求份数'));
  const surplus = renderApp(transition(createInitialState(), {type:'select-topic', topicId:'surplus'}));
  const surplusNode = surplus.match(/<section class="catalogue-topic is-current">([\s\S]*?)<\/section>/)?.[1] ?? '';
  assert.ok(surplusNode);
  for (const section of surplusSections) assert.ok(surplusNode.includes(section.title));
  for (const section of courseSections.filter(section => !surplusSections.some(surplusSection => surplusSection.title === section.title))) {
    assert.ok(!surplusNode.includes(section.title));
  }
});

test('二维图示的一格和总量吻合，工作进度不会超出总工作量', () => {
  for (const lesson of lessons) for (const step of lesson.steps) {
    const { grid, work } = step.diagram;
    if (grid) {
      assert.ok(Number.isInteger(grid.rows) && grid.rows > 0);
      assert.ok(Number.isInteger(grid.cols) && grid.cols > 0);
      if (grid.value !== null) assert.equal(grid.rows * grid.cols * grid.value, grid.total);
    }
    if (work) {
      assert.ok(work.done >= 0 && work.done <= work.total);
      if (work.remaining !== undefined) assert.equal(work.done + work.remaining, work.total);
    }
  }
});
