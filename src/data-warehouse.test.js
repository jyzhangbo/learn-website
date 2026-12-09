import test from 'node:test';
import assert from 'node:assert/strict';
import { allWarehouseLessons } from './data-warehouse.js';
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
