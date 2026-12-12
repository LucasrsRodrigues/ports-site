# Ports — site

Landing page da família **Ports**: apps nativos para macOS, gratuitos e de código aberto.

**No ar:** https://lucasrsrodrigues.github.io/ports-site/

![Ports](assets/og.png)

## Como funciona

- HTML, CSS e JavaScript puros. Sem framework, sem dependências, sem analytics, sem cookies.
- Os dados dos apps ficam em [`apps.json`](apps.json). O script [`scripts/build.mjs`](scripts/build.mjs) gera o dock, os números, os filtros, os cards, a lista do rodapé e o JSON-LD direto no `index.html`, então a página funciona até sem JavaScript.
- Fontes self-hosted (OFL): Bricolage Grotesque, Geist e Geist Mono.
- Publicado pelo GitHub Pages a partir da branch `main`.

## Atualizar depois de uma release

1. Edite o app em `apps.json` (status `released`, `beta`, `dev`; `version`; `meta`).
2. Rode `node scripts/build.mjs`.
3. Faça commit e push na `main`.

Para um Port novo, coloque o ícone em `assets/icons/<id>.160.png` (160 px, com transparência) e adicione a entrada no `apps.json`.

## Rodar localmente

```bash
python3 -m http.server 4173
```

## Design

O design foi feito no Figma antes do código (cover, estratégia, telas desktop e mobile, specs de interação e design system). Os ícones originais em 1024 px ficam em `design/icons`.

## Licença

GPL-3.0, como os apps.
