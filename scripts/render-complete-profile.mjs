import { news, awards, education } from '../homepage-content.mjs';

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const external = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

export function completePapers(papers) {
  return papers.map(p => `<article class="paper" id="${p.id}">
    <a class="paper-image" href="${esc(p.project || p.paper)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.title)} — ${p.project ? 'project' : 'paper'}"><img src="assets/${esc(p.image.src)}" alt="${esc(p.image.alt)}" width="470" height="285" loading="lazy" decoding="async"></a>
    <div class="paper-copy"><p class="paper-venue">${esc(p.venue)}</p><h3>${external(p.paper, esc(p.title))}</h3>
    <p class="authors">${p.authors.map(name => `${name === 'Donglin Yang' ? `<strong>${name}</strong>` : esc(name)}${p.equalContribution.includes(name) ? '<sup>*</sup>' : ''}`).join(', ')}</p>
    ${p.track ? `<p class="paper-track">${esc(p.track)}</p>` : ''}<p class="paper-desc">${esc(p.summary)}</p>
    <div class="paper-links">${external(p.paper, 'Paper')}${p.project ? external(p.project, 'Project') : ''}${p.code ? external(p.code, 'Code') : ''}${p.dataset ? external(p.dataset, 'Dataset') : ''}${p.video ? external(p.video, 'Video') : ''}<a class="cite-link" href="citations/${p.id}.bib" data-cite="${p.id}" download>BibTeX</a></div></div>
  </article>`).join('\n');
}

export const contributionNote = `<p class="contribution-note">* Equal contribution</p>`;
export const completeNews = `<ul class="updates news-list" id="news">${news.map(([date, text]) => `<li><time datetime="${date}">${date.replace('-', '.')}</time><span>${text}</span></li>`).join('')}</ul>`;
export const awardsSection = `<section class="awards-section" id="awards" aria-labelledby="awards-title"><div class="section-heading"><div><p class="eyebrow">RECOGNITION</p><h2 id="awards-title">Honors & awards<span class="heading-period">.</span></h2></div></div><ul class="awards-list">${awards.map(award => `<li>${award}</li>`).join('')}</ul></section>`;
export const completeEducation = `<section class="education-section" id="education" aria-labelledby="education-title"><h2 id="education-title">Education</h2><div class="education-entries">${education.map(item => `<details class="education-entry"><summary><img class="education-logo" src="assets/beihang-emblem.jpg" alt="" width="36" height="36" loading="lazy"><span class="education-main"><span class="education-name">${esc(item.university)}<svg class="education-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg></span><span class="education-degree">${esc(item.degree)}</span></span><span class="education-dates">${esc(item.dates)}</span></summary><div class="education-detail"><p>${esc(item.school)}</p></div></details>`).join('')}</div></section>`;

export function visitorsSection(config) {
  if (!config.scriptUrl) return '';
  return `<section id="visitors" class="visitor-section" aria-labelledby="visitors-title" data-site-origin="${esc(new URL(config.siteUrl).origin)}" data-widget-url="${esc(config.scriptUrl)}" hidden><div class="section-heading"><div><p class="eyebrow">AROUND THE WORLD</p><h2 id="visitors-title">Visitors<span class="heading-period">.</span></h2></div></div><div class="visitor-map-content"></div></section><script src="visitor-map.js" defer></script>`;
}
export const citationDialog = `<dialog class="citation-dialog" aria-labelledby="citation-heading"><div class="dialog-heading"><h2 id="citation-heading">Cite this work</h2><button type="button" class="dialog-close" aria-label="Close citation">×</button></div><p class="citation-title"></p><pre class="citation-text" tabindex="0"></pre><div class="dialog-actions"><button type="button" class="copy-citation">Copy BibTeX</button><a class="download-citation" download>Download .bib</a></div><p class="citation-status" role="status" aria-live="polite"></p></dialog>`;
