import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('static build includes every module imported by the new sum-multiple topic', () => {
  execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: process.cwd() });
  const topicModule = resolve('dist/src/topics.js');
  const lessonsModule = resolve('dist/src/and-multiple.js');

  assert.ok(existsSync(lessonsModule), 'dist must include the and-multiple lesson module');
  assert.match(readFileSync(topicModule, 'utf8'), /\.\/and-multiple\.js/);
});
