/* =============================================================
   NOKTURN — ARKADY Architektura and Design (site-02)
   Zero zależności. ES module. Wszystko lokalnie.
   ============================================================= */

const doc = document;
const rmQuery = matchMedia('(prefers-reduced-motion: reduce)');
const fineQuery = matchMedia('(hover: hover) and (pointer: fine)');
const scenes = Array.from(doc.querySelectorAll('.scene'));

const scrollBehavior = () => (rmQuery.matches ? 'auto' : 'smooth');

/* ---------- 1. Wideo ambient: autoplay muted, pauza poza viewportem,
               wyłączone przy prefers-reduced-motion (statyczny kadr) ---------- */

function setupVideos() {
  const vids = Array.from(doc.querySelectorAll('video.ambient'));
  if (!vids.length) return;

  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const v = en.target;
      if (en.isIntersecting && !rmQuery.matches) {
        v.play().catch(() => { /* autoplay zablokowany -> zostaje kadr */ });
      } else {
        v.pause();
      }
    }
  }, { threshold: 0.2 });

  for (const v of vids) {
    v.addEventListener('playing', () => {
      const wrap = v.closest('.scene__media');
      if (wrap) wrap.classList.add('has-video');
    });
  }

  function apply() {
    for (const v of vids) {
      const wrap = v.closest('.scene__media');
      if (rmQuery.matches) {
        v.pause();
        v.hidden = true;
        if (wrap) wrap.classList.remove('has-video');
        io.unobserve(v);
      } else {
        v.muted = true;
        // pełny preload tylko dla wideo uwertury; sceny dalsze doładują się przy wejściu
        v.preload = v.closest('#uwertura') ? 'auto' : 'metadata';
        v.hidden = false;
        io.observe(v);
      }
    }
  }

  apply();
  if (rmQuery.addEventListener) rmQuery.addEventListener('change', apply);
}

/* ---------- 2. Animacje wejścia (kurtynowe wipes, świetlne litery, fade) ---------- */

function setupReveals() {
  const els = doc.querySelectorAll('.reveal, .reveal-letters, .reveal-wipe');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) {
        en.target.classList.add('is-visible');
        io.unobserve(en.target);
      }
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

  // Elementy chowane przez clip-path (reveal-wipe) nigdy nie "przecinają" viewportu
  // (Chrome uwzględnia clip-path w geometrii IO), więc obserwujemy ich scenę-rodzica.
  const wipesByHost = new Map();
  els.forEach((el) => {
    if (!el.classList.contains('reveal-wipe')) { io.observe(el); return; }
    const host = el.closest('.scene') || el.parentElement || el;
    if (!wipesByHost.has(host)) wipesByHost.set(host, []);
    wipesByHost.get(host).push(el);
  });
  if (wipesByHost.size) {
    const ioWipe = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) {
          (wipesByHost.get(en.target) || []).forEach((el) => el.classList.add('is-visible'));
          ioWipe.unobserve(en.target);
        }
      }
    }, { threshold: 0.15 });
    wipesByHost.forEach((_, host) => ioWipe.observe(host));
  }
}

/* ---------- 3. Scena bieżąca: wskaźnik postępu, licznik, Ken Burns ---------- */

let currentScene = 0;
const railLinks = Array.from(doc.querySelectorAll('.rail a'));
const counterEl = doc.getElementById('scene-counter');

function updateCurrent() {
  railLinks.forEach((a, i) => {
    if (i === currentScene) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
  if (counterEl) counterEl.textContent = String(currentScene + 1).padStart(2, '0');
  scenes.forEach((s, i) => s.classList.toggle('is-current', i === currentScene));
}

function setupCurrentScene() {
  if (!scenes.length) return;
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) {
        const idx = scenes.indexOf(en.target);
        if (idx !== -1 && idx !== currentScene) {
          currentScene = idx;
          updateCurrent();
        }
      }
    }
  }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
  scenes.forEach((s) => io.observe(s));
  updateCurrent();
}

