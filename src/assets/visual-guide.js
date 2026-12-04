const bar = document.querySelector('.guide-bar');
if (bar) {
  const nav = bar.querySelector('.guide-nav');
  const current = nav.querySelector('[aria-current]');
  let viewportWidth;
  let contentWidth;
  const syncSize = () => {
    const { clientWidth, scrollWidth } = nav;
    const overflow = scrollWidth > clientWidth + 1;
    bar.toggleAttribute('data-fit', !overflow);
    bar.toggleAttribute('data-overflow', overflow);
    document.documentElement.style.setProperty('--guide-bar-size', `${bar.offsetHeight}px`);
    if (current && (viewportWidth !== clientWidth || contentWidth !== scrollWidth)) {
      const bounds = nav.getBoundingClientRect();
      const link = current.getBoundingClientRect();
      nav.scrollBy({ left:link.left < bounds.left ? link.left - bounds.left : Math.max(0, link.right - bounds.right) });
    }
    viewportWidth = clientWidth;
    contentWidth = scrollWidth;
  };
  let frame;
  const observer = new ResizeObserver(() => {
    // Changing the scroll hint can resize the observed bar.
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(syncSize);
  });
  observer.observe(bar);
  observer.observe(nav.firstElementChild);
  syncSize();
}

// The old fragments live on the original article URL. A real link is also
// available at each target when scripts are disabled.
function followLegacyFragment() {
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  const link = document.getElementById(id);
  if (link?.parentElement.matches('.guide-legacy')) location.replace(link.href);
}
followLegacyFragment();
addEventListener('hashchange', followLegacyFragment);
