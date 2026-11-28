/* R•CODE CMS — pendaftaran PWA + tombol "Pasang aplikasi" */
(() => {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('admin-sw.js', { scope: 'admin.html' }).catch(() => {});
    });
  }
  let deferred = null;
  const btn = () => document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    const b = btn(); if (b) b.classList.remove('hidden');
  });
  document.addEventListener('click', async (e) => {
    if (!e.target.closest('#installBtn') || !deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch {}
    deferred = null;
    const b = btn(); if (b) b.classList.add('hidden');
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    const b = btn(); if (b) b.classList.add('hidden');
  });
})();
