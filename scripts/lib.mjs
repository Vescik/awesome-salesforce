import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MARKETPLACE = '.github/plugin/marketplace.json';
export const COPILOT_DIR = 'com.github.copilot';
export const DOMAIN_PLUGIN = 'sf-domain';
export const DOMAIN_PREFIX = 'domain-';

export const abs = (...parts) => path.join(ROOT, ...parts);
export const readText = (file) => readFileSync(abs(file), 'utf8').replaceAll('\r\n', '\n');
export const readJson = (file) => JSON.parse(readText(file));

function list(dir, keep) {
  if (!existsSync(abs(dir))) return [];
  return readdirSync(abs(dir), { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.') && keep(entry))
    .map((entry) => entry.name)
    .sort();
}
export const listDirs = (dir) => list(dir, (entry) => entry.isDirectory());
export const listFiles = (dir) => list(dir, (entry) => entry.isFile());

// Supports a deliberately small YAML subset: one `key: value` per line.
// Text is in single quotes, or plain when it contains only safe characters. Lists are inline: ['a', 'b'].
export function parseFrontmatter(text) {
  const block = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!block) throw new Error('missing frontmatter (--- block at the top of the file)');
  const data = {};
  for (const line of block[1].split('\n')) {
    if (!line.trim()) continue;
    const pair = line.match(/^([a-z][\w-]*): +(.+?) *$/i);
    if (!pair) throw new Error(`unsupported frontmatter line: ${line}`);
    const [, key, raw] = pair;
    if (key in data) throw new Error(`duplicate frontmatter field: ${key}`);
    if (/^'(?:[^']|'')*'$/.test(raw)) data[key] = raw.slice(1, -1).replaceAll("''", "'");
    else if (/^\[(?:'[^']*'(?:, *'[^']*')*)?\]$/.test(raw)) data[key] = [...raw.matchAll(/'([^']*)'/g)].map((m) => m[1]);
    else if (/^(true|false)$/.test(raw)) data[key] = raw === 'true';
    else if (/^[a-z0-9][\w.-]*$/i.test(raw)) data[key] = raw;
    else throw new Error(`put the value of "${key}" in single quotes`);
  }
  return data;
}