/* ---------- 4. Nawigacja: przewijanie do scen (menu, rail, przyciski) ---------- */

function scrollToScene(index, moveFocus = true) {
  const s = scenes[index];
  if (!s) return;
  s.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  if (moveFocus) s.focus({ preventScroll: true });
}

function scrollToId(id, moveFocus = true) {
  const idx = scenes.findIndex((s) => s.id === id);
  if (idx !== -1) scrollToScene(idx, moveFocus);
}

/* ---------- 5. Menu-kurtyna ---------- */

const menuBtn = doc.querySelector('.menu-btn');
const curtain = doc.getElementById('curtain');
let menuOpen = false;
let lastFocused = null;

function openMenu() {
  if (!curtain) return;
  menuOpen = true;
  lastFocused = doc.activeElement;
  curtain.classList.add('is-open');
  curtain.inert = false;
  menuBtn.setAttribute('aria-expanded', 'true');
  doc.documentElement.classList.add('menu-open');
  doc.documentElement.style.overflow = 'hidden';
  const first = curtain.querySelector('a');
  if (first) first.focus();
}

function closeMenu(restoreFocus = true) {
  if (!curtain) return;
  menuOpen = false;
  curtain.classList.remove('is-open');
  curtain.inert = true;
  menuBtn.setAttribute('aria-expanded', 'false');
  doc.documentElement.classList.remove('menu-open');
  doc.documentElement.style.overflow = '';
  if (restoreFocus) (lastFocused || menuBtn).focus();
}

function setupMenu() {
  if (!menuBtn || !curtain) return;
  curtain.inert = true;
  menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));

  // pułapka fokusa wewnątrz kurtyny
  curtain.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = Array.from(curtain.querySelectorAll('a[href]'));
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  curtain.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const id = a.getAttribute('href').slice(1);
      closeMenu(false);
      requestAnimationFrame(() => scrollToId(id));
    });
  });
}

/* ---------- 6. Klawiatura: strzałki / PgUp / PgDn / Home / End między scenami ---------- */

function setupKeys() {
  addEventListener('keydown', (e) => {
    if (menuOpen) {
      if (e.key === 'Escape') { e.preventDefault(); closeMenu(); }
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const t = e.target;
    if (t instanceof Element && (t.matches('input, textarea, select') || t.isContentEditable)) return;

    switch (e.key) {
      case 'ArrowDown':
      case 'PageDown':
        e.preventDefault();
        scrollToScene(Math.min(currentScene + 1, scenes.length - 1));
        break;
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault();
        scrollToScene(Math.max(currentScene - 1, 0));
        break;
      case 'Home':
        e.preventDefault();
        scrollToScene(0);
        break;
      case 'End':
        e.preventDefault();
        scrollToScene(scenes.length - 1);
        break;
    }
  });
}

/* ---------- 7. Linki z data-scroll (rail, „Wejdź", sygnet) ---------- */

function setupScrollLinks() {
  doc.querySelectorAll('a[data-scroll]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href') || '';
      if (!href.startsWith('#')) return;
      e.preventDefault();
      if (menuOpen) closeMenu(false);
      scrollToId(href.slice(1));
    });
  });
}

/* ---------- 8. Reflektor za kursorem (desktop, bez redukcji ruchu) ---------- */

function setupSpotlight() {
  const el = doc.querySelector('.spotlight');
  if (!el) return;
  let raf = 0;
  let lastX = 0;
  let lastY = 0;
  let listening = false;

  const onMove = (e) => {
    lastX = e.clientX;
    lastY = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      el.style.setProperty('--mx', lastX + 'px');
      el.style.setProperty('--my', lastY + 'px');
    });
  };

  const check = () => {
    const on = fineQuery.matches && !rmQuery.matches && innerWidth >= 1024;
    el.classList.toggle('is-on', on);
    if (on && !listening) { addEventListener('pointermove', onMove, { passive: true }); listening = true; }
    else if (!on && listening) { removeEventListener('pointermove', onMove); listening = false; }
  };

  check();
  addEventListener('resize', check, { passive: true });
  if (rmQuery.addEventListener) rmQuery.addEventListener('change', check);
  if (fineQuery.addEventListener) fineQuery.addEventListener('change', check);
}

