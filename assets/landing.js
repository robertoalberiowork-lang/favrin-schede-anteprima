const header = document.querySelector('.site-header');

if (header && 'ResizeObserver' in window) {
  const syncHeaderHeight = () => {
    document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
  };

  syncHeaderHeight();
  new ResizeObserver(syncHeaderHeight).observe(header);
}

if ('IntersectionObserver' in window) {
  const entrance = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('has-entered');
        observer.unobserve(entry.target);
      }
    }
  });

  for (const element of document.querySelectorAll(
    '.group-head, .feature-intro, .feature-media, .steps, .cta-intro'
  )) {
    if (element.getBoundingClientRect().top >= window.innerHeight) {
      entrance.observe(element);
    }
  }
}
