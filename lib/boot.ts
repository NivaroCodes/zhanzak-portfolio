// Runs the callback once the boot screen is gone, or right away if it is not shown.
export function whenBooted(callback: () => void): () => void {
  if (!document.documentElement.dataset.boot) {
    callback();
    return () => {};
  }
  window.addEventListener('boot:done', callback, { once: true });
  return () => window.removeEventListener('boot:done', callback);
}
