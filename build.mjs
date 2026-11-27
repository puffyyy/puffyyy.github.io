import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { renderBody } from './scripts/render-homepage.mjs';
import { createHash } from 'node:crypto';

const papers = JSON.parse(readFileSync(new URL('./publications.json', import.meta.url), 'utf8'));
const root = new URL('./dist/', import.meta.url);
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
mkdirSync(root, {recursive: true});
for (const file of ['styles.css', 'theme.js', 'artwork.js', 'app.js', 'footer.js', 'visitor-map.js']) {
  copyFileSync(new URL(`homepage/${file}`, import.meta.url), new URL(file, root));
}

mkdirSync(new URL('assets/', root), {recursive: true});
copyFileSync(new URL('homepage/assets/beihang-emblem.jpg', import.meta.url), new URL('assets/beihang-emblem.jpg', root));

const assetPath = name => `${name}?v=${createHash('sha256').update(readFileSync(new URL(name, root))).digest('hex').slice(0, 10)}`;

function bibAuthor(author) {
  const names = author.split(' ');
  return `${names.pop()}, ${names.join(' ')}`;
}

const citations = {};
mkdirSync(new URL('citations/', root), {recursive: true});
for (const paper of papers) {
  const key = `${paper.authors[0].split(' ').at(-1).toLowerCase()}${paper.year}${paper.id}`;
  const isPreprint = paper.type === 'preprint';
  const fields = [
    `  title = {{${paper.title}}}`,
    `  author = {${paper.authors.map(bibAuthor).join(' and ')}}`,
    isPreprint ? `  journal = {arXiv preprint arXiv:${paper.arxiv}}` : `  booktitle = {${paper.booktitle}}`,
    `  year = {${paper.year}}`,
    `  url = {${paper.paper}}`,
  ];
  const bib = `@${isPreprint ? 'article' : 'inproceedings'}{${key},\n${fields.join(',\n')}\n}`;
  citations[paper.id] = {title: paper.title, bib};
  writeFileSync(new URL(`citations/${paper.id}.bib`, root), bib + '\n');
}
writeFileSync(new URL('citations.json', root), JSON.stringify(citations, null, 2) + '\n');

const visitorMap = JSON.parse(readFileSync(new URL('./visitor-map.json', import.meta.url), 'utf8'));
const siteUrl = new URL(visitorMap.siteUrl);
if (siteUrl.protocol !== 'https:') throw new Error('The visitor map requires an HTTPS site URL.');
if (visitorMap.scriptUrl) {
  const widgetUrl = new URL(visitorMap.scriptUrl);
  if (widgetUrl.origin !== 'https://mapmyvisitors.com' || widgetUrl.pathname !== '/globe.js' || !widgetUrl.searchParams.get('d')) {
    throw new Error('Use the HTTPS globe.js URL from your MapMyVisitors embed code.');
  }
}
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Donglin Yang - Homepage</title>
<meta name="description" content="Donglin Yang's academic homepage at BUAA. 🤖 Embodied intelligence.">
<meta name="theme-color" content="#ffffff"><meta name="color-scheme" content="light dark"><meta property="og:type" content="profile"><meta property="og:title" content="Donglin Yang - Homepage"><meta property="og:description" content="Donglin Yang's personal homepage.">
<link rel="canonical" href="${escape(siteUrl.href)}"><meta property="og:url" content="${escape(siteUrl.href)}">
<link rel="icon" type="image/svg+xml" href="favicon.svg"><script src="${assetPath('theme.js')}"></script><link rel="stylesheet" href="${assetPath('styles.css')}"><script src="${assetPath('artwork.js')}" defer></script><script src="${assetPath('app.js')}" defer></script><script src="${assetPath('footer.js')}" defer></script>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Person',name:'Donglin Yang',jobTitle:'Ph.D. student',affiliation:{'@type':'CollegeOrUniversity',name:'Beihang University'},email:'yangdonglin@buaa.edu.cn',knowsAbout:['Embodied intelligence','Robot learning','World models','UAV navigation','Simulation']})}</script></head>
${renderBody(papers, visitorMap)}</html>`;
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
