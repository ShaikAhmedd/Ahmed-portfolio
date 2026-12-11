const menuButton = document.querySelector('.menu');
const siteMenu = document.querySelector('.site-menu');
const menuScrim = document.querySelector('.menu-scrim');

const setMenuOpen = open => {
  document.body.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  menuButton.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
  siteMenu.setAttribute('aria-hidden', String(!open));
  siteMenu.inert = !open;
  menuScrim.setAttribute('aria-hidden', String(!open));
  menuScrim.tabIndex = open ? 0 : -1;

  if (open) {
    siteMenu.scrollTop = 0;
    siteMenu.focus({ preventScroll: true });
  }
};

menuButton.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});
menuScrim.addEventListener('click', () => {
  setMenuOpen(false);
  menuButton.focus();
});
siteMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setMenuOpen(false));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 850 && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
  }
});

const gooeyNav = document.querySelector('[data-gooey-nav]');
if (gooeyNav) {
  const indicator = gooeyNav.querySelector('.gooey-pill');
  const particles = gooeyNav.querySelector('.gooey-particles');
  const items = Array.from(gooeyNav.querySelectorAll('[data-gooey-item]'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hashItem = items.find(item => item.getAttribute('href') === window.location.hash);
  if (hashItem) {
    items.forEach(item => item.removeAttribute('aria-current'));
    hashItem.setAttribute('aria-current', 'location');
  }
  let selectedItem = hashItem || items.find(item => item.hasAttribute('aria-current')) || items[0];
  let indicatedItem = selectedItem;
  selectedItem.classList.add('is-indicated');

  const measure = item => {
    const navRect = gooeyNav.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    return {
      x: itemRect.left - navRect.left,
      y: itemRect.top - navRect.top,
      width: itemRect.width,
      height: itemRect.height,
      centerX: itemRect.left - navRect.left + itemRect.width / 2,
      centerY: itemRect.top - navRect.top + itemRect.height / 2
    };
  };

  const positionIndicator = (item, instant = false) => {
    if (!gooeyNav.getBoundingClientRect().width) return;
    if (instant) indicator.classList.remove('is-ready');

    const rect = measure(item);
    indicator.style.width = `${rect.width}px`;
    indicator.style.height = `${rect.height}px`;
    indicator.style.transform = `translate(${rect.x}px, ${rect.y}px)`;

    if (instant) requestAnimationFrame(() => indicator.classList.add('is-ready'));
  };

  const emitDrops = (fromItem, toItem) => {
    if (reducedMotion || !gooeyNav.getBoundingClientRect().width) return;

    const from = measure(fromItem);
    const to = measure(toItem);
    const distanceX = to.centerX - from.centerX;
    const distanceY = to.centerY - from.centerY;
    const count = 9;
    particles.replaceChildren();

    for (let index = 0; index < count; index++) {
      const spread = index - (count - 1) / 2;
      const side = spread * 4;
      const drop = document.createElement('span');
      drop.className = 'gooey-drop';
      drop.style.width = `${8 + (index % 3) * 2}px`;
      drop.style.height = drop.style.width;
      drop.style.setProperty('--from-x', `${from.centerX + side * .25}px`);
      drop.style.setProperty('--from-y', `${from.centerY + side * .12}px`);
      drop.style.setProperty('--mid-x', `${from.centerX + distanceX * .5 - distanceY * .25 + side * .5}px`);
      drop.style.setProperty('--mid-y', `${from.centerY + distanceY * .5 + distanceX * .12 + side}px`);
      drop.style.setProperty('--to-x', `${to.centerX + side * .25}px`);
      drop.style.setProperty('--to-y', `${to.centerY + side * .12}px`);
      drop.style.animationDelay = `${Math.abs(spread) * 8}ms`;
      drop.addEventListener('animationend', () => drop.remove(), { once: true });
      particles.append(drop);
    }
  };

  const indicate = (item, animate = true) => {
    if (!item || item === indicatedItem) return;
    if (animate) emitDrops(indicatedItem, item);
    indicatedItem.classList.remove('is-indicated');
    item.classList.add('is-indicated');
    indicatedItem = item;
    positionIndicator(item);
  };

  items.forEach(item => {
    item.addEventListener('pointerenter', () => indicate(item));
    item.addEventListener('focus', () => indicate(item));
    item.addEventListener('click', () => {
      selectedItem = item;
      items.forEach(navItem => navItem.removeAttribute('aria-current'));
      item.setAttribute('aria-current', item.href.includes('what-i-learned.html') ? 'page' : 'location');
      indicate(item);
    });
  });

  gooeyNav.addEventListener('pointerleave', () => indicate(selectedItem));
  gooeyNav.addEventListener('focusout', event => {
    if (!gooeyNav.contains(event.relatedTarget)) indicate(selectedItem);
  });

  positionIndicator(selectedItem, true);
  window.addEventListener('resize', () => positionIndicator(indicatedItem, true));
  document.fonts?.ready.then(() => positionIndicator(indicatedItem, true));
}

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .12 });

document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
