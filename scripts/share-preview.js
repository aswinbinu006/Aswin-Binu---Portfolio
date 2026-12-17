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
// Keep the social card independent of portrait assets on every entry route.
assert(!html.includes('portrait-colour'));
const canonical = base + 'aswin-binu';
assert(html.includes('rel="canonical" href="' + canonical + '"'));
assert(html.includes('property="og:url" content="' + canonical + '"'));
assert(html.includes('rel="image_src" href="' + base + versioned + '"'));
assert.equal(hash, '6fec97e49273', 'Review the new sharing card before changing the approved image hash');
copyFileSync('dist/' + file, 'dist/' + versioned);
writeFileSync('dist/index.html', html);
