import { lessons, courseSections } from './course.js';
import { surplusLessons, surplusSections } from './surplus.js';
import { ratioLessons, ratioSections } from './ratio.js';
import { andMultipleLessons, andMultipleSections } from './and-multiple.js';
import { geometryLessons, geometrySections } from './geometry.js';
export const topics = [
  { id: 'unitary', title: '归一问题', short: '归一', subtitle: '单归一到双归一，逐层进阶', description: '乘法求总量，除法求份数；再走进工作量综合与奥数挑战。', color: 'coral', lessons, sections: courseSections, pathLabel: '单归一 → 双归一 → 综合 → 挑战', method: '先找不变的一份量，再用它解决新问题。', rule: '总量 ÷ 份数 → 一份量' },
  { id: 'surplus', title: '盈亏问题', short: '盈亏', subtitle: '看懂剩缺，再处理隐藏变化', description: '基本型、同向型、隐藏条件型，循序进入综合与人数变化挑战。', color: 'teal', lessons: surplusLessons, sections: surplusSections, pathLabel: '基本 → 同向 → 隐藏 → 综合 → 挑战', method: '先看总共差多少，再看每人差多少。', rule: '总量差 ÷ 每人差 → 人数' },
  { id: 'ratio', title: '差倍问题', short: '差倍', subtitle: '从差与倍数，走向变化关系', description: '整倍入门，补齐非整倍，再找暗差、看变倍，最后挑战重叠面积。', color: 'lavender', lessons: ratioLessons, sections: ratioSections, pathLabel: '整倍 → 非整倍 → 暗差 → 变倍 → 挑战', method: '先确定谁是一份，把差对应到多出的份数。', rule: '数量差 ÷ 份数差 → 一份量' },
  { id: 'sum-multiple', title: '和倍问题', short: '和倍', subtitle: '从总和求份数，再处理数量变化', description: '整倍入门，接着看非整倍、转移、多对象和综合关系，最后挑战变化前后。', color: 'gold', lessons: andMultipleLessons, sections: andMultipleSections, pathLabel: '整倍 → 非整倍 → 变化 → 多对象 → 综合 → 奥数', method: '把总数换成份数相加，求出一份后再还原数量。', rule: '总和 ÷ 总份数 → 一份量' },
  { id: 'geometry', title: '图形计数', short: '图形', subtitle: '线段、射线与角，有序数清不重不漏', description: '先认清线段、射线与直线，再有序数线段、射线、组合角与复合图形。', color: 'sky', lessons: geometryLessons, sections: geometrySections, pathLabel: '认识 → 线段 → 射线 → 角 → 挑战', method: '先定起点或按基本图形分类，有序数清不重不漏。', rule: '基本数相加：n + (n−1) + … + 1' },
];
export function getTopic(id = 'unitary') { return topics.find(topic => topic.id === id) ?? topics[0]; }
