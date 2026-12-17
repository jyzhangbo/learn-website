import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = process.cwd();
const destination = resolve(root, 'dist');
if (destination !== resolve(root, './dist')) throw new Error('Invalid build path');
await rm(destination, { recursive: true, force: true });
await mkdir('dist/src', { recursive: true });
for (const file of ['index.html', 'styles.css', 'src/app.js', 'src/home.js', 'src/data-warehouse.js', 'src/llm-diagram.js', 'src/course.js', 'src/surplus.js', 'src/topics.js', 'src/allocation-diagram.js', 'src/unit-diagram.js', 'src/ratio.js', 'src/ratio-diagram.js', 'src/and-multiple.js', 'src/geometry.js', 'src/geometry-diagram.js']) await cp(file, `dist/${file}`);
process.stdout.write('静态网站已生成到 dist/\n');
