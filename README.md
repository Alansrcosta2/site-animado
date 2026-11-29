# SOLARIS

Landing page conceitual de energia solar com hero 3D procedural, animações de scroll e direção de arte dark premium.

**Demo online:** <https://alansrcosta2.github.io/site-animado/>

> **Demo de portfólio.** A SOLARIS é uma marca fictícia. Valores, economia e prazos são ilustrativos. O formulário não envia dados.

## O que está pronto

- Hero com painel solar 3D construído em código, sem modelo externo.
- Three.js carregado sob demanda depois da interface, em build minificado, para não bloquear a primeira pintura.
- GSAP + ScrollTrigger: entrada do hero, revelações por seção, contadores, barras e linha do tempo.
- Navegação com link ativo, menu mobile acessível, foco preso e fechamento com `Esc`.
- Estados de `prefers-reduced-motion`, fallback para falha de WebGL e menu funcional sem JavaScript.
- Layout responsivo; efeitos de hover apenas em ponteiro fino.
- Renderização pausada quando o canvas sai da tela ou a aba fica oculta.
- Cena mais leve no toque: sem antialias/sombras, pixel ratio 1.5 e limite de 30 fps; no desktop, 60 fps.
- Bibliotecas e fontes servidas localmente, sem CDN e sem `node_modules`.

## Rodar localmente

O projeto não tem build. Como usa ES modules e import map, precisa ser servido por HTTP (abrir `index.html` direto com `file://` não funciona).

```bash
cd ~/demos/site-animado
python3 -m http.server 8000 --bind 127.0.0.1
```

Abra no navegador:

```text
http://127.0.0.1:8000
```

Para acessar de outro dispositivo na mesma rede, troque o bind para `0.0.0.0` e use o IP local do aparelho. Não exponha esse servidor na internet: ele é apenas para desenvolvimento.

## Estrutura

```text
site-animado/
├── index.html
├── style.css
├── main.js
├── scene.js
├── scene-fallback.js
├── assets/
│   ├── fonts/
│   │   ├── space-grotesk-latin.woff2
│   │   ├── instrument-serif-italic-latin.woff2
│   │   ├── OFL-SpaceGrotesk.txt
│   │   ├── OFL-InstrumentSerif.txt
│   │   └── README.md
│   └── reference/
│       └── solar-panel.jpg
├── vendor/
│   ├── gsap.min.js
│   ├── ScrollTrigger.min.js
│   ├── three.module.js
│   ├── addons/
│   ├── gsap-LICENSE.txt
│   ├── three-LICENSE.txt
│   └── README.md
├── README.md
├── LICENSE
└── .gitignore
```

## Como funciona

### Movimento

- O `<head>` adiciona `.js-anim` antes da primeira pintura para evitar flash de conteúdo.
- A timeline do hero usa `fromTo` com estados finais explícitos, porque o CSS já define os estados iniciais.
- `window.__solarisReady` sinaliza que o JavaScript assumiu a entrada; há um timeout de segurança de 3 s que remove `.js-anim` se algo falhar.
- O restante das animações é registrado com ScrollTrigger e dispara uma única vez (`once: true`).
- Em `prefers-reduced-motion: reduce`, a timeline, os ScrollTriggers e os contadores são pulados; o HTML já contém os valores finais.

### Cena 3D

- `main.js` cuida da interface e carrega `scene.js` depois da primeira pintura, via `requestIdleCallback` (com fallback para `setTimeout`). O Three.js não bloqueia mais o hero.
- `scene.js` cria renderer, câmera, ambiente de estúdio (`RoomEnvironment` + PMREM), plataforma, painel, sol, partículas e sombra de contato.
- As texturas das células, da grade da plataforma, do brilho e da sombra são desenhadas em `<canvas>`, em resoluções reduzidas.
- `OrbitControls` só é criado em dispositivos com ponteiro fino. No toque, a cena tem rotação automática suave e `touch-action: pan-y`.
- O canvas pausa quando sai da tela ou quando a aba fica oculta. No desktop, o pixel ratio é limitado a 2 e a cena roda a 60 fps; no toque, 1.5 e 30 fps, sem antialias nem sombras.
- Se o WebGL falhar, `scene-fallback.js` substitui a cena pela imagem de referência. Sem JavaScript, o `<noscript>` também mostra a imagem.

