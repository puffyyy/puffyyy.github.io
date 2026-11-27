import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { researchHtml, news, awards, education } from '../homepage-content.mjs';
const root = new URL('../', import.meta.url);
const path = new URL('dist/index.html', root);
const html = readFileSync(path, 'utf8');
const papers = JSON.parse(readFileSync(new URL('publications.json', root), 'utf8'));
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
for (const p of papers) {
  const article = html.match(new RegExp(`<article class="paper" id="${p.id}"[^>]*>[\\s\\S]*?</article>`))?.[0];
  assert(article, `Missing B paper ${p.id}`);
  for (const text of [p.title, p.venue, p.summary, ...p.authors]) assert(article.includes(escape(text)), `Missing ${p.id} content: ${text}`);
  for (const author of p.equalContribution) assert(article.includes(`${author === 'Donglin Yang' ? `<strong>${author}</strong>` : author}<sup>*</sup>`), `Missing equal contribution: ${author}`);
  for (const field of ['paper', 'project', 'code', 'dataset', 'video']) if (p[field]) assert(article.includes(`href="${escape(p[field])}"`), `Missing ${p.id} ${field}`);
  if (p.track) assert(article.includes(escape(p.track)), `Missing ${p.id} track`);
  assert(article.includes(`data-cite="${p.id}"`));
}
for (const content of [researchHtml, ...news.map(([, text]) => text), ...awards]) {
  assert(html.includes(content), 'B must include all original research, news, and award content');
}
for (const item of education) for (const value of Object.values(item)) assert(html.includes(value), `Missing education detail: ${value}`);
for (const detail of ['Prof. Ke Xu', 'Prof. Si Liu', 'lk__01', 'Beijing, China', 'mailto:yangdonglin@buaa.edu.cn', 'https://github.com/puffyyy']) assert(html.includes(detail), `Missing B profile detail: ${detail}`);
const config = JSON.parse(readFileSync(new URL('visitor-map.json', root), 'utf8'));
if (config.scriptUrl) {
  assert(html.includes(`data-widget-url="${escape(config.scriptUrl)}"`));
  assert(html.includes(`data-site-origin="${new URL(config.siteUrl).origin}"`));
  assert(html.includes('src="visitor-map.js"'));
}
assert(!html.includes('data-filter='), 'Show all publications without category filters');
assert(!html.includes('data-category='), 'Remove publication category labels');
assert(!html.includes('Selected research'), 'Remove the research heading');
assert(html.includes('<dialog class="citation-dialog"'));
assert(/src="app\.js\?v=[a-f0-9]+"/.test(html));
assert(!html.includes('class="site-nav"'), 'B must keep the requested header removal');
assert(!html.includes('Vision. Language. Action.'), 'B must keep the requested text removal');
assert(!html.includes('preview-bar'), 'Remove the design selector');
assert.equal([...html.matchAll(/class="dock-item"/g)].length, 4, 'The footer should retain four links');
assert(!html.includes('chatgpt.com'), 'Remove the ChatGPT footer link');
for (const route of ['a', 'c']) assert(!existsSync(new URL(`dist/designs/${route}/`, root)), 'Remove discarded design output');
assert(!html.includes('name="robots" content="noindex"'), 'The main homepage must remain indexable');
for (const [route, target] of [['designs/', '../'], ['designs/b/', '../../']]) {
  const redirect = readFileSync(new URL(`dist/${route}index.html`, root), 'utf8');
  assert(redirect.includes(`http-equiv="refresh" content="0;url=${target}"`));
}
console.log(`Verified the homepage retains ${papers.length} complete publications, ${news.length} news items, ${awards.length} awards, full education and profile details, citations and visitor globe configuration.`);
