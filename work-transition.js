// The browser still owns normal links, modified clicks and history navigation.
window.portfolioTransition = (() => {
  const key = 'portfolio:opening';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canAnimate = () => !motion.matches && typeof Element.prototype.animate === 'function';
  let active;

  function clear() {
    if (!active) return;
    active.remove();
    active = null;
  }
  addEventListener('pagehide', clear);

  function stage(url, width, height) {
    clear();
    const layer = document.createElement('div');
    layer.className = 'work-transition';
    layer.setAttribute('aria-hidden', 'true');
    const shade = document.createElement('div');
    shade.className = 'work-transition__shade';
    const image = document.createElement('div');
    image.className = 'work-transition__image';
    image.style.backgroundImage = 'url(' + JSON.stringify(url) + ')';
    image.style.width = width + 'px';
    image.style.height = height + 'px';
    layer.append(shade, image);
    document.body.append(layer);
    active = layer;

    // Scale uniformly, cropping at the viewport edges even in portrait.
    const scale = Math.max(layer.clientWidth / width, layer.clientHeight / height);
    const x = (layer.clientWidth - width * scale) / 2;
    const y = (layer.clientHeight - height * scale) / 2;
    const cover = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
    image.style.transform = cover;
    return { layer, image, shade, cover };
  }

  function thumbnail(card) {
    const art = card?.querySelector('.work-art');
    if (!art || !canAnimate()) return;
    const rect = art.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.right <= 0 || rect.left >= innerWidth ||
        rect.bottom <= 0 || rect.top >= innerHeight) return;
    const match = getComputedStyle(art).backgroundImage.match(/^url\("(.*)"\)$/);
    if (!match) return;
    const url = new URL(match[1], location.href);
    if (url.origin !== location.origin) return;
    return { rect, url: url.href, start: 'translate3d(' + rect.left + 'px,' + rect.top + 'px,0) scale(1)' };
  }

  function open(event, card) {
    if (event.defaultPrevented || event.button !== 0 || card.target || card.hasAttribute('download') ||
        card.origin !== location.origin || card.pathname === location.pathname) return;
    if (active?.classList.contains('is-opening')) {
      event.preventDefault();
      return;
    }
    const shot = thumbnail(card);
    if (!shot) return;
    const { rect, url, start } = shot;
    const { layer, image, shade, cover } = stage(url, rect.width, rect.height);
    layer.classList.add('is-opening');
    const options = { duration: 510, easing: 'cubic-bezier(.38,0,.13,1)', fill: 'both' };
    shade.animate([{ opacity: 0 }, { opacity: 1 }], options);
    const zoom = image.animate([{ transform: start }, { transform: cover }], options);
    event.preventDefault();

    // Start the static HTML request while the thumbnail is moving.
    const hint = document.createElement('link');
    hint.rel = 'prefetch';
    hint.href = card.href;
    document.head.append(hint);
    zoom.finished.then(() => {
      hint.remove();
      if (active !== layer) return;
      try {
        sessionStorage.setItem(key, JSON.stringify({
          path: card.pathname, url, width: rect.width, height: rect.height, time: Date.now()
        }));
      } catch { /* Navigation works without a handoff. */ }
      location.assign(card.href);
      // Release the screen if a navigation is stopped before pagehide.
      setTimeout(() => { if (active === layer) clear(); }, 3500);
    });
  }

  // Executed at the start of the destination body, before its hero is painted.
  function arrive() {
    let data;
    try {
      data = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
    } catch { return; }
    if (!data || data.path !== location.pathname || Date.now() - data.time > 8000 ||
        !canAnimate() || new URL(data.url).origin !== location.origin) return;
    const { layer } = stage(data.url, data.width, data.height);
    let started = false;
    const reveal = () => {
      if (active !== layer || started) return;
      started = true;
      layer.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 390, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both'
      }).finished.then(() => { if (active === layer) clear(); });
    };
    // Wait for the first layout, not the full video or the rest of the page.
    const timer = setTimeout(reveal, 650);
    document.addEventListener('DOMContentLoaded', () => {
      const hero = document.querySelector('.hero img');
      const ready = () => {
        clearTimeout(timer);
        requestAnimationFrame(() => requestAnimationFrame(reveal));
      };
      if (hero && !hero.complete) hero.decode().then(ready, ready);
      else ready();
    }, { once: true });
  }

  function returnTo(card) {
    const shot = thumbnail(card);
    if (!shot) return;
    const { rect, url, start } = shot;
    const { layer, image, shade, cover } = stage(url, rect.width, rect.height);
    const options = { duration: 410, easing: 'cubic-bezier(.22,.68,.24,1)', fill: 'both' };
    shade.animate([{ opacity: 1 }, { opacity: 0 }], options);
    image.animate([{ transform: cover }, { transform: start }], options);
    layer.animate([{ opacity: 1, offset: .65 }, { opacity: 0 }], {
      duration: options.duration, fill: 'both'
    }).finished.then(() => { if (active === layer) clear(); });
  }

  if (document.currentScript.hasAttribute('data-detail')) arrive();
  return { open, returnTo };
})();
