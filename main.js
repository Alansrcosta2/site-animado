import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ==========================================================================
   Configuração base
   ========================================================================== */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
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
   Three.js — painel solar procedural
   ========================================================================== */

try {
  initScene();
} catch (error) {
  console.error('SOLARIS: falha ao iniciar a cena 3D', error);
  const sceneContainer = document.getElementById('scene');
  if (sceneContainer) showSceneFallback(sceneContainer);
}

function initScene() {
  const container = document.getElementById('scene');
  if (!container) return;

  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (error) {
    showSceneFallback(container);
    return;
  }

  const initialWidth = container.clientWidth || 640;
  const initialHeight = container.clientHeight || 480;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(initialWidth, initialHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.touchAction = 'pan-y';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, initialWidth / initialHeight, 0.1, 100);
  camera.position.set(0, 1.3, 7.4);
  camera.lookAt(0, 0.55, 0);

  /* Ambiente de estúdio para reflexos */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment(renderer);
  const envMap = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envMap;

  if (typeof envScene.dispose === 'function') envScene.dispose();
  pmrem.dispose();

  /* Luzes */
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));

  const key = new THREE.DirectionalLight(0xfff0d2, 2.4);
  key.position.set(3.5, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 20;
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -5;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  key.shadow.camera.updateProjectionMatrix();
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x8fe3bd, 1.4);
  rim.position.set(-5, 3, -3);
  scene.add(rim);

  const warm = new THREE.PointLight(0xffb648, 18, 14, 2);
  warm.position.set(2.6, 2.4, -3.6);
  scene.add(warm);

  /* Plataforma */
  const platformGroup = new THREE.Group();
  platformGroup.position.y = -1.2;
  scene.add(platformGroup);

  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 2.85, 0.18, 64),
    new THREE.MeshStandardMaterial({
      color: 0x0a100e,
      metalness: 0.55,
      roughness: 0.38,
    })
  );
  platform.receiveShadow = true;
  platformGroup.add(platform);

  const platformTexture = createPlatformTexture();
  const platformTop = new THREE.Mesh(
    new THREE.CircleGeometry(2.69, 64),
    new THREE.MeshStandardMaterial({
      map: platformTexture,
      color: platformTexture ? 0xffffff : 0x0a100e,
      metalness: 0.35,
      roughness: 0.6,
    })
  );
  platformTop.rotation.x = -Math.PI / 2;
  platformTop.position.y = 0.091;
  platformTop.receiveShadow = true;
  platformGroup.add(platformTop);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.72, 0.012, 8, 160),
    new THREE.MeshBasicMaterial({
      color: 0xffb648,
      transparent: true,
      opacity: 0.55,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.1;
  platformGroup.add(ring);

  /* Painel solar */
  const panel = createPanel(renderer);
  panel.position.y = 0.78;
  panel.rotation.set(-0.12, -0.32, 0.02);
  scene.add(panel);

  /* Sol e brilho */
  const sunGroup = new THREE.Group();
  sunGroup.position.set(2.4, 2.15, -4.2);
  scene.add(sunGroup);

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd27a })
  );
  sunGroup.add(sun);

  const glowMaterial = new THREE.SpriteMaterial({
    map: createGlowTexture(),
    color: 0xffb648,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.85,
  });
  const glow = new THREE.Sprite(glowMaterial);
  glow.scale.set(5.2, 5.2, 1);
  sunGroup.add(glow);

  /* Partículas */
  const particles = createParticles();
  scene.add(particles);

  /* Sombra de contato */
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 3.6),
    new THREE.MeshBasicMaterial({
      map: createRadialShadowTexture(),
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, -1.095, 0);
  scene.add(contactShadow);

  /* Controles (apenas mouse/trackpad) */
  let controls = null;

  if (!prefersReducedMotion && isFinePointer) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.55, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.55;
    controls.minAzimuthAngle = -Math.PI * 0.22;
    controls.maxAzimuthAngle = Math.PI * 0.22;
    controls.update();
  }

  let contextLost = false;

  function resize() {
    if (contextLost) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    camera.aspect = width / height;

    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const targetWidth = 4.7;
    const distance = Math.max(
      6.4,
      targetWidth / (2 * Math.tan(vFov / 2) * camera.aspect)
    );

    camera.position.set(0, 1.3, distance);
    camera.lookAt(0, 0.55, 0);
    camera.updateProjectionMatrix();

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
      container.classList.add('is-ready');
    }
  }

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
  } else {
    window.addEventListener('resize', resize);
  }

  resize();

  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    contextLost = true;
    showSceneFallback(container);
  });

  if (prefersReducedMotion) {
    renderer.render(scene, camera);
    container.classList.add('is-ready');
    return;
  }

  const clock = new THREE.Clock();
  let visible = true;
  let pageVisible = !document.hidden;

  if ('IntersectionObserver' in window) {
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );

    visibilityObserver.observe(container);
  }

  document.addEventListener('visibilitychange', () => {
    pageVisible = !document.hidden;
  });

  function tick() {
    requestAnimationFrame(tick);

    if (!visible || !pageVisible || contextLost) return;

    const t = clock.getElapsedTime();

    panel.position.y = 0.78 + Math.sin(t * 0.7) * 0.055;
    panel.rotation.y = -0.32 + Math.sin(t * 0.32) * 0.12;
    panel.rotation.x = -0.12 + Math.sin(t * 0.48) * 0.018;

    particles.rotation.y = t * 0.025;
    glow.material.opacity = 0.82 + Math.sin(t * 1.1) * 0.05;
    ring.material.opacity = 0.45 + Math.sin(t * 0.8) * 0.08;

    if (controls) controls.update();

    renderer.render(scene, camera);

    if (!container.classList.contains('is-ready')) {
      container.classList.add('is-ready');
    }
  }

  tick();
}

