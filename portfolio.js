(() => {
  'use strict';
  const root = document.documentElement;
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const translations = all('[data-en]').map(el => [el, el.textContent, el.dataset.en]);
  const menu = one('#menu');
  const toggle = one('#menu-toggle');
  const lang = one('#lang');
  const dialog = one('dialog');
  const cards = all('.project');
  const filters = all('[data-filter]');
  const copy = one('#copy-email');
  let english = false;
  let category = 'all';
  let copyTimer;
  const label = (pt, en) => english ? en : pt;

  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target) && event.target !== toggle) setMenu(false);
  });
  // The navigation precedes its toggle in the desktop layout.
  toggle.addEventListener('keydown', event => {
    if (event.key === 'Tab' && !event.shiftKey && menu.classList.contains('open')) {
      event.preventDefault();
      menu.querySelector('a').focus();
    }
  });
  matchMedia('(max-width:815px)').addEventListener('change', () => setMenu(false));

  const links = all('nav a');
  const destinations = links.map(link => one(link.hash));
  const progress = one('.progress');
  const bar = one('.mast');
  function updateScroll() {
    const max = root.scrollHeight - innerHeight;
    const value = max > 0 ? Math.max(0,Math.min(scrollY / max,1)) : 0;
    const threshold = bar.offsetHeight + innerHeight * 0.23;
    let active = 0;
    destinations.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= threshold) active = i;
    });
    if (value > .995) active = links.length - 1;
    links.forEach((link,i) => {
      if (i === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    progress.style.transform = 'scaleX(' + value + ')';
  }
  window.addEventListener('scroll', updateScroll, {passive:true});
  new ResizeObserver(updateScroll).observe(document.body);

  function applyFilter() {
    let visible = 0;
    cards.forEach(card => {
      card.hidden = category !== 'all' && !card.dataset.categories.split(' ').includes(category);
      if (!card.hidden) visible++;
    });
    filters.forEach(b => b.setAttribute('aria-pressed', String(category === b.dataset.filter)));
    one('#result').textContent = visible + label(' de ', ' of ') + cards.length + label(' projetos', ' projects');
  }
  filters.forEach(b => b.addEventListener('click', () => {
    category = b.dataset.filter;
    applyFilter();
  }));

  // The same descriptions and links are readable inline when JavaScript is off.
  const detail = one('#detail');
  cards.forEach(card => {
    const button = card.querySelector('h3 button');
    button.addEventListener('click', () => {
      const info = card.querySelector('.project-info').cloneNode(true);
      const heading = info.querySelector('h3');
      heading.id = 'dialog-title';
      heading.textContent = button.textContent;
      const art = card.querySelector('.art').cloneNode(true);
      art.querySelector('img').loading = 'eager';
      detail.className = card.classList[1];
      detail.replaceChildren(art,info);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  dialog.addEventListener('click', e => {
    if (e.target.closest('a[href="#contato"]')) dialog.close();
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => detail.replaceChildren());

  lang.addEventListener('click', () => {
    english = !english;
    root.lang = english ? 'en' : 'pt-BR';
    translations.forEach(([el,pt,en]) => { el.textContent = label(pt,en); });
    document.title = label('Washington Dias · Suporte em TI e automação','Washington Dias · IT support and automation');
    lang.querySelector('span').textContent = label('EN','PT');
    lang.title = label('Switch to English', 'Mudar para português');
    lang.setAttribute('aria-label',lang.title);
    one('.filters').setAttribute('aria-label',label('Filtrar projetos','Filter projects'));
    one('#close-dialog').setAttribute('aria-label',label('Fechar','Close'));
    applyFilter();
  });
  for (const [selector,cls] of [['#size','large'],['#pause','paused']]) {
    const control = one(selector);
    control.addEventListener('click', () => {
      const enabled = root.classList.toggle(cls);
      control.setAttribute('aria-pressed',String(enabled));
      if (cls === 'paused') {
        const image = one('#hero-art');
        image.src = 'assets/portfolio/estudio-' + (enabled ? 'estatico' : 'animado') + '.svg';
        all('.project .art img').forEach(art => {
          const base = art.getAttribute('src').replace(/-estatico\.svg$|\.svg$/, '');
          art.src = base + (enabled ? '-estatico' : '') + '.svg';
        });
        if (dialog.open) dialog.close();
      }
    });
  }

  copy.addEventListener('click', async () => {
    const email = one('#email');
    const status = copy.querySelector('span');
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText(email.textContent);
      status.textContent = label('Copiado!', 'Copied!');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = label('Selecionei o e-mail. Use a opção Copiar.', 'Email selected. Use Copy.');
    }
    copyTimer = setTimeout(() => { status.textContent = label('Copiar e-mail', 'Copy email'); }, 3500);
  });
  const openAnchor = () => {
    if (location.hash === '#como-eu-trabalho') one('#como-eu-trabalho').open = true;
  };
  window.addEventListener('hashchange',openAnchor);
  openAnchor();
  root.classList.add('js');
  applyFilter();
  updateScroll();
})();
