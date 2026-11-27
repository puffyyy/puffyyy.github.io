const dialog = document.querySelector('.citation-dialog');
const title = dialog.querySelector('.citation-title');
const bib = dialog.querySelector('.citation-text');
const copy = dialog.querySelector('.copy-citation');
const download = dialog.querySelector('.download-citation');
const citationStatus = dialog.querySelector('.citation-status');
let citationsPromise;
function loadCitations() {
  return citationsPromise ??= fetch('citations.json').then(response => {
    if (!response.ok) throw new Error('Could not load citations');
    return response.json();
  }).catch(() => { citationsPromise = null; return null; });
}
document.querySelectorAll('.cite-link').forEach(link => link.addEventListener('click', async event => {
  if (!dialog.showModal) return;
  event.preventDefault();
  const citations = await loadCitations();
  const citation = citations?.[link.dataset.cite];
  if (!citation) { window.location.href = link.href; return; }
  title.textContent = citation.title;
  bib.textContent = citation.bib;
  download.href = link.href;
  citationStatus.textContent = '';
  copy.textContent = 'Copy BibTeX';
  if (!dialog.open) dialog.showModal();
}));
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
});
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(bib.textContent);
    copy.textContent = 'Copied!';
    citationStatus.textContent = 'BibTeX copied to clipboard.';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(bib);
    selection.removeAllRanges();
    selection.addRange(range);
    citationStatus.textContent = 'Citation selected. Press Ctrl+C (or ⌘C) to copy.';
  }
});