### Formulário

O formulário valida nome e e-mail no navegador e exibe uma confirmação local. Nenhum dado é enviado, armazenado ou processado.

## Personalização

- Cores, raios, fontes e espaçamentos: tokens no topo de `style.css` (`:root`).
- Textos e seções: `index.html`.
- Interface e animações: `main.js`.
- Cena 3D: `scene.js`; fallback: `scene-fallback.js`.
- Dimensões e materiais do painel: função `createPanel()` em `scene.js`.
- Ajustes de câmera e enquadramento: `resize()` e `camera` em `initScene()` de `scene.js`.

## Acessibilidade

- Skip link para o conteúdo principal.
- Menu mobile com `aria-expanded`, foco preso, retorno de foco e fechamento com `Esc`.
- Labels associados aos campos; confirmação com `role="status"`.
- Elementos decorativos com `aria-hidden`.
- Respeito a `prefers-reduced-motion`.
- O canvas é decorativo para leitores de tela; o container tem `role="img"` e descrição textual.

## Limitações

- Projeto demonstrativo, sem backend, analytics ou envio real de formulário.
- Números e economia são ilustrativos.
- O modelo 3D é estilizado e procedural, não uma reconstrução fotorrealista de um produto.
- A imagem é uma referência fotográfica, não uma foto oficial do produto.
- Recursos modernos como import map, WebGL, `svh`, `overflow: clip` e a propriedade CSS `translate` exigem navegadores recentes. Em navegadores antigos, o layout e a imagem de fallback continuam funcionando.

## Validação

Checagem de sintaxe do módulo:

```bash
cd ~/demos/site-animado
TMP=/data/data/com.termux/files/usr/tmp/opencode
cp main.js "$TMP/main.mjs"
cp scene.js "$TMP/scene.mjs"
cp scene-fallback.js "$TMP/scene-fallback.mjs"
node --check "$TMP/main.mjs"
node --check "$TMP/scene.mjs"
node --check "$TMP/scene-fallback.mjs"
```

O projeto não possui suíte de testes automatizados. A inspeção visual e o teste de interação devem ser feitos no navegador.

## Deploy

Publicado em GitHub Pages: <https://alansrcosta2.github.io/site-animado/>.

É um site estático: basta publicar a pasta em GitHub Pages, Netlify, Vercel ou qualquer host estático. Todos os caminhos são relativos, então funciona em subdiretório.

A `canonical` e o `og:image` já apontam para a URL pública do GitHub Pages. Se o demo mudar de domínio, atualize essas URLs no `<head>`.

## Créditos e licenças

### Código

MIT. Veja `LICENSE`.

### Imagem

**Photovoltaic panel at the National Solar Energy Center in Israel** — David Shankbone, Wikimedia Commons, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

- Fonte: <https://commons.wikimedia.org/wiki/File:Photovoltaic_panel_at_the_National_Solar_Energy_Center_in_Israel.jpg>
- Cópia local: `assets/reference/solar-panel.jpg` (800 × 1067, JPEG progressivo), redimensionada a partir do original (2504 × 3340). Nenhum outro tratamento foi aplicado; a composição visual é feita via CSS.
- Usada na seção Projeto e como fallback da cena 3D.

### Fontes

- **Space Grotesk** — Florian Karsten, SIL Open Font License 1.1. Veja `assets/fonts/OFL-SpaceGrotesk.txt`.
- **Instrument Serif** — Instrument, SIL Open Font License 1.1. Veja `assets/fonts/OFL-InstrumentSerif.txt`.

### Bibliotecas

- **Three.js r160** — MIT. Veja `vendor/three-LICENSE.txt`.
- **GSAP 3.12.5 + ScrollTrigger** — GSAP Standard License. Veja `vendor/gsap-LICENSE.txt` e <https://gsap.com/standard-license/>.

Detalhes de origem e versão: `vendor/README.md`.

### Referências de processo

O modelo 3D foi escrito em código a partir da análise da imagem de referência, seguindo o espírito do fluxo **img2threejs** (referência → especificação → modelo procedural). O pipeline completo de validação por screenshots não foi executado neste demo. A direção de movimento segue os princípios de design e animação de Emil Kowalski.

---

Projeto demonstrativo, sem afiliação com as marcas, pessoas ou instituições citadas.
