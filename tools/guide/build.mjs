// tools/guide/build.mjs … 実務ガイド（/guide/）を _guide/articles/*.md から作る。
//   node tools/guide/build.mjs
// ⚠ guide/ 配下はすべて生成物。直接編集しない。外枠・記事末フォーム・監修者は /media/ と同じ部品（tools/media/render.mjs）。
// ⚠ LP・/media/・/norikae/ には書き込まない。
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { page, crumb, articleCrumb, breadcrumbLd, ctaBlock, stickyCta, ctaBand, ctaShort, shareHtml, AUTHOR, AUTHOR_LD, PUBLISHER_LD, SITE, MEDIA_NAME, COMPANY } from '../media/render.mjs';
import { ROOT, GROUPS, esc, artUrl, loadAll, place, render } from './lib.mjs';
import { CATS, CAT_BY_KEY, GUIDE_NAME } from './cats.mjs';

const OUT = resolve(ROOT, 'guide');
const FORM_SOURCE = '中小企業採用ラボ 実務ガイド（offerboxapp.com/guide/）';
const DISCLAIMER = `この記事は、${COMPANY}が新卒採用の実務向けに考え方をまとめた解説です。本文に出てくる会社や人、金額などの例は、断りがない限り架空のものです。制度・採用スケジュール・各サービスの仕様は、本文に記した時点のものです。変わることがありますので、実際の判断にあたっては一次情報をご確認ください。`;
const CSS = `/* /guide/assets/guide.css … 生成物。tools/guide/build.mjs が原本。基本は /media/assets/media.css */
.body blockquote.rei{margin:1.2em 0 1.8em;padding:1.1rem 1.3rem;border:1px solid #cfe0e4;border-left:4px solid #0B6C7F;border-radius:0 10px 10px 0;background:#f5fafb;color:#24292F}
.body blockquote.rei p{margin:0 0 .9em}
.body blockquote.rei p:last-child{margin-bottom:0}
.gtop .hubgrid{margin-bottom:1em}
.gcat{display:grid;gap:14px;grid-template-columns:repeat(3,minmax(0,1fr));list-style:none;margin:0 0 2em;padding:0}
.gcat a{display:block;height:100%;padding:1rem 1.1rem;border:1px solid var(--line);border-radius:10px;background:#fff;color:inherit}
.gcat a:hover{border-color:#0B6C7F}
.gcat b{display:block;color:#17262B;font-size:1.02rem}
.gcat small{display:block;margin:.1em 0 .4em;color:var(--ink-faint);font-size:.76rem}
.gcat span{display:block;font-size:.84rem;line-height:1.7;color:#454e59}
.gsec{font-size:1.2rem;margin:1.8em 0 .7em;color:#17262B}
.gcover{display:block;width:100%;height:auto;aspect-ratio:1200/630;border-radius:12px;margin:12px 0 18px;background:#eef8fb}
.refs{margin:2.2em 0 1.2em;padding:1rem 1.2rem;border:1px solid var(--line);border-radius:10px;background:#fafbfc}
.refs .refs__t{margin:0 0 .5em;padding:0;border:0;background:none;font-size:1rem;color:#17262B}
.refs ul{margin:0;padding-left:1.2em}
.refs li{margin:.35em 0;font-size:.88rem;line-height:1.7;overflow-wrap:anywhere}
.art-list a.has-thumb{display:grid;grid-template-columns:168px minmax(0,1fr);gap:14px;align-items:start}
.art-thumb{display:block;width:100%;height:auto;aspect-ratio:1200/630;border-radius:8px;background:#eef8fb}
@media (max-width:560px){.art-list a.has-thumb{grid-template-columns:112px minmax(0,1fr);gap:10px}}
@media (max-width:860px){.gcat{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.gcat{grid-template-columns:minmax(0,1fr)}}
`;

