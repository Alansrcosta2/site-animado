# Bibliotecas vendorizadas

Nenhuma dependência é instalada via npm. Os arquivos abaixo são servidos localmente pelo navegador. Não edite os arquivos minificados: para atualizar, baixe a mesma versão de todos os arquivos relacionados e teste o site.

## GSAP

| Arquivo | Versão | Origem | Licença |
| --- | --- | --- | --- |
| `gsap.min.js` | 3.12.5 | <https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js> | GSAP Standard License |
| `ScrollTrigger.min.js` | 3.12.5 | <https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js> | GSAP Standard License |

GSAP **não é MIT**. O uso é regido pela [GSAP Standard License](https://gsap.com/standard-license/). O resumo da licença está em `gsap-LICENSE.txt`; o aviso original também aparece no topo de `gsap.min.js`.

## Three.js

| Arquivo | Versão | Origem | Licença |
| --- | --- | --- | --- |
| `three.module.js` | r160 (minificado) | <https://unpkg.com/three@0.160.0/build/three.module.min.js> | MIT |
| `addons/controls/OrbitControls.js` | r160 | <https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js> | MIT |
| `addons/environments/RoomEnvironment.js` | r160 | <https://unpkg.com/three@0.160.0/examples/jsm/environments/RoomEnvironment.js> | MIT |
| `addons/geometries/RoundedBoxGeometry.js` | r160 | <https://unpkg.com/three@0.160.0/examples/jsm/geometries/RoundedBoxGeometry.js> | MIT |

O texto da licença MIT está em `three-LICENSE.txt`.

## Import map

`index.html` resolve os módulos assim:

```html
<script type="importmap">
  {
    "imports": {
      "three": "./vendor/three.module.js",
      "three/addons/": "./vendor/addons/"
    }
  }
</script>
```

Os addons importam `three` pelo nome, então o import map precisa estar presente antes de `main.js` e `scene.js`.

## Atualização

1. Baixe a mesma versão do build minificado (`three.module.min.js` no pacote oficial) e dos addons usados.
2. Substitua os arquivos em `vendor/` mantendo os caminhos. O build minificado fica salvo como `three.module.js` para manter o caminho estável.
3. Atualize as versões nesta página e no `README.md`, se necessário.
4. Rode a checagem de sintaxe e teste o site no navegador.