/* ==========================================================================
   Modelo procedural do painel
   ========================================================================== */

function createPanel(renderer) {
  const group = new THREE.Group();

  const width = 3.4;
  const height = 2.12;
  const depth = 0.13;

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0x1d2420,
    metalness: 0.9,
    roughness: 0.28,
    envMapIntensity: 1.1,
  });

  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(width, height, depth, 4, 0.045),
    frameMaterial
  );
  frame.castShadow = true;
  frame.receiveShadow = true;
  group.add(frame);

  const back = new THREE.Mesh(
    new RoundedBoxGeometry(width - 0.18, height - 0.18, 0.035, 2, 0.02),
    new THREE.MeshStandardMaterial({
      color: 0x08100d,
      metalness: 0.45,
      roughness: 0.62,
      envMapIntensity: 0.6,
    })
  );
  back.position.z = -depth / 2 - 0.005;
  back.castShadow = true;
  group.add(back);

  const cellTexture = createCellTexture(renderer);

  const cells = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.28, height - 0.28),
    new THREE.MeshPhysicalMaterial({
      map: cellTexture,
      color: cellTexture ? 0xffffff : 0x0b2a4a,
      roughness: 0.22,
      metalness: 0.5,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.15,
    })
  );
  cells.position.z = depth / 2 + 0.008;
  group.add(cells);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.24, height - 0.24),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.07,
      roughness: 0.04,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 2.2,
      depthWrite: false,
    })
  );
  glass.position.z = depth / 2 + 0.018;
  group.add(glass);

  const accent = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.34, 0.012, 0.012),
    new THREE.MeshBasicMaterial({
      color: 0xffb648,
      transparent: true,
      opacity: 0.65,
    })
  );
  accent.position.set(0, -height / 2 + 0.055, depth / 2 + 0.02);
  group.add(accent);

  const screwGeometry = new THREE.CylinderGeometry(0.022, 0.022, 0.022, 12);
  const screwMaterial = new THREE.MeshStandardMaterial({
    color: 0xc8cec9,
    metalness: 1,
    roughness: 0.22,
    envMapIntensity: 1.4,
  });

  const inset = 0.11;

  [
    [-width / 2 + inset, height / 2 - inset],
    [width / 2 - inset, height / 2 - inset],
    [-width / 2 + inset, -height / 2 + inset],
    [width / 2 - inset, -height / 2 + inset],
  ].forEach(([x, y]) => {
    const screw = new THREE.Mesh(screwGeometry, screwMaterial);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(x, y, depth / 2 + 0.005);
    group.add(screw);
  });

  return group;
}

/* ==========================================================================
   Texturas procedurais
   ========================================================================== */

