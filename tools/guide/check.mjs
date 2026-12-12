// tools/guide/check.mjs … 実務ガイドの原稿の検査。NG0・警告0で公開する。
//   node tools/guide/check.mjs                全部
//   node tools/guide/check.mjs --slug a,b,c   指定した記事だけ（文の使い回しは全記事と突き合わせる）
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, loadAll, place } from './lib.mjs';
import { CAT_BY_KEY } from './cats.mjs';

const arg = process.argv.indexOf('--slug');
const only = arg > 0 ? new Set(process.argv[arg + 1].split(',')) : null;

const PLAN = process.env.GUIDE_PLAN || resolve(ROOT, '../content-expansion/offerbox-guide/plan.tsv');
const plan = new Map();
if (existsSync(PLAN)) for (const l of readFileSync(PLAN, 'utf8').split(/\r?\n/).slice(1)) { const c = l.split('\t'); if (c[4]) plan.set(c[4], c[5]); }

const retired = JSON.parse(readFileSync(resolve(ROOT, 'tools/media/retired.json'), 'utf8'));
const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const NG_WORDS = [
  [/必ず(?!しも)/, '「必ず」'], [/確実(?:に|です)/, '「確実に／確実です」'], [/絶対に/, '「絶対に」'], [/間違いなく/, '「間違いなく」'],
  [/業界最大|No\.?\s?1(?!\d)|ナンバーワン/i, '最上級表現'], [/今すぐ|知らないと損/, '煽り'],
  [/地方企業/, '「地方企業」（→中小・中堅企業）'], [/採用できます|成功します|内定が取れます/, '成功の保証'],
  [/第[0-9０-９一二三四五六七八九十]+条/, '条文番号'],
  [/[0-9０-９]+月[0-9０-９]+日/, '月日（解禁日など）'],
  [/初期費用|キャンペーン/, '乗り換えキャンペーンの中身・初期費用'],
  [/承認率は[0-9]|有効求人倍率|平均年収|業界平均|内定率は[0-9]/, '統計'],
  [/最近の学生は|今どきの学生/, '学生を決めつける言い方'],
  [/ではないでしょうか/, '「〜ではないでしょうか」'],
  [/<[a-z/!]/i, '生のHTML'],
];
const NUM = /[0-9０-９][0-9０-９,，.]*\s*(?:%|％|パーセント|万円|万人|割(?![りっくれ当増引合])|千円|円|通)/g;
const HOUSE = /(?:当社|弊社|エージェントベスト)(?:では|は)[^。]{0,60}(?:しています|しております|行っています|お約束|確認しています|支援してきました)/;

