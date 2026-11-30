# Kodi Google Drive — site institucional e tutorial

Site estático publicado no GitHub Pages por dantweetplay.

- `/` página inicial · `/privacy/` Política de Privacidade · `/terms/` Termos de Uso · `/tutorial/` tutorial
- **Configuração central:** `site.config.json` (e-mail de contato, datas, URLs). Deixe `contactEmail` vazio para ocultar o e-mail.
- **Conteúdo:** `src/` (páginas, `partials/`, `css/`, `js/`, `img/`). PDF/DOCX do tutorial em `assets/`.
- **Domínio:** `kodi.dantweet.com.br` (arquivo `src/CNAME` + Settings → Pages → Custom domain). Se mudar o domínio, atualize `siteUrl`, `src/CNAME` e a tag `<base>` em `src/404.html`.
- **Build local:** `node scripts/build.mjs` gera `dist/` (sem dependências).
- **Publicação:** workflow `.github/workflows/pages.yml` (Settings → Pages → Source: *GitHub Actions*).