let wrote = 0;
const kept = new Set();
function write(rel, text) {
  const f = resolve(OUT, rel);
  kept.add(rel.split('/')[0]);
  if (existsSync(f) && readFileSync(f, 'utf8') === text) return;
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, text, 'utf8'); wrote += 1;
}
const gpage = (o, body) => page(o, body).replace('</head>', '<link rel="stylesheet" href="/guide/assets/guide.css">\n</head>');
const jpDate = (s) => `${s.slice(0, 4)}/${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}`;
const og = (k) => `/media/img/og/guide-${k}.jpg`;
const catUrl = (k) => `/guide/${k}/`;
// 記事ごとの画像（1200×630 WebP）。content-expansion/tools/article-art で作り guide/assets/cover/{slug}.webp に置く。無い記事は従来どおり（分類の共通OGP・画像なし）
const eyeOf = (slug) => (existsSync(resolve(OUT, 'assets/eye', `${slug}.webp`)) ? `/guide/assets/eye/${slug}.webp` : null); // 一覧用（短い言葉）
const coverOf = (slug) => (existsSync(resolve(OUT, 'assets/cover', `${slug}.webp`)) ? `/guide/assets/cover/${slug}.webp` : null);

/* ---------- 読み込み ---------- */
// sources: [{"t":"資料名","u":"https://…"}]
function sourcesOf(a) {
  if (!a.fm.sources) return [];
  try { return JSON.parse(a.fm.sources).filter((s) => s.t && /^https:\/\//.test(s.u)); } catch { throw new Error(`[guide] sources が読めません: ${a.file}`); }
}
const sourcesHtml = (l) => (l.length ? `<div class="refs"><h2 class="refs__t">参考資料</h2><ul>${l.map((s) => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join('')}</ul></div>` : '');
const ORDER = new Map(Object.keys(GROUPS).map((k, i) => [k, i]));
const arts = loadAll().map((a) => {
  const p = place(a.slug);
  if (!a.fm || !p) throw new Error(`[guide] 原稿が読めません: ${a.file}（先に check.mjs を通す）`);
  return { slug: a.slug, title: a.fm.title, desc: a.fm.description, pubDate: a.fm.pubDate, updated: a.fm.updated || a.fm.pubDate, sources: sourcesOf(a), ...p, ...render(a.body) };
}).sort((a, b) => ORDER.get(a.prefix) - ORDER.get(b.prefix) || a.slug.localeCompare(b.slug));
const n = (x) => x.toLocaleString('en-US');
const groupBy = (list, f) => { const m = new Map(); for (const x of list) { if (!m.has(f(x))) m.set(f(x), []); m.get(f(x)).push(x); } return m; };
const byCat = groupBy(arts, (a) => a.catKey), byPrefix = groupBy(arts, (a) => a.prefix), byAngle = groupBy(arts, (a) => `${a.catKey}/${a.angle}`);
const liveCats = CATS.filter((c) => byCat.has(c.key));

const acard = (a) => {
  const txt = `<span class="art-title">${esc(a.title)}</span><span class="art-desc">${esc(a.desc)}</span><span class="art-meta"><span class="tag">${esc(CAT_BY_KEY.get(a.catKey).name)}</span><span class="theme">${esc(a.target)}</span></span>`;
  const cv = eyeOf(a.slug) || coverOf(a.slug);
  return cv ? `<li><a class="has-thumb" href="${artUrl(a.slug)}"><img class="art-thumb" src="${cv}" alt="" width="1200" height="630" loading="lazy" decoding="async"><span>${txt}</span></a></li>` : `<li><a href="${artUrl(a.slug)}">${txt}</a></li>`;
};
const titles = (list) => `<ul class="alllist">${list.map((a) => `<li><a href="${artUrl(a.slug)}">${esc(a.title)}</a></li>`).join('')}</ul>`;
const pnav = (on) => `<nav class="pnav" aria-label="分類"><a href="/guide/"${on === '' ? ' class="on"' : ''}>すべて</a>${liveCats.map((c) => `<a href="${catUrl(c.key)}"${on === c.key ? ' class="on"' : ''}>${esc(c.name)}</a>`).join('')}</nav>`;
const sideCats = (on) => `<ul class="side-cats">${liveCats.map((c) => `<li><a href="${catUrl(c.key)}"${on === c.key ? ' class="on"' : ''}><span>${esc(c.name)}</span><span class="n">${n(byCat.get(c.key).length)}</span></a></li>`).join('')}</ul>`;

/* ---------- 記事 ---------- */
for (const a of arts) {
  const c = CAT_BY_KEY.get(a.catKey);
  const cover = coverOf(a.slug);
  const crumbs = [{ name: MEDIA_NAME, url: '/media/' }, { name: '実務ガイド', url: '/guide/' }, { name: c.name, url: catUrl(c.key) }, { name: a.title }];
  // 関連：同じ対象（例：営業職）の次の記事から6本。サイドは同じ切り口の別の対象から5本
  const sib = byPrefix.get(a.prefix), at = sib.indexOf(a);
  const rel = [...sib.slice(at + 1), ...sib.slice(0, at)].slice(0, 6);
  const ang = byAngle.get(`${a.catKey}/${a.angle}`), at2 = ang.indexOf(a);
  let side = [...ang.slice(at2 + 1), ...ang.slice(0, at2)].slice(0, 5);
  if (!side.length) side = [...sib.slice(at + 1), ...sib.slice(0, at)].slice(6, 11);
  const cta = { group: c.cta, slug: a.slug, title: a.title, hubLabel: `実務ガイド／${c.name}${a.target && c.by ? '／' + a.target : ''}` };
  const form = ctaBlock({ ...cta, source: FORM_SOURCE });
  const body = `<div class="wrap art-layout">
<main class="article">
  ${articleCrumb(crumbs)}
  <h1>${esc(a.title)}</h1>
  <p class="meta"><a class="meta-hub" href="${catUrl(c.key)}${c.by ? '#' + a.prefix : ''}">${esc(c.by ? a.target : c.name)}</a>${c.by ? `<a class="meta-theme" href="${catUrl(c.key)}">${esc(c.name)}</a>` : ''}
    <span class="meta-date">公開日 ${jpDate(a.pubDate)}${a.updated > a.pubDate ? `／更新日 ${jpDate(a.updated)}` : ''}</span></p>
  ${cover ? `<img class="gcover" src="${cover}" alt="" width="1200" height="630" decoding="async" fetchpriority="high">` : ''}
  <div class="body">
${a.lead}
  </div>
  <nav class="toc" aria-label="目次"><p class="toc__t">目次</p><ol>${a.heads.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ol></nav>
  <div class="body">
${a.html}
  </div>
  ${sourcesHtml(a.sources)}
  <div class="sources"><strong>この記事について</strong><p>${esc(DISCLAIMER)}</p><p class="lic">株式会社エージェントベスト／有料職業紹介事業 許可番号 13-ユ-316964</p></div>
  ${form}
  ${shareHtml(SITE + artUrl(a.slug), a.title)}
  ${rel.length ? `<section class="same-hub"><h2 class="block-title">関連記事<span class="block-sub">${esc(c.by ? a.target : c.name)}の他の記事</span></h2>
    <ul class="art-list">${rel.map(acard).join('')}</ul>
    <p class="more"><a href="${catUrl(c.key)}">${esc(c.name)}の記事をすべて見る →</a></p></section>` : ''}
  ${AUTHOR}
</main>
<aside class="art-side" aria-label="関連する記事と分類">
  ${side.length ? `<section class="side-box"><h2 class="side-t">${esc(ang.length > 1 ? '同じテーマの記事' : 'ほかの記事')}</h2><ol class="side-rank">${side.map((x) => `<li><a href="${artUrl(x.slug)}"><span class="t">${esc(x.title)}</span><span class="c">${esc(x.target)}</span></a></li>`).join('')}</ol></section>` : ''}
  <section class="side-box"><h2 class="side-t">実務ガイドの分類</h2>${sideCats(c.key)}</section>
  <div class="side-box side-cta side-sticky"><p class="side-cta__t">${esc(ctaShort(c.cta))}</p><p class="side-cta__d">成果が出るまで0円（完全成果報酬・1名20万円）。相談だけでもかまいません。</p><a class="btn btn-primary" href="#consult" data-cta="guide-side">相談する →</a></div>
</aside>
</div>
${stickyCta(cta)}`;
  const ld = [breadcrumbLd(crumbs), {
    '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.desc, inLanguage: 'ja',
    datePublished: a.pubDate, dateModified: a.updated, mainEntityOfPage: { '@type': 'WebPage', '@id': SITE + artUrl(a.slug) }, url: SITE + artUrl(a.slug),
    author: AUTHOR_LD, publisher: PUBLISHER_LD, image: SITE + (cover || og(c.key)), articleSection: c.name }];
  if (a.faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) });
  write(`${a.slug}/index.html`, gpage({ title: `${a.title}｜${MEDIA_NAME}`, desc: a.desc, canonical: SITE + artUrl(a.slug), ogType: 'article', ogImage: cover || og(c.key), extraJsonLd: ld }, body));
}