/* ---------- 9. Pas „za kulisami": przeciąganie myszą ---------- */

function setupBackstageDrag() {
  doc.querySelectorAll('.backstage__track').forEach((track) => {
    let dragging = false;
    let startX = 0;
    let startLeft = 0;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      dragging = true;
      startX = e.clientX;
      startLeft = track.scrollLeft;
      track.setPointerCapture(e.pointerId);
      track.classList.add('is-drag');
    });
    track.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      track.scrollLeft = startLeft - (e.clientX - startX);
    });
    const end = () => { dragging = false; track.classList.remove('is-drag'); };
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
  });
}

/* ---------- 10. Formularz „rezerwacja rozmowy": walidacja lokalna,
                uczciwy komunikat (bez backendu, zero fikcyjnych potwierdzeń) ---------- */

function setupForm() {
  const form = doc.getElementById('contact-form');
  if (!form) return;

  const fields = {
    name: { input: doc.getElementById('f-name'), error: doc.getElementById('e-name'),
      valid: (v) => v.trim().length >= 2 },
    email: { input: doc.getElementById('f-email'), error: doc.getElementById('e-email'),
      valid: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) },
    phone: { input: doc.getElementById('f-phone'), error: doc.getElementById('e-phone'),
      valid: (v) => v.trim() === '' || /^\+?[\d\s\-()]{7,18}$/.test(v.trim()) },
    message: { input: doc.getElementById('f-message'), error: doc.getElementById('e-message'),
      valid: (v) => v.trim().length >= 10 }
  };

  const result = form.querySelector('.form__result');

  function setFieldState(f, ok) {
    if (!f.input || !f.error) return;
    f.error.hidden = ok;
    if (ok) f.input.removeAttribute('aria-invalid');
    else f.input.setAttribute('aria-invalid', 'true');
  }

  Object.values(fields).forEach((f) => {
    if (!f.input) return;
    f.input.addEventListener('input', () => setFieldState(f, true));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;

    Object.values(fields).forEach((f) => {
      if (!f.input) return;
      const ok = f.valid(f.input.value);
      setFieldState(f, ok);
      if (!ok && !firstInvalid) firstInvalid = f.input;
    });

    if (firstInvalid) {
      result.innerHTML = '';
      firstInvalid.focus();
      return;
    }

    const topicEl = doc.getElementById('f-topic');
    const topic = topicEl ? topicEl.value : 'Rozmowa wstępna';
    const subject = encodeURIComponent('Rezerwacja rozmowy — ' + topic);

    // Uczciwy komunikat: strona koncepcyjna bez zaplecza — nic nie zostało wysłane.
    result.innerHTML =
      '<div class="result-box">' +
      '<p><strong>Ta strona jest prezentacją koncepcji — formularz nie wysyła wiadomości.</strong> ' +
      'Wszystko, co powyżej, pozostało wyłącznie na Twoim ekranie.</p>' +
      '<p>Aby naprawdę zarezerwować rozmowę, napisz: ' +
      '<a href="mailto:k.janicka@arkady.co?subject=' + subject + '">k.janicka@arkady.co</a> ' +
      'albo zadzwoń: <a href="tel:+48692433820">+48 692 433 820</a>.</p>' +
      '</div>';

    const box = result.querySelector('.result-box');
    if (box) box.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' });
  });
}

/* ---------- start ---------- */

setupVideos();
setupReveals();
setupCurrentScene();
setupMenu();
setupKeys();
setupScrollLinks();
setupSpotlight();
setupBackstageDrag();
setupForm();