function createCellTexture(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 600;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const base = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  base.addColorStop(0, '#071424');
  base.addColorStop(0.5, '#0a1d33');
  base.addColorStop(1, '#06111f');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cols = 10;
  const rows = 6;
  const gap = 7;
  const cellW = (canvas.width - gap * (cols + 1)) / cols;
  const cellH = (canvas.height - gap * (rows + 1)) / rows;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = gap + col * (cellW + gap);
      const y = gap + row * (cellH + gap);

      const gradient = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
      gradient.addColorStop(0, '#0b2440');
      gradient.addColorStop(0.35, '#124a78');
      gradient.addColorStop(0.6, '#0d3560');
      gradient.addColorStop(1, '#071a30');
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, cellW, cellH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, cellW, cellH);
      ctx.clip();

      const sheen = ctx.createLinearGradient(x, y + cellH, x + cellW, y);
      sheen.addColorStop(0, 'rgba(120, 210, 255, 0)');
      sheen.addColorStop(0.48, 'rgba(120, 210, 255, 0.12)');
      sheen.addColorStop(0.52, 'rgba(255, 255, 255, 0.16)');
      sheen.addColorStop(0.6, 'rgba(120, 210, 255, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(x, y, cellW, cellH);
      ctx.restore();

      ctx.strokeStyle = 'rgba(190, 214, 230, 0.38)';
      ctx.lineWidth = 1.6;

      for (let i = 1; i <= 3; i++) {
        const busbar = x + (cellW * i) / 4;
        ctx.beginPath();
        ctx.moveTo(busbar, y + 5);
        ctx.lineTo(busbar, y + cellH - 5);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(160, 190, 210, 0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);
    }
  }

  ctx.strokeStyle = 'rgba(180, 205, 220, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return texture;
}

function createPlatformTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#08100d';
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = 'rgba(244, 241, 232, 0.07)';
  ctx.lineWidth = 1;

  const step = 64;

  for (let i = 0; i <= 1024; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  for (let radius = 120; radius <= 480; radius += 120) {
    ctx.beginPath();
    ctx.arc(512, 512, radius, 0, Math.PI * 2);
    ctx.strokeStyle = radius === 480
      ? 'rgba(255, 182, 72, 0.28)'
      : 'rgba(255, 182, 72, 0.12)';
    ctx.lineWidth = radius === 480 ? 2 : 1;
    ctx.stroke();
  }

  const glow = ctx.createRadialGradient(512, 512, 0, 512, 512, 512);
  glow.addColorStop(0, 'rgba(255, 182, 72, 0.10)');
  glow.addColorStop(0.45, 'rgba(255, 182, 72, 0.03)');
  glow.addColorStop(0.75, 'rgba(7, 11, 10, 0.35)');
  glow.addColorStop(1, 'rgba(7, 11, 10, 0.95)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 1024);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.18, 'rgba(255, 240, 200, 0.95)');
  gradient.addColorStop(0.42, 'rgba(255, 182, 72, 0.38)');
  gradient.addColorStop(0.7, 'rgba(255, 182, 72, 0.08)');
  gradient.addColorStop(1, 'rgba(255, 182, 72, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createRadialShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  gradient.addColorStop(0.35, 'rgba(0, 0, 0, 0.35)');
  gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.08)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(canvas);
}

function createParticles() {
  const count = 160;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const radius = 2.1 + Math.random() * 2.6;
    const angle = Math.random() * Math.PI * 2;
    const y = -0.9 + Math.random() * 3.8;

    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(angle) * radius * 0.55 - 0.4;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    size: 0.04,
    map: createGlowTexture(),
    color: 0xffd27a,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  return new THREE.Points(geometry, material);
}

function showSceneFallback(container) {
  if (container.querySelector('.scene__fallback')) return;

  container.innerHTML = '';

  const image = document.createElement('img');
  image.className = 'scene__fallback';
  image.src = './assets/reference/solar-panel.jpg';
  image.alt = 'Detalhe das células de um painel solar fotovoltaico';
  image.loading = 'lazy';
  container.appendChild(image);
  container.classList.add('is-fallback');
  container.setAttribute('aria-label', 'Detalhe das células de um painel solar fotovoltaico.');

  const hint = container.closest('.hero__visual')?.querySelector('.scene-hint');
  if (hint) hint.hidden = true;
}
