import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { geometryLessons, geometrySections } from './geometry.js';
import { renderGeometry } from './geometry-diagram.js';
import { topics } from './topics.js';
import { createInitialState, renderApp, transition } from './app.js';

test('图形计数专题包含5个章节与8道精讲例题，答案与结构完整', () => {
  assert.deepEqual(
    geometrySections.map(section => section.id),
    ['concepts', 'segments', 'rays', 'angles', 'challenge'],
  );
  assert.equal(geometryLessons.length, 8);
  assert.deepEqual(
    geometryLessons.map(lesson => lesson.id),
    [
      'geo-concepts',
      'geo-segments-basic',
      'geo-segments-tickets',
      'geo-rays-line',
      'geo-rays-vertex',
      'geo-angles-basic',
      'geo-angles-right',
      'geo-composite-challenge',
    ],
  );
  assert.deepEqual(
    geometryLessons.map(lesson => lesson.answer),
    [3, 6, 10, 8, 4, 6, 5, 9],
  );
  assert.equal(geometryLessons.at(-1).sectionId, 'challenge');
  assert.equal(geometryLessons.at(-1).level, '奥数挑战 · 选学');
});

test('所有图形计数例题的步骤算式正确，且渲染无错误或禁用元素', () => {
  const ops = { '+': (a, b) => a + b, '-': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
  for (let lessonIndex = 0; lessonIndex < geometryLessons.length; lessonIndex += 1) {
    const lesson = geometryLessons[lessonIndex];
    assert.ok(lesson.structure && lesson.method && lesson.focus && lesson.pitfall && lesson.takeaway);
    assert.ok(lesson.steps.length >= 4);
    for (let stepIndex = 0; stepIndex < lesson.steps.length; stepIndex += 1) {
      const step = lesson.steps[stepIndex];
      assert.ok(step.title && step.explanation && step.diagram?.type === 'geometry' && step.diagram.caption);
      if (step.calculation) {
        const { a, op, b, result } = step.calculation;
        assert.equal(ops[op](a, b), result, `${lesson.title}: ${step.title}`);
      }
      const html = renderApp({
        ...createInitialState(),
        view: 'lesson',
        topicId: 'geometry',
        lessonIndex,
        stepIndex,
      });
      assert.ok(html.includes(step.explanation));
      assert.ok(html.includes(step.diagram.caption));
      assert.ok(html.includes('geometry-scene'));
      assert.ok(!html.includes('undefined') && !html.includes('NaN'));
      assert.ok(!html.includes('<form') && !html.includes('检查答案'));
    }
    assert.equal(lesson.steps.at(-1).calculation.result, lesson.answer);
  }
});

test('首页展示第5个图形计数专题卡片，可进入课堂并渲染全部6种SVG模式', () => {
  const topic = topics.find(item => item.id === 'geometry');
  assert.ok(topic);
  assert.equal(topic.lessons, geometryLessons);
  assert.equal(topic.sections, geometrySections);

  const homeHtml = renderApp(createInitialState());
  assert.ok(homeHtml.includes('topic-geometry'));
  assert.ok(homeHtml.includes('图形计数'));
  assert.ok(homeHtml.includes('mini-geometry'));

  const state = transition(createInitialState(), { type: 'select-topic', topicId: 'geometry' });
  assert.equal(state.view, 'lesson');
  assert.equal(state.topicId, 'geometry');
  const classroomHtml = renderApp(state);
  assert.ok(classroomHtml.includes('classroom-shell topic-geometry'));
  for (const section of geometrySections) {
    assert.ok(classroomHtml.includes(section.title));
  }

  const seenModes = new Set();
  for (const lesson of geometryLessons) {
    const diagram = lesson.steps.at(-1).diagram;
    seenModes.add(diagram.mode);
    const svgHtml = renderGeometry(diagram, false, { selected: null, found: [], message: '' });
    assert.ok(svgHtml.includes('<svg'));
    assert.ok(svgHtml.includes(`geometry-mode-${diagram.mode}`));
  }
  assert.deepEqual([...seenModes].sort(), ['angles', 'composite', 'concepts', 'rays-line', 'rays-vertex', 'segments']);

  const rightAngleHtml = renderGeometry(geometryLessons[6].steps[0].diagram, false, {});
  assert.ok(rightAngleHtml.includes('geo-right-angle-mark'));
  const ticketsHtml = renderGeometry(geometryLessons[2].steps[0].diagram, false, {});
  assert.ok(ticketsHtml.includes('甲站') && ticketsHtml.includes('戊站'));
});

test('交互式数线段、数射线、数角与复合图形支持点亮、去重、校验与清空重数', () => {
  // 1. 数线段 (lessonIndex 1: geo-segments-basic)
  let state = transition(createInitialState(), { type: 'select-topic', topicId: 'geometry' });
  state = transition(state, { type: 'select-lesson', index: 1 });
  state = transition(state, { type: 'geo-point', geoId: 'A' });
  assert.equal(state.geoSelected, 'A');
  // Toggle off same point
  state = transition(state, { type: 'geo-point', geoId: 'A' });
  assert.equal(state.geoSelected, null);
  // Connect A and B
  state = transition(state, { type: 'geo-point', geoId: 'A' });
  state = transition(state, { type: 'geo-point', geoId: 'B' });
  assert.deepEqual(state.geoFound, ['A-B']);
  assert.equal(state.geoSelected, null);
  // Duplicate B and A
  state = transition(state, { type: 'geo-point', geoId: 'B' });
  state = transition(state, { type: 'geo-point', geoId: 'A' });
  assert.deepEqual(state.geoFound, ['A-B']);
  assert.equal(state.geoMessage, '这条线段已经数过啦');
  const litSegmentHtml = renderApp(state);
  assert.ok(litSegmentHtml.includes('is-user-lit'));
  assert.ok(litSegmentHtml.includes('这条线段已经数过啦'));
  // Reset
  state = transition(state, { type: 'geo-reset' });
  assert.deepEqual(state.geoFound, []);
  assert.equal(state.geoSelected, null);
  assert.equal(state.geoMessage, '');

  // 2. 数射线 (lessonIndex 3: geo-rays-line)
  state = transition(state, { type: 'select-lesson', index: 3 });
  state = transition(state, { type: 'geo-ray', geoId: 'A-left' });
  assert.deepEqual(state.geoFound, ['A-left']);
  state = transition(state, { type: 'geo-ray', geoId: 'A-left' });
  assert.equal(state.geoMessage, '这条射线已经数过啦');

  // 3. 数角 (lessonIndex 5: geo-angles-basic)
  state = transition(state, { type: 'select-lesson', index: 5 });
  assert.deepEqual(state.geoFound, []);
  state = transition(state, { type: 'geo-edge', geoId: '0' });
  state = transition(state, { type: 'geo-edge', geoId: '2' });
  assert.deepEqual(state.geoFound, ['0-2']);
  state = transition(state, { type: 'geo-edge', geoId: '2' });
  state = transition(state, { type: 'geo-edge', geoId: '0' });
  assert.equal(state.geoMessage, '这个角已经数过啦');

  // 4. 复合图形 (lessonIndex 7: geo-composite-challenge)
  state = transition(state, { type: 'select-lesson', index: 7 });
  // Invalid non-collinear pair B-E
  state = transition(state, { type: 'geo-point', geoId: 'B' });
  state = transition(state, { type: 'geo-point', geoId: 'E' });
  assert.deepEqual(state.geoFound, []);
  assert.ok(state.geoMessage.includes('不在同一条直线上'));
  // Valid pair A-E
  state = transition(state, { type: 'geo-point', geoId: 'A' });
  state = transition(state, { type: 'geo-point', geoId: 'E' });
  assert.deepEqual(state.geoFound, ['A-E']);

  // Step transition resets geo interaction state
  state = transition(state, { type: 'next' });
  assert.deepEqual(state.geoFound, []);
  assert.equal(state.geoSelected, null);
  assert.equal(state.geoMessage, '');
});

test('构建脚本包含图形计数课程与图解模块', async () => {
  const buildScript = await readFile(new URL('../scripts/build.mjs', import.meta.url), 'utf8');
  assert.ok(buildScript.includes("'src/geometry.js'"));
  assert.ok(buildScript.includes("'src/geometry-diagram.js'"));
});