const all = loadAll();
const mine = new Set(all.map((a) => a.slug));
const ng = [], warn = [];
const plain = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '');
const chars = (s) => plain(s).replace(/[\s|#>*-]/g, '').length;

// 文の使い回し：30字以上の同じ文、15字以上の同じ H2 が別の記事にあれば警告
const sent = new Map(), h2map = new Map();
for (const a of all) {
  const ss = new Set(plain(a.body).split(/[。\n]/).map((x) => x.replace(/^[\s>*|#-]+|[\s|]+$/g, '')).filter((x) => x.length >= 30));
  for (const s of ss) { if (!sent.has(s)) sent.set(s, []); sent.get(s).push(a.slug); }
  for (const m of a.body.matchAll(/^##\s+(.*)$/gm)) { const t = m[1].trim(); if (t.length >= 15) { if (!h2map.has(t)) h2map.set(t, []); h2map.get(t).push(a.slug); } }
  // 同じ切り口どうしの重なり（8文字の並び）
  const t = plain(a.body).replace(/[\s|#>*-]/g, ''); a.grams = new Set();
  for (let i = 0; i + 8 <= t.length; i += 1) a.grams.add(t.slice(i, i + 8));
}

for (const a of all) {
  if (only && !only.has(a.slug)) continue;
  const N = (m) => ng.push(`${a.slug}: ${m}`), W = (m) => warn.push(`${a.slug}: ${m}`);
  if (!a.fm) { N('frontmatter がありません'); continue; }
  const { fm, body } = a, p = place(a.slug);
  for (const k of ['title', 'slug', 'description', 'category', 'pubDate']) if (!fm[k]) N(`frontmatter に ${k} がありません`);
  if (fm.slug !== a.slug) N('slug がファイル名と違います');
  if (!p) N('企画表に無い slug です'); else if (fm.category !== p.catName) N(`category が違います（正：${p.catName}）`);
  if (plan.size && plan.get(a.slug) !== fm.title) N(`title が企画表と違います（正：${plan.get(a.slug)}）`);
  if ([...(fm.title || '')].length > 42) N('title が42字を超えています');
  const dl = [...(fm.description || '')].length; if (dl < 80 || dl > 120) N(`description が ${dl}字（80〜120字）`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fm.pubDate || '')) N('pubDate の形'); else if (fm.pubDate > today) N('pubDate が未来');

  const n = chars(body); if (n < 2500) N(`本文が短い（${n}字／2,500字以上）`); else if (n > 3900) W(`本文が長い（${n}字／3,500字が目安）`);
  const lead = body.split(/^##\s/m)[0].trim(), ll = chars(lead);
  if (lead.split(/\n\s*\n/).length !== 1) N('リードは1段落だけにする');
  if (ll < 140 || ll > 270) N(`リードが ${ll}字（150〜250字）`);
  const h2 = [...body.matchAll(/^##\s+(.*)$/gm)].map((m) => m[1].trim());
  if (h2.length < 4 || h2.length > 6) N(`H2 が ${h2.length}本（4〜6本）`);
  for (const t of h2) { const same = t.length >= 15 ? h2map.get(t).filter((s) => s !== a.slug) : []; if (same.length) W(`H2「${t}」が ${same.slice(0, 3).join('・')} と同じ`); }

  const blocks = body.split(/\n\s*\n|\n(?=#{2,4}\s)/).map((x) => x.trim()).filter(Boolean).flatMap((x) => /^#{2,4}\s/.test(x) && x.includes('\n') ? [x.slice(0, x.indexOf('\n')), x.slice(x.indexOf('\n') + 1).trim()] : [x]);
  const pos = blocks.map((b, i) => (b === '### エージェントベストの見解' ? i : -1)).filter((i) => i >= 0);
  if (pos.length !== 2) N(`「### エージェントベストの見解」が ${pos.length}か所（2か所）`);
  for (const i of pos) {
    const t = blocks[i + 1] || '', l = chars(t);
    if (/^([-*>|#]|\d+\.)/.test(t)) N('見解の中身は地の文の1段落にする');
    else if (l < 130 || l > 450) W(`見解が ${l}字（150〜400字）`);
    if (blocks[i + 2] && !/^#/.test(blocks[i + 2])) N('見解は1段落だけ。直後は見出しにする（枠の外に文がはみ出す）');
  }

  if (!/^\s*\|?[\s:|-]+\|[\s:|-]*$/m.test(body) && (body.match(/^\s*[-*]\s+/gm) || []).length < 4) N('表かチェックリストがありません');
  if (((body.match(/\*\*/g) || []).length) % 2) N('太字（**）の閉じ忘れ');
  if (/^#\s/m.test(body)) N('本文に H1');
  if (/^##+\s*(関連記事|あわせて読|出典|監修|お問い合わせ|ご相談)/m.test(body)) N('テンプレートが出す見出しが本文にある');

  for (const [rx, label] of NG_WORDS) { const m = rx.exec(plain(body) + '\n' + fm.description); if (m) N(`使えない表現：${label} …「${m[0]}」`); }
  const nums = [...plain(body).matchAll(NUM)].map((m) => m[0].replace(/\s/g, '')).filter((x) => !['20万円', '0円', '100%', '100％'].includes(x) && !/^[1-5１-５]通$/.test(x));
  if (nums.length) N(`数字の統計・金額が疑われる：${nums.slice(0, 4).join('、')}`);
  if ((body.match(/20万円/g) || []).length > 1) N('料金（20万円）は1記事1回まで');
  const hm = HOUSE.exec(plain(body)); if (hm) N(`当社の運用を作っている疑い：「${hm[0].slice(0, 40)}」`);

  const links = [...body.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1].replace(/^https:\/\/offerboxapp\.com(?=\/)/, ''));
  if (new Set(links).size < 3) N(`内部リンクが ${new Set(links).size}本（3本以上）`);
  for (const u of links) {
    let m;
    if ((m = /^\/guide\/([a-z0-9-]+)\/$/.exec(u))) { if (m[1] === a.slug) N('自分へのリンク'); else if (!mine.has(m[1]) && !CAT_BY_KEY.has(m[1]) && m[1] !== 'all') N(`リンク先がありません ${u}`); }
    else if ((m = /^\/media\/(hub\/)?([a-z0-9-]+)\/$/.exec(u))) { if (!existsSync(resolve(ROOT, `media/${m[1] || ''}${m[2]}/index.html`))) N(`リンク先がありません ${u}`); else if (!m[1] && retired[m[2]]) N(`転送済みのページです ${u}`); }
    else if (u !== '/norikae/') N(`使えないリンク ${u}`);
  }

  for (const [s, who] of sent) if (who.length > 1 && who.includes(a.slug)) W(`同じ文が ${who.filter((x) => x !== a.slug).slice(0, 3).join('・')} にもある：「${s.slice(0, 36)}…」`);
  for (const b of all) {
    if (b === a || !p) continue;
    const q = place(b.slug); if (!q || q.catKey !== p.catKey || (q.angle !== p.angle && q.prefix !== p.prefix)) continue;
    let c = 0; for (const g of a.grams) if (b.grams.has(g)) c += 1;
    const r = c / Math.min(a.grams.size, b.grams.size); if (r > 0.15) W(`${b.slug} と文章の重なりが大きい（${Math.round(r * 100)}%）`);
  }
}
console.log(`検査 ${only ? only.size : all.length}本  NG ${ng.length}件  警告 ${warn.length}件`);
for (const x of ng) console.log('  [NG] ' + x);
for (const x of warn) console.log('  [警告] ' + x);
if (only) for (const s of only) if (!mine.has(s)) { console.log(`  [NG] ${s}: 原稿がありません`); process.exitCode = 1; }
if (ng.length) process.exitCode = 1;
