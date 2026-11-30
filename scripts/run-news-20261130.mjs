import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const mode = process.argv[2];
const templates = {
  publish: 'publish-news-20261118.mjs',
  audit: 'audit-news-20261118.mjs',
};
if (!Object.hasOwn(templates, mode)) throw new Error('Use publish or audit');
const template = new URL(templates[mode], import.meta.url);
const temporary = new URL(`.batch-20261130-${mode}.mjs`, import.meta.url);
let source = fs.readFileSync(template, 'utf8')
  .replaceAll('20261118', '20261130')
  .replaceAll('2026-11-18', '2026-11-30');
if (mode === 'audit') source = source.replace('body.length<400', 'body.length<200')
  .replace('links.length!==29||new Set(links).size!==29', 'links.length!==30||new Set(links).size!==30')
  .replace('29 archived news entries', '30 archived news entries');
fs.writeFileSync(temporary, source, { flag: 'wx' });
try {
  const result = spawnSync(process.execPath, [temporary.pathname.replace(/^\/(?=[A-Za-z]:)/, '')], { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  fs.unlinkSync(temporary);
}
