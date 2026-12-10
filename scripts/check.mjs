import assert from 'node:assert/strict';
import {readFileSync, existsSync, statSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('dist/index.html', root),'utf8');
const papers = JSON.parse(readFileSync(new URL('publications.json',root),'utf8'));
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
assert.equal(new Set(ids).size,ids.length,'HTML IDs must be unique');
assert(papers.length > 0, 'Publication data must not be empty');
assert.equal([...html.matchAll(/<article class="paper"/g)].length, papers.length);
for(const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
  const value=match[1];
  if(value.startsWith('#')) assert(ids.includes(value.slice(1)),`Missing anchor ${value}`);
  else if(!/^(https?:|mailto:)/.test(value)) {
    const target = new URL(value, new URL('dist/index.html', root));
    assert(existsSync(target), `Missing asset ${value}`);
    if(statSync(target).isDirectory()) assert(existsSync(new URL('index.html', target)));
  }
}
const citations=JSON.parse(readFileSync(new URL('dist/citations.json',root),'utf8'));
for (const [, srcset] of html.matchAll(/\bsrcset="([^"]+)"/g)) {
  for (const candidate of srcset.split(',')) {
    const [src, width] = candidate.trim().split(/\s+/);
    assert(/^\d+w$/.test(width), `Invalid responsive image width ${width}`);
    assert(existsSync(new URL(`dist/${src}`, root)), `Missing responsive image ${src}`);
  }
}
for(const p of papers) {
  assert(p.authors.includes('Donglin Yang'),`Missing author in ${p.id}`);
  const {bib} = citations[p.id];
  const source = new URL(`homepage/citations/${p.id}.bib`,root);
  if (existsSync(source)) assert.equal(bib, readFileSync(source,'utf8').trim());
  assert.equal(bib.match(/^\s*year\s*=\s*\{(\d{4})\}/m)?.[1], String(p.year));
  const title = bib.match(/^\s*title\s*=\s*\{([\s\S]*?)\},?\s*$/m)?.[1];
  assert.equal(title?.replace(/[{}]/g,'').replace(/\s+/g,' '), p.title);
  assert.equal(readFileSync(new URL(`dist/citations/${p.id}.bib`,root),'utf8').trim(),bib);
  for(const field of ['paper','project','code','dataset','video']) if(p[field]) assert.equal(new URL(p[field]).protocol,'https:');
}
assert(!/TODO|lorem ipsum|placeholder|codex-preview/i.test(html),'No unfinished page content');

console.log(`Verified ${papers.length} publications, citation downloads, local assets, unique IDs, and navigation anchors.`);

await import('./check-homepage.mjs');
await import('./check-theme.mjs');
