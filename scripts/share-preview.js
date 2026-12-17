import { createHash } from 'node:crypto';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// Give each new card a stable, content-specific URL. Retain the original for old shares.
const file = 'share-aswin-binu.png';
const card = readFileSync('dist/' + file);
assert.equal(card.readUInt32BE(16), 1200);
assert.equal(card.readUInt32BE(20), 630);
const hash = createHash('sha256').update(card).digest('hex').slice(0, 12);
const versioned = 'portfolio-' + hash + '.png';
const base = 'https://aswin-binu.vercel.app/';
const html = readFileSync('dist/index.html', 'utf8').replaceAll(base + file, base + versioned);
for (const tag of ['og:image', 'og:image:secure_url', 'twitter:image']) {
  assert.equal(html.split('"' + tag + '"').length, 2);
  assert(html.includes('"' + tag + '" content="' + base + versioned + '"'));
}
assert(html.indexOf(base + versioned) < html.indexOf('portrait-colour'));
copyFileSync('dist/' + file, 'dist/' + versioned);
writeFileSync('dist/index.html', html);

// Separate social identity for a fresh share, with the same app and canonical home.
const home = 'property="og:url" content="' + base + '"';
assert(html.includes(home));
writeFileSync('dist/portfolio.html', html.replace(home, 'property="og:url" content="' + base + 'portfolio"'));
