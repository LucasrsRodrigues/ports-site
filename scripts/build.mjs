// Gera as partes repetidas do index.html a partir do apps.json.
// Uso: node scripts/build.mjs   (sem dependências)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "apps.json"), "utf8"));
const indexPath = join(root, "index.html");
let html = readFileSync(indexPath, "utf8");

const gh = (repo) => `https://github.com/${data.owner}/${repo}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const categoryLabel = Object.fromEntries(data.categories.map((c) => [c.id, c.label]));
const statusLabel = { released: "Lançado", beta: "Beta", dev: "Em desenvolvimento", soon: "Em breve" };

const icon = (app, size, extra = "") =>
  `<img src="assets/icons/${app.id}.160.png" width="${size}" height="${size}" alt="${extra === "decorative" ? "" : esc(app.name)}"${extra === "lazy" ? ' loading="lazy"' : ""} decoding="async">`;

function actions(app) {
  const repo = gh(app.repo);
  if (app.status === "released") {
    return `<a class="action action--primary" href="${repo}/releases/latest">Baixar .dmg <span aria-hidden="true">↓</span></a>
          <a class="action" href="${repo}">GitHub <span aria-hidden="true">↗</span></a>`;
  }
  if (app.status === "beta") {
    return `<a class="action action--primary" href="${repo}/releases/tag/${app.version}">Baixar beta <span aria-hidden="true">↓</span></a>
          <a class="action" href="${repo}">GitHub <span aria-hidden="true">↗</span></a>`;
  }
  if (app.status === "soon") {
    return `<span class="action action--muted">Ainda não lançado</span>`;
  }
  return `<a class="action action--primary" href="${repo}">Acompanhar no GitHub <span aria-hidden="true">↗</span></a>`;
}

const parts = {
  dock: data.apps
    .map(
      (a) => `<li><a class="dock__item" href="#app-${a.id}" style="--app:${a.color}" data-name="${esc(a.name)}">${icon(a, 76)}</a></li>`
    )
    .join("\n        "),

  stats: [
    [data.apps.length, "apps na família"],
    [data.apps.filter((a) => a.status === "released").length, "com release estável"],
    ["100%", "Swift e SwiftUI"],
    ["GPL-3.0", "código aberto"],
  ]
    .map(
      ([n, l]) =>
        `<div class="stat"><dt>${esc(l)}</dt><dd${typeof n === "number" ? ` data-count="${n}"` : ""}>${n}</dd></div>`
    )
    .join("\n        "),

  filters: [{ id: "todos", label: "Todos" }, ...data.categories]
    .map(
      (c, i) =>
        `<button class="chip" type="button" role="radio" aria-checked="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-filter="${c.id}">${esc(c.label)}</button>`
    )
    .join("\n          "),

  cards: data.apps
    .map((a) => {
      const meta = [a.status === "beta" ? `${a.version} beta` : a.version, ...a.meta].filter(Boolean);
      return `<article class="card" id="app-${a.id}" data-category="${a.category}" style="--app:${a.color}">
        <div class="card__top">
          <div class="card__icon">${icon(a, 72, "lazy")}</div>
          <span class="pill pill--${a.status}">${statusLabel[a.status]}</span>
        </div>
        <p class="eyebrow eyebrow--muted">${esc(categoryLabel[a.category])}</p>
        <h3 class="card__name">${esc(a.name)}</h3>
        <p class="card__desc">${esc(a.description)}</p>
        <p class="card__meta">${meta.map(esc).join('<span aria-hidden="true">·</span>')}</p>
        <div class="card__actions">
          ${actions(a)}
        </div>
      </article>`;
    })
    .join("\n      "),

  "footer-apps": (() => {
    const half = Math.ceil(data.apps.length / 2);
    const col = (list) => `<ul>${list.map((a) => `<li><a href="#app-${a.id}">${esc(a.name)}</a></li>`).join("")}</ul>`;
    return col(data.apps.slice(0, half)) + "\n          " + col(data.apps.slice(half));
  })(),

  jsonld: `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": data.apps.map((a) => ({
      "@type": "SoftwareApplication",
      name: a.name,
      description: a.description,
      operatingSystem: "macOS",
      applicationCategory: "UtilitiesApplication",
      ...(a.status === "soon" ? {} : { url: gh(a.repo) }),
      offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
      ...(a.version ? { softwareVersion: a.version.replace(/^v/, "") } : {}),
    })),
  })}</script>`,
};

for (const [name, content] of Object.entries(parts)) {
  const re = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
  if (!re.test(html)) throw new Error(`marcador build:${name} não encontrado no index.html`);
  html = html.replace(re, `$1\n        ${content}\n        $2`);
}
writeFileSync(indexPath, html);
console.log(`index.html atualizado com ${data.apps.length} apps.`);
