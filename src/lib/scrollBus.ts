type ScrollListener = (scroll: number, limit: number) => void;

const listeners = new Set<ScrollListener>();
let currentScroll = 0;
let currentLimit = 0;
let lenisActive = false;

/** Current vertical scroll offset, synchronized with Lenis when active. */
export function getScrollY(): number {
  return lenisActive ? currentScroll : window.scrollY;
}

export function isLenisActive(): boolean {
  return lenisActive;
}

export function setLenisActive(active: boolean): void {
  lenisActive = active;
}

export function emitScroll(scroll: number, limit: number): void {
  currentScroll = scroll;
  currentLimit = limit;
  listeners.forEach((fn) => fn(scroll, limit));
}

export function subscribeScroll(fn: ScrollListener): () => void {
  listeners.add(fn);
  if (lenisActive) fn(currentScroll, currentLimit);
  return () => {
    listeners.delete(fn);
  };
}
