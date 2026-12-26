/**
 * New versions on the web. The service worker (../sw.js) takes over as soon as it has one; the page
 * then reloads to match, but only when nothing would be lost: before anything has been touched, or
 * out on the street.
 */

/** True on a screen with nothing in progress. The app says which that is. */
let calm = false;
let due = false;

function reloadIfSafe(): void {
  if (!due) return;
  const untouched = navigator.userActivation?.hasBeenActive === false;
  if (!calm && !untouched) return;
  due = false;
  window.location.reload();
}

export function setCalm(now: boolean): void {
  calm = now;
  reloadIfSafe();
}

/** On the web only: the native apps carry their files with them, and have no service worker. */
export function keepUpToDate(): void {
  const workers = navigator.serviceWorker;
  // Only the build has a service worker.
  if (!workers || !import.meta.env.PROD) return;
  // The first one ever to take a page is not a new version.
  let controlled = !!workers.controller;
  workers.addEventListener('controllerchange', () => {
    due = controlled;
    controlled = true;
    reloadIfSafe();
  });
  const register = () =>
    void workers
      .register('/sw.js')
      .then((registration) => {
        // On a phone's home screen the app can stay open for days, with no page load to check on.
        const check = () => {
          if (!document.hidden) void registration.update().catch(() => {});
        };
        document.addEventListener('visibilitychange', check);
        window.addEventListener('online', check);
      })
      .catch(() => {});
  // After the page's own files, which matter more.
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
