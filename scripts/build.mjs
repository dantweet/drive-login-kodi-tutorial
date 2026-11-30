// Gerador estático sem dependências: node scripts/build.mjs
// Lê site.config.json + src/ e escreve o site pronto em dist/.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const dist = join(root, "dist");
const cfg = JSON.parse(readFileSync(join(root, "site.config.json"), "utf8"));
cfg.siteUrl = cfg.siteUrl.replace(/\/+$/, "");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), cfg);

// Bloco de contato: nunca exibe e-mail fictício.
const email = (cfg.contactEmail || "").trim();
cfg.contactHtml = email
  ? `<a href="mailto:${esc(email)}">${esc(email)}</a>`
  : `<em>O canal de contato por e-mail ainda não foi configurado. Enquanto isso, utilize as <a href="${esc(cfg.repoUrl)}/issues">Issues do repositório no GitHub</a>.</em>`;
cfg.contactShort = email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : `<a href="${esc(cfg.repoUrl)}/issues">Issues no GitHub</a>`;

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const partial = (n) => readFileSync(join(src, "partials", n + ".html"), "utf8");
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

const pages = [];
for (const file of walk(src)) {
  const rel = relative(src, file).split(sep).join("/");
  if (rel.startsWith("partials/")) continue;
  const out = join(dist, rel);
  mkdirSync(dirname(out), { recursive: true });
  // Tutorial e arquivos não-HTML são copiados como estão.
  if (!rel.endsWith(".html") || rel.startsWith("tutorial/")) { cpSync(file, out); continue; }

  const depth = rel.split("/").length - 1;
  const rootPath = depth === 0 ? "./" : "../".repeat(depth);
  const url = rel === "index.html" ? cfg.siteUrl + "/" : rel === "404.html" ? cfg.siteUrl + "/" : cfg.siteUrl + "/" + rel.replace(/index\.html$/, "");
  let html = readFileSync(file, "utf8");
  html = html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, n) => partial(n));
  html = html.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, k) => {
    if (k === "root") return rootPath;
    if (k === "url") return url;
    const v = get(k);
    if (v === undefined) throw new Error(`Chave desconhecida {{${k}}} em ${rel}`);
    return k === "contactHtml" || k === "contactShort" ? v : esc(v);
  });
  writeFileSync(out, html);
  if (rel !== "404.html") pages.push(url);
}

// Tutorial entra no sitemap; assets do repositório (PDF/DOCX/PNG) são publicados em /assets.
pages.push(cfg.siteUrl + "/tutorial/");
if (existsSync(join(root, "assets"))) cpSync(join(root, "assets"), join(dist, "assets"), { recursive: true });
writeFileSync(join(dist, ".nojekyll"), "");
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${cfg.siteUrl}/sitemap.xml\n`);
writeFileSync(join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.map((u) => `  <url><loc>${u}</loc></url>`).join("\n") + `\n</urlset>\n`);
console.log("OK:", pages.length, "páginas em dist/");
