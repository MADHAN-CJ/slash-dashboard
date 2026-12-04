/* Timers, frames and window listeners the hero and sections register, so they can be disposed together.
   Plain-JS port of the app's lib/v2/home/scope.ts (the static site has no build step). */
export function homeScope() {
  const listeners = new AbortController();
  const timers = new Set();
  const intervals = new Set();
  const frames = new Set();
  const observers = new Set();
  return {
    setTimeout(callback, delay) {
      const id = window.setTimeout(() => {
        timers.delete(id);
        callback();
      }, delay);
      timers.add(id);
      return id;
    },
    clearTimeout(id) {
      window.clearTimeout(id);
      timers.delete(id);
    },
    setInterval(callback, delay) {
      const id = window.setInterval(callback, delay);
      intervals.add(id);
      return id;
    },
    clearInterval(id) {
      window.clearInterval(id);
      intervals.delete(id);
    },
    requestAnimationFrame(callback) {
      const id = window.requestAnimationFrame((time) => {
        frames.delete(id);
        callback(time);
      });
      frames.add(id);
      return id;
    },
    addEventListener(type, listener) {
      window.addEventListener(type, listener, { signal: listeners.signal });
    },
    observeIntersection(callback, options) {
      const observer = new IntersectionObserver(callback, options);
      observers.add(observer);
      return observer;
    },
    whenFontsReady(callback) {
      void document.fonts.ready.then(() => {
        if (!listeners.signal.aborted) callback();
      });
    },
    dispose() {
      listeners.abort();
      timers.forEach((id) => window.clearTimeout(id));
      intervals.forEach((id) => window.clearInterval(id));
      frames.forEach((id) => window.cancelAnimationFrame(id));
      observers.forEach((observer) => observer.disconnect());
    },
  };
}
