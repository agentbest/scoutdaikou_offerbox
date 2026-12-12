// tools/guide/next.mjs … 次に書く記事を企画表の No 順に出す（原稿がまだ無いもの）。
//   node tools/guide/next.mjs --stats    node tools/guide/next.mjs -n 100
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, SRC } from './lib.mjs';
const PLAN = process.env.GUIDE_PLAN || resolve(ROOT, '../content-expansion/offerbox-guide/plan.tsv');
const rows = readFileSync(PLAN, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split('\t'));
const todo = rows.filter((c) => c[6] !== '保留' && !existsSync(resolve(SRC, `${c[4]}.md`)));
if (process.argv.includes('--stats')) console.log(`計画 ${rows.length}本／残り ${todo.length}本`);
else { const i = process.argv.indexOf('-n'); for (const c of todo.slice(0, i > 0 ? +process.argv[i + 1] : 10)) console.log([c[0], c[4], c[5], c[1], c[3]].join('\t')); }
