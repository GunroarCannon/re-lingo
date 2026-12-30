// Captures the browser's "install app" prompt so we can offer an Install button.
type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const subs = new Set<() => void>();
export const installPrompt: { e: BIPEvent | null; on: (f: () => void) => () => void } = {
  e: null,
  on(f) {
    subs.add(f);
    return () => subs.delete(f);
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    installPrompt.e = ev as BIPEvent;
    subs.forEach((f) => f());
  });
  window.addEventListener('appinstalled', () => {
    installPrompt.e = null;
    subs.forEach((f) => f());
  });
}

export async function promptInstall() {
  const e = installPrompt.e;
  if (!e) return;
  await e.prompt();
  await e.userChoice;
  installPrompt.e = null;
  subs.forEach((f) => f());
}
