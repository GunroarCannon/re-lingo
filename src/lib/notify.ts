/** Show a system notification. Android needs it to go through the service worker. */
export function notify(body: string) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = { body, icon: 'icons/icon-192.png' };
    if (navigator.serviceWorker?.controller) navigator.serviceWorker.ready.then((r) => r.showNotification('Re:Lingo', opts)).catch(() => {});
    else new Notification('Re:Lingo', opts);
  } catch {
    /* not allowed here */
  }
}
