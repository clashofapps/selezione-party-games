import fs from 'node:fs';
import path from 'node:path';

const MEASUREMENT_ID = process.env.GA4_MEASUREMENT_ID || 'G-LQ3ZVFC5WP';
const SITE_URL = (process.env.SITE_URL || 'https://games.pizzarcade.it').replace(/\/+$/, '');
const SITE_DIR = path.resolve(process.argv[2] || '_site');

const GA4_SNIPPET = `  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${MEASUREMENT_ID}');
  </script>
`;

const RETURN_BAR_SNIPPET = `<!-- PizzArcade navigation bar -->
<style>
  #pa-return-bar {
    position: relative;
    z-index: 900;
    box-sizing: border-box;
    width: 100%;
    min-height: 48px;
    padding: 8px clamp(14px, 3vw, 26px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    background: #090711;
    border-bottom: 1.5px solid rgba(229, 184, 92, 0.38);
    font-family: 'Segoe UI', system-ui, -apple-system, Arial, sans-serif;
    font-size: 13.5px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    line-height: 1;
  }
  #pa-return-bar a {
    color: #f5f1ea;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
    transition: color 120ms ease;
  }
  #pa-return-bar a:hover {
    color: #ffd670;
  }
  #pa-return-bar .pa-rb-brand {
    color: #e5b85c;
    font-size: 14.5px;
  }
  #pa-return-bar .pa-rb-logo {
    width: 28px;
    height: 28px;
    object-fit: contain;
    image-rendering: pixelated;
    display: block;
    flex-shrink: 0;
  }
  #pa-return-bar .pa-rb-links {
    display: inline-flex;
    align-items: center;
    gap: 14px;
  }
  #pa-return-bar .pa-rb-sep {
    color: rgba(229, 184, 92, 0.45);
  }
  :fullscreen #pa-return-bar,
  :-webkit-full-screen #pa-return-bar {
    display: none;
  }
  @media (display-mode: fullscreen) {
    #pa-return-bar {
      display: none;
    }
  }
</style>
<nav id="pa-return-bar" aria-label="Navigazione PizzArcade">
  <a class="pa-rb-brand" href="https://www.pizzarcade.it/">
    <img class="pa-rb-logo" src="/pizzarcade-logo.png" alt="" width="28" height="28" />
    <span>← PizzArcade</span>
  </a>
  <span class="pa-rb-links">
    <a href="https://games.pizzarcade.it/">Games</a>
    <span class="pa-rb-sep" aria-hidden="true">·</span>
    <a href="https://awards.pizzarcade.it/">Awards</a>
  </span>
</nav>
`;

const pageUrls = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.toLowerCase() === 'index.html') {
      let html = fs.readFileSync(full, 'utf8');
      const isRootHub = path.resolve(dir) === SITE_DIR;
      let changed = false;

      const relDir = path.relative(SITE_DIR, path.resolve(dir)).split(path.sep).filter(Boolean).join('/');
      pageUrls.push(relDir ? `${SITE_URL}/${relDir}/` : `${SITE_URL}/`);

      if (!html.includes(MEASUREMENT_ID) && !html.includes('googletagmanager.com/gtag/js')) {
        const next = html.replace(/<\/head>/i, `${GA4_SNIPPET}</head>`);
        if (next !== html) {
          html = next;
          changed = true;
          console.log(`injected GA4 (${MEASUREMENT_ID}): ${full}`);
        }
      } else {
        console.log(`skip GA4 (already tagged): ${full}`);
      }

      if (!isRootHub && !html.includes('id="pa-return-bar"')) {
        const next = html.replace(/<body\b[^>]*>/i, (match) => `${match}\n${RETURN_BAR_SNIPPET}`);
        if (next !== html) {
          html = next;
          changed = true;
          console.log(`injected PizzArcade bar: ${full}`);
        }
      }

      if (changed) {
        fs.writeFileSync(full, html, 'utf8');
      }
    }
  }
}

walk(SITE_DIR);

// Auto-generate sitemap.xml and robots.txt for SEO
const today = new Date().toISOString().slice(0, 10);
const uniqueUrls = [...new Set(pageUrls)].sort();
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueUrls.map((u) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(SITE_DIR, 'sitemap.xml'), sitemap, 'utf8');
console.log(`generated sitemap.xml (${uniqueUrls.length} URLs)`);

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
fs.writeFileSync(path.join(SITE_DIR, 'robots.txt'), robots, 'utf8');
console.log('generated robots.txt');
