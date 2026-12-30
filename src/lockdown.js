// Shared lockdown for the whole game.
let installed = false;

export function enterFullscreen() {
  const el = document.documentElement;
  if (!document.fullscreenElement && el.requestFullscreen) {
    el.requestFullscreen().catch(() => {});
  }
}

export function installLockdown() {
  if (installed) return () => {};
  installed = true;

  const onHidden = () => {
    if (document.hidden) {
      console.warn("Player left the game tab.");
    }
  };

  const onBeforeUnload = (e) => {
    e.preventDefault();
    e.returnValue = "";
  };

  const onContextMenu = (e) => e.preventDefault();

  document.addEventListener("visibilitychange", onHidden);
  window.addEventListener("beforeunload", onBeforeUnload);
  document.addEventListener("contextmenu", onContextMenu);

  return () => {
    installed = false;
    document.removeEventListener("visibilitychange", onHidden);
    window.removeEventListener("beforeunload", onBeforeUnload);
    document.removeEventListener("contextmenu", onContextMenu);
  };
}
