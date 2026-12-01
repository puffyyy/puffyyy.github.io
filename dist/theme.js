(() => {
  const root = document.documentElement;
  // Date uses the visitor's browser timezone. Sample once for this page visit.
  const hour = new Date().getHours();
  let theme = hour >= 7 && hour < 19 ? 'light' : 'dark';

  function apply() {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121821' : '#ffffff');
    const button = document.querySelector('.theme-toggle');
    if (button) {
      const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.hidden = false;
    }
  }
  // Apply before the stylesheet to avoid a flash of the wrong theme.
  apply();
  function connectButton() {
    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    button.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      apply();
    });
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', connectButton, {once: true});
  else connectButton();
})();