/* ---------- 分類ごとの一覧 ---------- */
for (const c of liveCats) {
  const list = byCat.get(c.key), crumbs = [{ name: MEDIA_NAME, url: '/media/' }, { name: '実務ガイド', url: '/guide/' }, { name: c.name }];
  const gs = [...groupBy(list, (a) => a.prefix)];
  const inner = c.by
    ? `<p class="blocklabel">${esc(c.by)}から選ぶ</p><div class="hubgrid">${gs.map(([k, l]) => `<a class="hubcard" href="#${k}"><span class="t">${esc(l[0].target)}</span><span class="c">${l.length}本</span></a>`).join('')}</div>
  ${gs.map(([k, l]) => `<h2 class="allh2" id="${k}">${esc(l[0].target)}<small>${l.length}本</small></h2>${titles(l)}`).join('\n  ')}`
    : `<ul class="art-list">${list.map(acard).join('')}</ul>`;
  write(`${c.key}/index.html`, gpage({ title: `${c.name}の記事一覧｜${GUIDE_NAME}`, desc: c.note, canonical: SITE + catUrl(c.key), ogImage: og(c.key), extraJsonLd: [breadcrumbLd(crumbs)] }, `${crumb(crumbs)}
<main class="wrap listing">
  <h1>${esc(c.name)}</h1>
  <p class="lead">${esc(c.note)}</p>
  ${pnav(c.key)}
  <p class="count">${n(list.length)}件</p>
  ${inner}
  ${ctaBand(c.cta, `guide-${c.key}`)}
</main>`));
}

