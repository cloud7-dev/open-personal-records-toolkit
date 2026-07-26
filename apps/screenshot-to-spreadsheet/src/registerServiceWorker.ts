export const registerServiceWorker = () => {
  if (!("serviceWorker" in navigator)) return;
  if (import.meta.env.DEV) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // PWA install support is best-effort; OCR/export still work without it.
    });
  });
};
