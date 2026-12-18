import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
try {
  const { default: Portfolio } = await vite.ssrLoadModule('/src/Portfolio.tsx');
  const { siteConfig: site } = await vite.ssrLoadModule('/src/data/site.ts');
  const body = renderToString(createElement(Portfolio));
  assert.equal(body.match(/<h1[ >]/g)?.length, 1);
  for (const id of ['home','about','projects','internships','publication','skills','credentials','contact']) {
    assert(body.includes('id="' + id + '"'), id);
  }
  const file = 'dist/index.html';
  const html = readFileSync(file, 'utf8');
  const schema = {
    '@context': 'https://schema.org', '@type': 'Person', name: site.name,
    url: html.match(/rel="canonical" href="([^"]+)"/)[1],
    description: site.role, sameAs: [site.githubUrl, site.linkedinUrl]
  };
  const marker = '<div id="root"></div>';
  assert(html.includes(marker));
  writeFileSync(file, html
    .replace('</head>', () => '<script type="application/ld+json">' + JSON.stringify(schema) + '</script></head>')
    .replace(marker, () => '<div id="root">' + body + '</div>'));
} finally {
  await vite.close();
}
