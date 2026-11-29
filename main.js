import { showSceneFallback } from './scene-fallback.js';


/* ==========================================================================
   Configuração base
   ========================================================================== */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGSAP = typeof window.gsap !== 'undefined';
const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';

if (hasGSAP && hasScrollTrigger) {
  window.gsap.registerPlugin(window.ScrollTrigger);
}

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

/* ==========================================================================
   Utilidades de interface
   ========================================================================== */

const year = $('[data-year]');
if (year) year.textContent = String(new Date().getFullYear());

/* Header com fundo ao rolar */

const header = $('[data-header]');

function updateHeader() {
  if (!header) return;
  header.classList.toggle('is-scrolled', window.scrollY > 24);
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* Link ativo na navegação */

const navLinks = $$('.nav__links a[href^="#"]');
const navSections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && navSections.length) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
  );

  navSections.forEach((section) => navObserver.observe(section));
}

/* ==========================================================================
   Menu mobile
   ========================================================================== */

const menu = $('[data-menu]');
const menuToggle = $('[data-menu-toggle]');
const menuLabel = menuToggle ? $('.sr-only', menuToggle) : null;
const menuLinks = $$('[data-menu-link]');
let menuOpen = false;

function setMenuLabel(open) {
  if (menuLabel) menuLabel.textContent = open ? 'Fechar menu' : 'Abrir menu';
}

function openMenu() {
  if (!menu || !menuToggle || menuOpen) return;

  menuOpen = true;
  menu.hidden = false;
  menuToggle.setAttribute('aria-expanded', 'true');
  document.body.classList.add('menu-open');
  setMenuLabel(true);

  if (hasGSAP && !prefersReducedMotion) {
    const gsap = window.gsap;

    gsap.killTweensOf(menu);
    gsap.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
    gsap.fromTo(
      $$('.menu__nav a', menu),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out', delay: 0.05 }
    );
    gsap.fromTo(
      $('.menu__footer', menu),
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, delay: 0.3, ease: 'power2.out' }
    );
  } else {
    menu.style.opacity = '1';
  }

  window.setTimeout(() => {
    if (!menuOpen) return;
    const first = $('.menu__nav a', menu);
    if (first) first.focus({ preventScroll: true });
  }, 60);
}

function closeMenu({ restoreFocus = true } = {}) {
  if (!menu || !menuToggle || !menuOpen) return;

  menuOpen = false;
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
  setMenuLabel(false);

  if (hasGSAP && !prefersReducedMotion) {
    const gsap = window.gsap;

    gsap.killTweensOf(menu);
    gsap.to(menu, {
      opacity: 0,
      duration: 0.22,
      ease: 'power2.in',
      onComplete: () => {
        if (!menuOpen) {
          menu.hidden = true;
          menu.style.opacity = '';
        }
      },
    });
  } else {
    menu.hidden = true;
    menu.style.opacity = '';
  }

  if (restoreFocus) menuToggle.focus({ preventScroll: true });
}

menuToggle?.addEventListener('click', () => {
  if (menuOpen) closeMenu();
  else openMenu();
});

menuLinks.forEach((link) => {
  link.addEventListener('click', () => closeMenu());
});

$$('.site-header a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    if (menuOpen) closeMenu({ restoreFocus: false });
  });
});

document.addEventListener('keydown', (event) => {
  if (!menuOpen) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeMenu();
    return;
  }

  if (event.key !== 'Tab' || !menu || !menuToggle) return;

  const headerFocusables = header
    ? $$('a, button', header).filter((el) => el.offsetParent !== null)
    : [];
  const menuFocusables = $$('a, button', menu).filter((el) => el.offsetParent !== null);
  const focusables = [...headerFocusables, ...menuFocusables];

  if (!focusables.length) return;

  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

window.addEventListener('resize', () => {
  if (menuOpen && window.innerWidth > 860) {
    closeMenu({ restoreFocus: false });
  }
});

/* ==========================================================================
   Formulário (demonstração)
   ========================================================================== */

const form = $('[data-form]');
const formSuccess = $('[data-form-success]');

form?.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  form.hidden = true;

  if (formSuccess) {
    formSuccess.hidden = false;
    formSuccess.focus({ preventScroll: true });

    if (hasGSAP && !prefersReducedMotion) {
      window.gsap.fromTo(
        formSuccess,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
      );
    }
  }
});

