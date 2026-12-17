#!/usr/bin/env node
// Writes the latest.json that installed apps read to find updates.
//
// Usage: updater-manifest.mjs --version 1.0.3 --arch arm64|x64|universal
//          --archive <file.app.tar.gz> --url <download url> --out latest.json
//          [--previous <latest.json of the same release>]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const PLATFORMS = {
  arm64: ['darwin-aarch64'],
  x64: ['darwin-x86_64'],
  universal: ['darwin-aarch64', 'darwin-x86_64'],
};

// Both files are base64 of a minisign text file whose second line holds
// the algorithm (2 bytes), then the key id (8 bytes).
function keyId(encoded) {
  const line = Buffer.from(encoded, 'base64').toString('utf8').split('\n')[1] ?? '';
  return Buffer.from(line, 'base64').subarray(2, 10).toString('hex');
}

const { values: o } = parseArgs({
  options: Object.fromEntries(
    ['version', 'arch', 'archive', 'url', 'out', 'previous'].map((k) => [k, { type: 'string' }])
  ),
});

const signature = readFileSync(`${o.archive}.sig`, 'utf8').trim();
const { plugins } = JSON.parse(
  readFileSync(new URL('../src-tauri/tauri.conf.json', import.meta.url), 'utf8')
);
if (!keyId(signature) || keyId(signature) !== keyId(plugins.updater.pubkey)) {
  console.error('Error: the updater key does not match plugins.updater.pubkey in tauri.conf.json.');
  console.error('Installed apps would reject this update.');
  process.exit(1);
}

// Building arm64 and x64 separately for one version must not drop the other one.
let platforms = {};
if (o.previous && existsSync(o.previous)) {
  const previous = JSON.parse(readFileSync(o.previous, 'utf8'));
  if (previous.version === o.version) platforms = previous.platforms;
}
for (const platform of PLATFORMS[o.arch]) platforms[platform] = { signature, url: o.url };

const manifest = { version: o.version, pub_date: new Date().toISOString(), platforms };
writeFileSync(o.out, `${JSON.stringify(manifest, null, 2)}\n`);
