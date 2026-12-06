/* Numéro WhatsApp du cabinet (format international, sans + ni espaces) */
const WHATSAPP = '212600000000';

(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const T = {
    fr: { open: 'Ouvrir le menu', close: 'Fermer le menu', hello: 'Bonjour, je souhaite prendre rendez-vous.', name: 'Prénom', phone: 'Téléphone', service: 'Accompagnement', slot: 'Créneau souhaité', msg: 'Message' },
    ar: { open: 'فتح القائمة', close: 'إغلاق القائمة', hello: 'السلام عليكم، أرغب في حجز موعد.', name: 'الاسم', phone: 'الهاتف', service: 'نوع المرافقة', slot: 'الوقت المفضل', msg: 'رسالة' },
  }[root.lang === 'ar' ? 'ar' : 'fr'];

  /* Titles split into words */
  $$('[data-split]').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const wi = document.createElement('span'); wi.className = 'wi';
            wi.style.setProperty('--i', i++); wi.textContent = part;
            w.appendChild(wi); frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(el);
  });

  /* Intro, then hero */
  const start = () => {
    root.classList.add('is-loaded');
    setTimeout(() => $$('.hero [data-split], .hero [data-reveal]').forEach((el) => el.classList.add('is-in')), reduce ? 0 : 500);
  };
  Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : null, new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })))]),
    new Promise((r) => setTimeout(r, 1500)),
  ]).then(() => setTimeout(start, reduce ? 0 : 600));

  /* Reveal on scroll */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  $$('[data-reveal], [data-split]').forEach((el) => { if (!el.closest('.hero')) io.observe(el); });

  /* Smooth scroll */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const goTo = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: -70 });
    else window.scrollTo({ top: (typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY - 70), behavior: reduce ? 'auto' : 'smooth' });
  };

  /* Mobile menu */
  const burger = $('[data-burger]');
  const menu = $('[data-menu]');
  function closeMenu() {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', T.open);
    if (lenis) lenis.start();
    setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 800);
  }
  burger.addEventListener('click', () => {
    if (menu.classList.contains('is-open')) { closeMenu(); return; }
    menu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', T.close);
    if (lenis) lenis.stop();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* Anchor links (+ preselect a service) */
  const serviceSelect = $('#f-service');
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (ev) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      ev.preventDefault();
      if (a.dataset.service && serviceSelect) serviceSelect.value = a.dataset.service;
      closeMenu();
      goTo(target);
    });
  });

  /* Accordions */
  $$('[data-acc]').forEach((acc) => {
    $$('.acc__item', acc).forEach((item) => {
      const btn = $('.acc__btn', item);
      btn.addEventListener('click', () => {
        const open = !item.classList.contains('is-open');
        $$('.acc__item.is-open', acc).forEach((o) => { if (o !== item) { o.classList.remove('is-open'); $('.acc__btn', o).setAttribute('aria-expanded', 'false'); } });
        item.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  });

  /* Tabs */
  $$('[data-tabs]').forEach((box) => {
    const tabs = $$('[role="tab"]', box);
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        const n = tabs[(i + d + tabs.length) % tabs.length];
        select(n); n.focus();
      });
    });
  });

  /* Booking form -> WhatsApp (nothing stored) */
  const form = $('[data-form]');
  if (form) {
    const msg = $('#f-msg');
    const count = $('[data-count]');
    msg.addEventListener('input', () => { count.textContent = `${msg.value.length} / 180`; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = (n) => form.elements.namedItem(n);
      const name = f('name').value.trim();
      const phone = f('phone').value.trim();
      const err = $('[data-error]');
      f('name').closest('.field').classList.toggle('is-invalid', !name);
      f('phone').closest('.field').classList.toggle('is-invalid', !phone);
      if (!name || !phone) { err.hidden = false; (name ? f('phone') : f('name')).focus(); return; }
      err.hidden = true;
      const lines = [
        T.hello,
        `${T.name} : ${name}`,
        `${T.phone} : ${phone}`,
        `${T.service} : ${f('service').value}`,
        `${T.slot} : ${f('slot').value}`,
      ];
      if (msg.value.trim()) lines.push(`${T.msg} : ${msg.value.trim()}`);
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
    });
  }

  /* Magnetic buttons */
  if (finePointer && !reduce) {
    $$('[data-magnetic]').forEach((el) => {
      const span = $('span', el);
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.16}px, ${dy * 0.26}px)`;
        if (span) span.style.transform = `translate(${dx * 0.07}px, ${dy * 0.1}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; if (span) span.style.transform = ''; });
    });
  }

  /* Scroll effects */
  const header = $('[data-header]');
  const mbar = $('[data-mbar]');
  const hero = $('.hero');
  const rdv = $('#rdv');
  const steps = $('[data-steps] .steps__list');
  const parallax = $$('[data-parallax]').map((el) => ({ el, k: parseFloat(el.dataset.parallax) || 0.05 }));
  const navLinks = $$('.nav a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  let lastY = window.scrollY, ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight;
    header.classList.toggle('is-scrolled', y > 40);
    if (y > lastY + 4 && y > 200 && !menu.classList.contains('is-open')) header.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 200) header.classList.remove('is-hidden');
    lastY = y;
    if (mbar) mbar.classList.toggle('is-on', y > hero.offsetHeight * 0.6 && rdv.getBoundingClientRect().top > vh);
    sections.forEach((s, i) => { const r = s.getBoundingClientRect(); navLinks[i].classList.toggle('is-active', r.top < vh * 0.4 && r.bottom > vh * 0.4); });
    if (reduce) return;
    parallax.forEach(({ el, k }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      el.style.translate = `0 ${(-(r.top + r.height / 2 - vh / 2) * k).toFixed(1)}px`;
    });
    if (steps) {
      const r = steps.getBoundingClientRect();
      steps.style.setProperty('--p', Math.min(1, Math.max(0, (vh * 0.75 - r.top) / (r.height + vh * 0.2))).toFixed(3));
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  if (lenis) lenis.on('scroll', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  const yr = $('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();
})();
