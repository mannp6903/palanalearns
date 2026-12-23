// Offline, a downloaded app opens from the phone itself, so the "Open" button is not needed.
document.querySelector('[data-open]')?.addEventListener('click', (e) => { if (!navigator.onLine) e.preventDefault(); });
