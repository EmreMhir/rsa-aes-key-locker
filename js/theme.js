/* =============================================================
   theme.js - Karanlık / Aydınlık tema geçişi
   Tercihi localStorage'da saklar.
   ============================================================= */

(function () {
  const STORAGE_KEY = 'rsa-locker-theme';
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
  }

  // Sayfa yüklenmeden önce flicker önlemek için
  const saved = localStorage.getItem(STORAGE_KEY);
  applyTheme(saved || 'dark');

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = current === 'light' ? 'dark' : 'light';
      applyTheme(next);
      localStorage.setItem(STORAGE_KEY, next);
    });
  });
})();
