// tools/guide/covers.mjs … 実務ガイドの記事ごとの画像（guide/assets/cover/{slug}.webp・1200×630 WebP）を作る。
//   node tools/guide/covers.mjs        （build.mjs の前に。同じ内容の画像はスキップするので毎回全件渡してよい）
// 画像の道具は agentbest/content-expansion の tools/article-art（Pillow・游ゴシック。Actions では作れないので手元で作って commit）。
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, loadAll, place } from './lib.mjs';
import { CAT_BY_KEY } from './cats.mjs';

const TOOL = process.env.ARTICLE_ART || 'C:/Users/user/content-expansion/tools/article-art';
const rows = [];
for (const a of loadAll()) {
  const p = place(a.slug);
  if (!a.fm || !p) continue;
  const c = CAT_BY_KEY.get(p.catKey);
  let badge = c.by && p.target ? p.target : c.name;
  if (badge.length > 16) badge = badge.slice(0, 15) + '…';
  rows.push(JSON.stringify({ site: 'offerbox', slug: a.slug, title: a.fm.title, badge, category: `${c.name} ${p.target || ''}`.trim(),
    out: resolve(ROOT, 'guide/assets/cover', `${a.slug}.webp`).replace(/\\/g, '/') }));
}
const list = join(mkdtempSync(join(tmpdir(), 'guide-covers-')), 'list.jsonl');
writeFileSync(list, rows.join('\n') + '\n', 'utf8');
const r = spawnSync('py', [join(TOOL, 'batch.py'), list], { stdio: 'inherit' });
process.exit(r.status ?? 1);
