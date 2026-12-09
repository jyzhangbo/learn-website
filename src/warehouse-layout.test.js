import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const styles = await readFile(new URL('../styles.css', import.meta.url), 'utf8');

test('warehouse classroom uses the available desktop viewport for its three-column layout', () => {
  assert.ok(/\.warehouse-shell\s*\{[^}]*width:\s*calc\(100%\s*-\s*32px\)/s.test(styles), 'desktop layout should use nearly the full viewport width');
  assert.ok(/\.warehouse-shell\s*\{[^}]*grid-template-columns:\s*minmax\(240px,\s*16vw\)\s+minmax\(0,\s*1fr\)\s+minmax\(370px,\s*24vw\)/s.test(styles), 'desktop layout should give the diagram and explanation room');
  assert.ok(/\.warehouse-center\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column/s.test(styles), 'center column should stretch to fill its available height');
  assert.ok(/\.warehouse-diagram-card\s*\{[^}]*flex:\s*1\s+1\s+auto/s.test(styles), 'diagram card should use the remaining center-column height');
});

test('warehouse classroom stacks its navigation and explanation on smaller screens', () => {
  assert.ok(/@media\s*\(max-width:\s*820px\)[^{]*\{[^}]*\.warehouse-shell\s*\{[^}]*grid-template-columns:\s*190px\s+minmax\(0,\s*1fr\)/s.test(styles), 'tablet layout should retain a readable course rail');
  assert.ok(/@media\s*\(max-width:\s*600px\)[^{]*\{[^}]*\.warehouse-shell\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column/s.test(styles), 'mobile layout should stack the classroom sections');
});