/* ---------- トップ ---------- */
{
  const crumbs = [{ name: MEDIA_NAME, url: '/media/' }, { name: '実務ガイド' }];
  // 新着：公開日の新しい順。同じ日は企画の順
  const latest = arts.map((a, i) => [a, i]).sort((x, y) => y[0].pubDate.localeCompare(x[0].pubDate) || x[1] - y[1]).map((x) => x[0]);
  // 同じ対象ばかり並ばないように、1対象2本まで
  const cnt = {}, fresh = latest.filter((a) => (cnt[a.prefix] = (cnt[a.prefix] || 0) + 1) <= 2).slice(0, 10);
  const desc = '新卒採用を進める中小・中堅企業の採用担当者に向けて、職種・学部・学生の経験や志向・月・会社の状況ごとに、OfferBoxとスカウト採用の進め方を1ページ1問で解説します。';
  write('index.html', gpage({ title: `${GUIDE_NAME}｜新卒採用の「この場合は？」に1ページ1問で答える`, desc, canonical: `${SITE}/guide/`, ogImage: og('top'), extraJsonLd: [breadcrumbLd(crumbs)] }, `${crumb(crumbs)}
<main class="gtop">
  <section class="thero"><div class="wrap">
    <p class="thero__e">${esc(GUIDE_NAME)}</p>
    <h1>新卒採用の「この場合は？」に、<br><em>1ページ1問</em>で答える。</h1>
    <p class="thero__lead">${esc(desc)}</p>
    <p class="thero__cta"><a href="/#entry" data-cta="guide-top-hero">新卒採用を無料で相談する →</a>完全成果報酬・1名20万円（OfferBox運用代行）</p>
  </div></section>
  <div class="wrap listing">
    <h2 class="gsec">分類から探す</h2>
    <ul class="gcat">${liveCats.map((c) => `<li><a href="${catUrl(c.key)}"><b>${esc(c.name)}</b><small>${n(byCat.get(c.key).length)}本</small><span>${esc(c.note)}</span></a></li>`).join('')}</ul>
    <h2 class="gsec">新着記事</h2>
    <ul class="art-list">${fresh.map(acard).join('')}</ul>
    <p class="more"><a href="/guide/all/">実務ガイドの記事一覧（すべての記事）を見る →</a></p>
    <p class="more"><a href="/media/">都道府県・業種・採用の課題から探す（${esc(MEDIA_NAME)} 記事トップ）→</a></p>
    ${ctaBand('base', 'guide-top')}
  </div>
</main>`));
}

