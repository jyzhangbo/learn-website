import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const styles = await readFile(new URL('../styles.css', import.meta.url), 'utf8');

test('math classroom uses a wide three-column desktop layout with a flexible diagram', () => {
  assert.ok(/\.classroom-shell\s*\{[^}]*width:\s*calc\(100%\s*-\s*32px\)/s.test(styles), 'desktop classroom should use nearly the full viewport width');
  assert.ok(/\.classroom-shell\s*\{[^}]*grid-template-columns:\s*minmax\(250px,\s*16vw\)\s+minmax\(0,\s*1fr\)\s+minmax\(360px,\s*24vw\)/s.test(styles), 'desktop classroom should preserve readable sidebars around a large lesson area');
  assert.ok(/\.lesson-center\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column/s.test(styles), 'lesson content should fill the center column');
  assert.ok(/\.walkthrough-card\s*\{[^}]*flex:\s*1\s+1\s+auto/s.test(styles), 'the math illustration should use remaining viewport height');
  assert.ok(/\.step-explanation\s*\{[^}]*font-size:\s*17px/s.test(styles), 'step explanation should remain easy to read');
});

test('math classroom switches to tablet and mobile layouts at their breakpoints', () => {
  const tabletRule = styles.lastIndexOf('@media (max-width: 1120px) and (min-width: 641px)');
  const mobileRule = styles.lastIndexOf('@media (max-width: 640px)');
  assert.notEqual(tabletRule, -1);
  assert.ok(/\.classroom-shell\s*\{[^}]*grid-template-columns:\s*220px\s+minmax\(0,\s*1fr\)/s.test(styles.slice(tabletRule)), 'tablet layout should retain the course navigation');
  assert.ok(/\.classroom-shell\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column/s.test(styles.slice(mobileRule)), 'mobile layout should stack the classroom sections');
});
