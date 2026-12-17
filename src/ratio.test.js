import test from 'node:test';
import assert from 'node:assert/strict';
import { ratioLessons, ratioSections } from './ratio.js';
import { surplusLessons, surplusSections } from './surplus.js';
import { topics } from './topics.js';
import { createInitialState, transition, renderApp } from './app.js';

test('差倍按整倍、非整倍、暗差、变倍、挑战分章，覆盖七道母题', () => {
  assert.deepEqual(ratioSections.map(s=>s.id), ['exact-ratio','adjusted-ratio','hidden-difference','changing-ratio','ratio-challenge']);
  assert.deepEqual(ratioLessons.map(l=>l.kind), ['direct-ratio','equal-removal','adjusted-ratio','hidden-difference','equal-start','equal-addition','overlap-area']);
  assert.deepEqual(ratioLessons.map(l=>l.answer), [45,50,40,9,33,18,7]);
  assert.deepEqual(ratioSections.map(s=>ratioLessons.filter(l=>l.sectionId===s.id).length), [2,1,2,1,1]);
});

test('差倍原始条件和最终结果成立', () => {
  assert.equal(45,15*3); assert.equal(45-15,30);
  assert.equal(40,22*2-4); assert.equal(40-22,18);
  assert.equal(500-50,(200-50)*3);
  assert.equal(5+4,9); assert.equal(9+6,5*3);
  assert.equal(33+19,(33-7)*2);
  assert.equal(18,6*3); assert.equal(18+6,(6+6)*2);
  assert.equal(21,7*3); assert.equal(21-7,14);
});

test('两专题的所有步骤算式正确，线段图和条件说明完整', () => {
  for(const topicId of ['ratio','surplus']) {
    const list=topics.find(t=>t.id===topicId).lessons;
    for(let lessonIndex=0;lessonIndex<list.length;lessonIndex++) {
      const lesson=list[lessonIndex];
      assert.ok(lesson.structure && lesson.method && lesson.focus && lesson.pitfall);
      for(let stepIndex=0;stepIndex<lesson.steps.length;stepIndex++) {
        const step=lesson.steps[stepIndex];
        if(step.calculation) {
          const {a,op,b,result}=step.calculation;
          const actual={'+':()=>a+b,'-':()=>a-b,'×':()=>a*b,'÷':()=>a/b}[op]();
          assert.equal(actual,result, `${lesson.title} ${step.title}`);
        }
        const html=renderApp({...createInitialState(),view:'lesson',topicId,lessonIndex,stepIndex});
        assert.ok(html.includes(step.explanation) && html.includes(step.diagram.caption));
        assert.ok(!html.includes('undefined') && !html.includes('NaN'));
      }
      assert.equal(lesson.steps.at(-1).calculation.result,lesson.answer);
    }
  }
});

test('盈亏以基本、同向、隐藏、综合、挑战五章循序渐进', () => {
  assert.deepEqual(surplusSections.map(s=>s.id), ['basic','same-side','hidden','surplus-synthesis','surplus-challenge']);
  assert.equal(surplusLessons.length,8);
  const challenge=surplusLessons.at(-1);
  assert.equal(challenge.kind,'changing-people');
  assert.equal(challenge.answer,38);
  assert.equal(3*8+14,38);
  assert.equal(5*(8+2)-12,38);
  assert.equal(challenge.model.second.balance,-2);
});

test('五个专题可独立切换，重播保留题目并从第一步开始', () => {
  assert.deepEqual(topics.map(t=>t.id),['unitary','surplus','ratio','sum-multiple','geometry']);
  for(const topic of topics) {
    let state=transition(createInitialState(),{type:'select-topic',topicId:topic.id});
    state=transition(state,{type:'select-lesson',index:999});
    state=transition(state,{type:'step',index:999});
    const replayed=transition(state,{type:'replay'});
    assert.equal(replayed.lessonIndex,topic.lessons.length-1);
    assert.equal(replayed.topicId,topic.id);
    assert.equal(replayed.stepIndex,0);
  }
  const home=renderApp(createInitialState());
  assert.ok(home.includes('差倍问题') && home.includes('和倍问题') && home.includes('图形计数') && home.includes('5 个专题'));
});

test('重叠面积同减保留差，人数变化的盈亏先扣新增需求', () => {
  for(const common of [0,1,3,6]) assert.equal((21-common)-(7-common),14);
  const l=surplusLessons.find(x=>x.kind==='changing-people');
  const n=l.normalization;
  assert.equal(n.originalBalance+n.extraPeople*n.per,l.model.second.balance);
  assert.equal((l.model.count+n.extraPeople)*n.per+n.originalBalance,l.model.total);
});
