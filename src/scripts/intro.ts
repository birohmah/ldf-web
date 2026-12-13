// Theme intros: shown once per visit (?intro forces it, ?nointro skips it), never with reduced
// motion. Markup: [data-intro] with a [data-skip] button; `ms` is how long the intro plays.
export function runIntro(ms: number) {
  const intro = document.querySelector<HTMLElement>('[data-intro]');
  if (!intro) return;
  const KEY = 'ldf-intro-seen';
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch {}
  const q = location.search;
  if ((seen && !/[?&]intro\b/.test(q)) || /[?&]nointro\b/.test(q) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    intro.hidden = true;
    return;
  }
  document.documentElement.classList.add('intro-on');
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    clearTimeout(t);
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    intro.classList.add('done');
    document.documentElement.classList.remove('intro-on');
    setTimeout(() => (intro.hidden = true), 900);
  };
  const t = setTimeout(close, ms);
  intro.querySelector('[data-skip]')?.addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}
