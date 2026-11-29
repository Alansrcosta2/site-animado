import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { showSceneFallback } from './scene-fallback.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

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
      antialias: isFinePointer,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (error) {
    showSceneFallback(container);
    return;
  }

  const initialWidth = container.clientWidth || 640;
  const initialHeight = container.clientHeight || 480;
  const maxPixelRatio = isFinePointer ? 2 : 1.5;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
  renderer.setSize(initialWidth, initialHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = isFinePointer;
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
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));

  const key = new THREE.DirectionalLight(0xfff0d2, 3.0);
  key.position.set(3.5, 7, 5);
  key.castShadow = isFinePointer;
  key.shadow.mapSize.set(isFinePointer ? 1024 : 512, isFinePointer ? 1024 : 512);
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

  const rim = new THREE.DirectionalLight(0x8fe3bd, 1.8);
  rim.position.set(-5, 3, -3);
  scene.add(rim);

  const warm = new THREE.PointLight(0xffb648, 22, 14, 2);
  warm.position.set(2.6, 2.4, -3.6);
  scene.add(warm);

  /* Plataforma */
  const platformGroup = new THREE.Group();
  platformGroup.position.y = -1.2;
  scene.add(platformGroup);

  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 2.85, 0.18, 48),
    new THREE.MeshStandardMaterial({
      color: 0x141d19,
      metalness: 0.55,
      roughness: 0.38,
    })
  );
  platform.receiveShadow = true;
  platformGroup.add(platform);

  const platformTexture = createPlatformTexture();
  const platformTop = new THREE.Mesh(
    new THREE.CircleGeometry(2.69, 48),
    new THREE.MeshStandardMaterial({
      map: platformTexture,
      color: platformTexture ? 0xffffff : 0x121b17,
      metalness: 0.35,
      roughness: 0.6,
    })
  );
  platformTop.rotation.x = -Math.PI / 2;
  platformTop.position.y = 0.091;
  platformTop.receiveShadow = true;
  platformGroup.add(platformTop);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.72, 0.012, 8, 96),
    new THREE.MeshBasicMaterial({
      color: 0xffb648,
      transparent: true,
      opacity: 0.65,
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
    new THREE.SphereGeometry(0.5, 24, 24),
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
      opacity: 0.32,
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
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

  const frameInterval = isFinePointer ? 1000 / 60 : 1000 / 30;
  let lastFrame = 0;

  function tick(now = performance.now()) {
    requestAnimationFrame(tick);

    if (!visible || !pageVisible || contextLost) return;
    if (now - lastFrame < frameInterval) return;

    lastFrame = now;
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
    color: 0x2b3630,
    metalness: 0.9,
    roughness: 0.28,
    envMapIntensity: 1.25,
  });

  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(width, height, depth, 3, 0.045),
    frameMaterial
  );
  frame.castShadow = true;
  frame.receiveShadow = true;
  group.add(frame);

  const back = new THREE.Mesh(
    new RoundedBoxGeometry(width - 0.18, height - 0.18, 0.035, 2, 0.02),
    new THREE.MeshStandardMaterial({
      color: 0x101a16,
      metalness: 0.45,
      roughness: 0.62,
      envMapIntensity: 0.8,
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
      color: cellTexture ? 0xffffff : 0x123a5e,
      roughness: 0.22,
      metalness: 0.5,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.3,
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
  canvas.width = 768;
  canvas.height = 450;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const base = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  base.addColorStop(0, '#0a1c30');
  base.addColorStop(0.5, '#102a46');
  base.addColorStop(1, '#0a1a2c');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cols = 10;
  const rows = 6;
  const gap = 5;
  const cellW = (canvas.width - gap * (cols + 1)) / cols;
  const cellH = (canvas.height - gap * (rows + 1)) / rows;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = gap + col * (cellW + gap);
      const y = gap + row * (cellH + gap);

      const gradient = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
      gradient.addColorStop(0, '#123a5e');
      gradient.addColorStop(0.35, '#1e6396');
      gradient.addColorStop(0.6, '#18527e');
      gradient.addColorStop(1, '#0d2c4a');
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, cellW, cellH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, cellW, cellH);
      ctx.clip();

      const sheen = ctx.createLinearGradient(x, y + cellH, x + cellW, y);
      sheen.addColorStop(0, 'rgba(140, 220, 255, 0)');
      sheen.addColorStop(0.48, 'rgba(140, 220, 255, 0.16)');
      sheen.addColorStop(0.52, 'rgba(255, 255, 255, 0.2)');
      sheen.addColorStop(0.6, 'rgba(140, 220, 255, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(x, y, cellW, cellH);
      ctx.restore();

      ctx.strokeStyle = 'rgba(200, 222, 236, 0.45)';
      ctx.lineWidth = 1.6;

      for (let i = 1; i <= 3; i++) {
        const busbar = x + (cellW * i) / 4;
        ctx.beginPath();
        ctx.moveTo(busbar, y + 5);
        ctx.lineTo(busbar, y + cellH - 5);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(180, 205, 220, 0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);
    }
  }

  ctx.strokeStyle = 'rgba(190, 212, 226, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return texture;
}

function createPlatformTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(0.5, 0.5);
  ctx.fillStyle = '#0e1713';
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = 'rgba(247, 244, 236, 0.12)';
  ctx.lineWidth = 2;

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
    ctx.lineWidth = radius === 480 ? 4 : 2;
    ctx.stroke();
  }

  const glow = ctx.createRadialGradient(512, 512, 0, 512, 512, 512);
  glow.addColorStop(0, 'rgba(255, 182, 72, 0.16)');
  glow.addColorStop(0.45, 'rgba(255, 182, 72, 0.05)');
  glow.addColorStop(0.75, 'rgba(12, 21, 18, 0.3)');
  glow.addColorStop(1, 'rgba(12, 21, 18, 0.88)');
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
  const count = isFinePointer ? 140 : 80;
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
