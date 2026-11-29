export function showSceneFallback(container) {
  if (!container || container.querySelector('.scene__fallback')) return;

  container.innerHTML = '';

  const image = document.createElement('img');
  image.className = 'scene__fallback';
  image.src = './assets/reference/solar-panel.jpg';
  image.alt = 'Detalhe das células de um painel solar fotovoltaico';
  image.width = 800;
  image.height = 1067;
  image.loading = 'lazy';
  image.decoding = 'async';
  container.appendChild(image);
  container.classList.add('is-fallback');
  container.setAttribute('aria-label', 'Detalhe das células de um painel solar fotovoltaico.');

  const hint = container.closest('.hero__visual')?.querySelector('.scene-hint');
  if (hint) hint.hidden = true;
}