/* ==========================================================================
   Animações GSAP
   ========================================================================== */

if (hasGSAP) {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!prefersReducedMotion) {
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    heroTl
      .fromTo('.nav', { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0)
      .fromTo('.hero__eyebrow', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 0.1)
      .fromTo(
        '.hero__title .line > span',
        { yPercent: 115 },
        { yPercent: 0, duration: 1.05, stagger: 0.09 },
        0.15
      )
      .fromTo('.hero__lead', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.55)
      .fromTo('.hero__actions', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.7)
      .fromTo('.hero__stats', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.82)
      .fromTo(
        '.hero__visual',
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 1.1 },
        0.35
      )
      .fromTo('.scroll-cue', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 1.1);
  }

  window.__solarisReady = true;
  document.documentElement.classList.remove('js-anim');

  if (ScrollTrigger) {
    if (!prefersReducedMotion) {
      /* Cabeçalhos de seção */
      $$('.section-head').forEach((head) => {
        gsap.from(head.children, {
          y: 34,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: head, start: 'top 86%', once: true },
        });
      });

      /* Cards de tecnologia */
      gsap.from('.feature-card', {
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.features__grid', start: 'top 84%', once: true },
      });

      /* Intro de performance */
      gsap.from('.performance__intro > *', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.performance__grid', start: 'top 80%', once: true },
      });

      /* Métricas */
      gsap.from('.metric', {
        y: 32,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.metrics', start: 'top 85%', once: true },
      });

      /* Barras de comparação */
      gsap.from('.bar__fill', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.1,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.bars', start: 'top 85%', once: true },
      });

      /* Imagem do projeto */
      gsap.from('.project__image-wrap img', {
        scale: 1.12,
        duration: 1.4,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.project__image-wrap', start: 'top 82%', once: true },
      });

      gsap.from('.project__caption', {
        y: 16,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.project__image-wrap', start: 'top 75%', once: true },
      });

      /* Texto do projeto */
      gsap.from('.project__copy > *', {
        y: 30,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.project__copy', start: 'top 80%', once: true },
      });

      /* Linha do tempo do projeto */
      gsap.from('.steps__line', {
        scaleY: 0,
        transformOrigin: 'top center',
        duration: 1.2,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: '.steps', start: 'top 80%', once: true },
      });

      gsap.from('.step', {
        x: -14,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.steps', start: 'top 80%', once: true },
      });

      /* CTA */
      gsap.from('.cta__panel > *:not(.cta__glow)', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.cta__panel', start: 'top 82%', once: true },
      });

      /* Contadores */
      $$('[data-count]').forEach((el) => {
        const end = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);

        if (!Number.isFinite(end)) return;

        const formatter = new Intl.NumberFormat('pt-BR', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });
        const state = { value: 0 };

        el.textContent = formatter.format(0);

        gsap.to(state, {
          value: end,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          onUpdate: () => {
            el.textContent = formatter.format(state.value);
          },
          onComplete: () => {
            el.textContent = formatter.format(end);
          },
        });
      });

      /* Parallax suave nos fundos */
      $$('[data-parallax]').forEach((el) => {
        const section = el.closest('section');

        gsap.to(el, {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: section || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }

    window.addEventListener('load', () => ScrollTrigger.refresh());

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }
} else {
  document.documentElement.classList.remove('js-anim');
}

/* ==========================================================================
   Cena 3D — carregada depois da interface
   ========================================================================== */

const sceneContainer = document.getElementById('scene');

if (sceneContainer) {
  const loadScene = () => {
    import('./scene.js').catch((error) => {
      console.error('SOLARIS: falha ao carregar a cena 3D', error);
      showSceneFallback(sceneContainer);
    });
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(loadScene, { timeout: 1200 });
  } else {
    window.setTimeout(loadScene, 400);
  }
}