/* ---------- 全記事一覧 ---------- */
{
  const crumbs = [{ name: MEDIA_NAME, url: '/media/' }, { name: '実務ガイド', url: '/guide/' }, { name: '記事一覧' }];
  write('all/index.html', gpage({ title: `記事一覧（すべての記事）｜${GUIDE_NAME}`, desc: `${GUIDE_NAME}の全記事の一覧です。職種・学部・学生の経験や志向・月・会社の状況などの分類ごとに、すべての記事のタイトルを並べています。`, canonical: `${SITE}/guide/all/`, ogImage: og('top'), extraJsonLd: [breadcrumbLd(crumbs)] }, `${crumb(crumbs)}
<main class="wrap listing">
  <h1>実務ガイドの記事一覧</h1>
  <p class="count">${n(arts.length)}件</p>
  <nav class="allnav" aria-label="分類">${liveCats.map((c) => `<a href="#${c.key}">${esc(c.name)}</a>`).join('')}</nav>
  ${liveCats.map((c) => `<h2 class="allh2" id="${c.key}"><a href="${catUrl(c.key)}">${esc(c.name)}</a><small>${n(byCat.get(c.key).length)}本</small></h2>${c.by
    ? [...groupBy(byCat.get(c.key), (a) => a.prefix)].map(([, l]) => `<h3 class="allh3">${esc(l[0].target)}</h3>${titles(l)}`).join('')
    : titles(byCat.get(c.key))}`).join('\n  ')}
  ${ctaBand('base', 'guide-all')}
</main>`));
}

/* ---------- CSS・sitemap・掃除 ---------- */
write('assets/guide.css', CSS);
{
  const last = arts.reduce((m, a) => (a.updated > m ? a.updated : m), '2026-12-12');
  const u = [['/guide/', last, '0.8'], ['/guide/all/', last, '0.5'], ...liveCats.map((c) => [catUrl(c.key), last, '0.7']), ...arts.map((a) => [artUrl(a.slug), a.updated, '0.6'])];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${u.map(([l, d, p]) => `<url><loc>${SITE}${l}</loc><lastmod>${d}</lastmod><priority>${p}</priority></url>`).join('\n')}\n</urlset>\n`);
}
let removed = 0;
for (const e of readdirSync(OUT, { withFileTypes: true })) if (!kept.has(e.name)) { rmSync(resolve(OUT, e.name), { recursive: true, force: true }); removed += 1; }
console.log(`実務ガイド：記事 ${arts.length}本／分類 ${liveCats.length}／書き換え ${wrote}ファイル／削除 ${removed}`);
