(() => {
  const pager = document.querySelector('.project-pager');
  const [up, down] = pager.querySelectorAll('button');
  const bottom = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);

  function update() {
    up.disabled = scrollY <= 2;
    down.disabled = scrollY >= bottom() - 2;
  }

  function move(top) {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smoother = window.ScrollSmoother?.get?.();
    if (smoother) smoother.scrollTo(top, smooth);
    else window.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
  }

  up.addEventListener('click', () => move(0));
  down.addEventListener('click', () => move(bottom()));
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  window.addEventListener('load', update);
  new ResizeObserver(update).observe(document.body);
  update();
})();
