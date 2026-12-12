// tools/guide/lib.mjs … 原稿（_guide/articles/*.md）の読み込みと Markdown→HTML。依存パッケージなし。
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATS } from './cats.mjs';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '../..');
export const SRC = resolve(ROOT, '_guide/articles');
export const GROUPS = JSON.parse(readFileSync(resolve(HERE, 'groups.json'), 'utf8'));
const PREFIXES = Object.keys(GROUPS).sort((a, b) => b.length - a.length);

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const artUrl = (slug) => `/guide/${slug}/`;

/** slug → { prefix, angle, catName, target }。企画表に無い slug は null */
export function place(slug) {
  const prefix = PREFIXES.find((p) => slug.startsWith(p + '-'));
  if (!prefix) return null;
  const [catName, target] = GROUPS[prefix];
  return { prefix, angle: slug.slice(prefix.length + 1), catName, target, catKey: CATS.find((c) => c.name === catName).key };
}

export function parse(raw) {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw.replace(/^﻿/, '').replace(/\r\n/g, '\n'));
  if (!m) return null;
  const fm = {};
  for (const ln of m[1].split('\n')) {
    const kv = /^([A-Za-z]+)\s*:\s*(.*)$/.exec(ln);
    if (kv) fm[kv[1]] = kv[2].trim().replace(/^"([\s\S]*)"$/, '$1').replace(/^'([\s\S]*)'$/, '$1');
  }
  return { fm, body: m[2].trim() };
}

export function loadAll() {
  return readdirSync(SRC).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const slug = f.slice(0, -3);
    const p = parse(readFileSync(resolve(SRC, f), 'utf8'));
    return { file: f, slug, ...(p || { fm: null, body: '' }) };
  });
}

function inline(s) {
  return esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
      const own = u.replace(/^https:\/\/offerboxapp\.com(?=\/)/, '');
      return /^https?:/.test(own) ? `<a href="${own}" target="_blank" rel="noopener">${t}</a>` : `<a href="${own}">${t}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

const isSep = (s) => /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(s || '') && s.includes('-');
const isList = (s) => /^\s*[-*]\s+/.test(s);
const isOl = (s) => /^\s*\d+\.\s+/.test(s);

/** Markdown → { lead, html, heads, faq }。lead は最初の H2 より前の段落 */
export function render(body) {
  const lines = body.split('\n');
  const out = [], heads = [], faq = [];
  let lead = null, inFaq = false, q = null, i = 0;
  const text = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '');
  while (i < lines.length) {
    const ln = lines[i];
    if (!ln.trim()) { i += 1; continue; }
    const h = /^(#{2,4})\s+(.*)$/.exec(ln);
    if (h) {
      const lv = h[1].length, t = h[2].trim();
      if (lead === null) { lead = out.join('\n'); out.length = 0; }
      if (lv === 2) {
        const id = `h${heads.length + 1}`;
        heads.push({ id, text: text(t) });
        inFaq = /よくある質問/.test(t); q = null;
        out.push(`<h2 id="${id}">${inline(t)}</h2>`);
      } else if (t === 'エージェントベストの見解') {
        q = null;
        out.push(`<h3 class="insight">${esc(t)}</h3>`);
      } else {
        if (inFaq && lv === 3) { q = { q: text(t).replace(/^Q[.．:：]?\s*/, ''), a: '' }; faq.push(q); }
        out.push(`<h${lv}${inFaq && lv === 3 ? ' class="qa-q"' : ''}>${inline(t)}</h${lv}>`);
      }
      i += 1; continue;
    }
    if (ln.includes('|') && isSep(lines[i + 1])) {
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const hd = cells(ln); i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) { rows.push(cells(lines[i])); i += 1; }
      out.push(`<div class="tw"><table><thead><tr>${hd.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>`
        + rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>');
      continue;
    }
    if (isList(ln) || isOl(ln)) {
      const ol = !isList(ln), test = ol ? isOl : isList, items = [];
      while (i < lines.length && test(lines[i])) { items.push(lines[i].replace(ol ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/, '').replace(/^\[[ x]\]\s*/, '')); i += 1; }
      const tag = ol ? 'ol' : 'ul';
      if (q) q.a += items.map(text).join(' ');
      out.push(`<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</${tag}>`);
      continue;
    }
    if (/^\s*>/.test(ln)) {
      // 例文。空の「>」は段落の区切り、続く行は改行
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) { buf.push(lines[i].replace(/^\s*>\s?/, '')); i += 1; }
      const paras = buf.join('\n').split(/\n\s*\n/).filter((x) => x.trim());
      out.push(`<blockquote class="rei">${paras.map((p) => `<p>${p.trim().split('\n').map(inline).join('<br>')}</p>`).join('')}</blockquote>`);
      continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^#{2,4}\s/.test(lines[i]) && !isList(lines[i]) && !isOl(lines[i])
      && !/^\s*>/.test(lines[i]) && !(lines[i].includes('|') && isSep(lines[i + 1]))) { buf.push(lines[i].trim()); i += 1; }
    if (q) q.a += buf.map(text).join('');
    out.push(`<p>${buf.map(inline).join('')}</p>`);
  }
  if (lead === null) { lead = ''; }
  return { lead, html: out.join('\n'), heads, faq: faq.filter((x) => x.a) };
}
