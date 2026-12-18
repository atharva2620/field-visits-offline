import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'src', 'oxyn');
fs.mkdirSync(outDir, { recursive: true });

const slugs = ['arc-rings', 'wave-bars', 'bar-ring'];

function get(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => resolve(data));
      })
      .on('error', reject);
  });
}

for (const slug of slugs) {
  const raw = await get(`https://oxyn.space/r/${slug}.json`);
  const json = JSON.parse(raw);
  const file = json.files[0];
  let content = file.content.replace(/^"use client";\r?\n\r?\n/, '');
  const out = path.join(outDir, `${slug}.tsx`);
  fs.writeFileSync(out, content);
  console.log(`wrote ${out} (${content.length} chars)`);
}
