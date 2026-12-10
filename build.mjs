import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, rmSync } from 'node:fs';
import { renderBody } from './scripts/render-homepage.mjs';
import { createHash } from 'node:crypto';

const papers = JSON.parse(readFileSync(new URL('./publications.json', import.meta.url), 'utf8'));
const root = new URL('./dist/', import.meta.url);
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
mkdirSync(root, {recursive: true});
for (const file of ['styles.css', 'theme.js', 'artwork.js', 'app.js', 'footer.js']) {
  copyFileSync(new URL(`homepage/${file}`, import.meta.url), new URL(file, root));
}

mkdirSync(new URL('assets/', root), {recursive: true});
copyFileSync(new URL('homepage/assets/beihang-emblem.jpg', import.meta.url), new URL('assets/beihang-emblem.jpg', root));
cpSync(new URL('homepage/assets/papers/', import.meta.url), new URL('assets/papers/', root), {recursive: true});

const assetPath = name => `${name}?v=${createHash('sha256').update(readFileSync(new URL(name, root))).digest('hex').slice(0, 10)}`;

function bibAuthor(author) {
  const names = author.split(' ');
  return `${names.pop()}, ${names.join(' ')}`;
}

function citationFor(paper) {
  const source = new URL(`homepage/citations/${paper.id}.bib`, import.meta.url);
  if (existsSync(source)) return readFileSync(source, 'utf8').trim();

  const key = `${paper.authors[0].split(' ').at(-1).toLowerCase()}${paper.year}${paper.id}`;
  const isPreprint = paper.type === 'preprint';
  const isJournal = paper.type === 'journal';
  const fields = [
    `  title = {{${paper.title}}}`,
    `  author = {${paper.authors.map(bibAuthor).join(' and ')}}`,
    isPreprint ? `  journal = {arXiv preprint arXiv:${paper.arxiv}}` : isJournal ? `  journal = {${paper.journal}}` : `  booktitle = {${paper.booktitle}}`,
    `  year = {${paper.year}}`,
    `  url = {${paper.paper}}`,
  ];
  return `@${isPreprint || isJournal ? 'article' : 'inproceedings'}{${key},\n${fields.join(',\n')}\n}`;
}

const citations = {};
mkdirSync(new URL('citations/', root), {recursive: true});
for (const paper of papers) {
  const bib = citationFor(paper);
  citations[paper.id] = {title: paper.title, bib};
  writeFileSync(new URL(`citations/${paper.id}.bib`, root), bib + '\n');
}
writeFileSync(new URL('citations.json', root), JSON.stringify(citations, null, 2) + '\n');

const site = JSON.parse(readFileSync(new URL('./site.json', import.meta.url), 'utf8'));
const siteUrl = new URL(site.siteUrl);
if (siteUrl.protocol !== 'https:') throw new Error('The homepage requires an HTTPS site URL.');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Donglin Yang - Homepage</title>
<meta name="description" content="Donglin Yang's academic homepage at BUAA. 🤖 Embodied intelligence.">
<meta name="theme-color" content="#ffffff"><meta name="color-scheme" content="light dark"><meta property="og:type" content="profile"><meta property="og:title" content="Donglin Yang - Homepage"><meta property="og:description" content="Donglin Yang's personal homepage.">
<link rel="canonical" href="${escape(siteUrl.href)}"><meta property="og:url" content="${escape(siteUrl.href)}">
<link rel="icon" type="image/svg+xml" href="favicon.svg"><script src="${assetPath('theme.js')}"></script><link rel="stylesheet" href="${assetPath('styles.css')}"><script src="${assetPath('artwork.js')}" defer></script><script src="${assetPath('app.js')}" defer></script><script src="${assetPath('footer.js')}" defer></script>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Person',name:'Donglin Yang',jobTitle:'Ph.D. student',affiliation:{'@type':'CollegeOrUniversity',name:'Beihang University'},email:'yangdonglin@buaa.edu.cn',knowsAbout:['Embodied intelligence','Robot learning','World models','UAV navigation','Simulation']})}</script></head>
${renderBody(papers)}</html>`;
writeFileSync(new URL('index.html',root),html);
writeFileSync(new URL('sitemap.xml',root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${escape(siteUrl.href)}</loc></url>
</urlset>
`);
writeFileSync(new URL('robots.txt',root), `User-agent: *
Allow: /

Sitemap: ${new URL('sitemap.xml', siteUrl).href}
`);

// Retain old preview bookmarks without maintaining alternate homepages.
rmSync(new URL('designs/', root), {recursive: true, force: true});
for (const [route, target] of [['designs/', '../'], ['designs/b/', '../../']]) {
  mkdirSync(new URL(route, root), {recursive: true});
  writeFileSync(new URL(`${route}index.html`, root), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${target}"><title>Donglin Yang</title></head><body><a href="${target}">Continue to Donglin Yang’s homepage</a></body></html>`);
}
console.log(`Built the Gridfolio homepage with ${papers.length} complete publications.`);
