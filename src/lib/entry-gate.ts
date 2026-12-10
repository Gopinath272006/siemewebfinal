/**
 * Coordinates the SIEME entry loader with the page underneath it, so the home
 * hero's intro choreography plays as the curtain lifts instead of finishing
 * unseen beneath it.
 *
 * The loader calls `holdEntry()` while it renders and `releaseEntry()` when its
 * curtain starts to lift. Page animations call `whenEntryReleased()`; it fires
 * immediately when no loader is holding the entry.
 */

type Listener = () => void;

let held = false;
const listeners = new Set<Listener>();

export function holdEntry(): void {
  held = true;
}

export function releaseEntry(): void {
  if (!held) return;
  held = false;
  const pending = [...listeners];
  listeners.clear();
  pending.forEach((fn) => fn());
}

export function isEntryHeld(): boolean {
  return held;
}

/** Runs `fn` once the entry is released (now, if nothing holds it). Returns an unsubscribe function. */
export function whenEntryReleased(fn: Listener): () => void {
  if (!held) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
