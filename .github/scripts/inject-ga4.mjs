import fs from 'node:fs';
import path from 'node:path';

const MEASUREMENT_ID = process.env.GA4_MEASUREMENT_ID || 'G-LQ3ZVFC5WP';
const SITE_DIR = process.argv[2] || '_site';

const SNIPPET = `  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${MEASUREMENT_ID}');
  </script>
`;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.toLowerCase() === 'index.html') {
      const html = fs.readFileSync(full, 'utf8');
      if (html.includes(MEASUREMENT_ID) || html.includes('googletagmanager.com/gtag/js')) {
        console.log(`skip (already tagged): ${full}`);
        continue;
      }
      const next = html.replace(/<\/head>/i, `${SNIPPET}</head>`);
      if (next === html) {
        console.log(`skip (no </head>): ${full}`);
        continue;
      }
      fs.writeFileSync(full, next, 'utf8');
      console.log(`injected GA4 (${MEASUREMENT_ID}): ${full}`);
    }
  }
}

walk(SITE_DIR);
