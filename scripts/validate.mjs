// Checks names, plugin manifests, frontmatter and hook files.
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import {
  COPILOT_DIR, DOMAIN_PLUGIN, DOMAIN_PREFIX, ROOT,
  abs, listDirs, listFiles, parseFrontmatter, readJson, readText,
} from './lib.mjs';

const SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json';
const MANIFEST_FIELDS = new Set([
  '$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions',
]);
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const errors = [];
const seen = new Map();

const fail = (file, message) => errors.push(`${file}: ${message}`);
const isText = (value) => typeof value === 'string' && value.trim() !== '';

function attempt(file, read) {
  if (!existsSync(abs(file))) return void fail(file, 'file is missing');
  try {
    return read(file);
  } catch (error) {
    fail(file, error.message);
  }
}
const frontmatter = (file) => attempt(file, () => parseFrontmatter(readText(file)));

function checkSlug(file, name) {
  if (!SLUG.test(name) || name.length > 64) fail(file, `"${name}" must be lowercase-with-hyphens, up to 64 characters`);
}

// On a name clash, Copilot silently uses the first agent or skill it finds.
function checkUnique(type, name, file) {
  const key = `${type}:${name}`;
  if (seen.has(key)) fail(file, `${type} "${name}" already exists in ${seen.get(key)}`);
  else seen.set(key, file);
}

function checkSkill(dir, name) {
  const file = `${dir}/${name}/SKILL.md`;
  const inDomainPlugin = dir === `plugins/${DOMAIN_PLUGIN}/skills`;
  if (name.startsWith(DOMAIN_PREFIX) !== inDomainPlugin) {
    fail(file, `${DOMAIN_PREFIX}* skills belong in ${DOMAIN_PLUGIN}, and ${DOMAIN_PLUGIN} may contain only those`);
  }
  if (inDomainPlugin && existsSync(abs(file)) && /<[A-Za-z][^<>\n]*>/.test(readText(file))) {
    fail(file, 'replace all <...> template placeholders');
  }
  checkSlug(file, name);
  checkUnique('skill', name, file);
  const meta = frontmatter(file);
  if (!meta) return;
  if (meta.name !== name) fail(file, `name must be "${name}", the same as the folder`);
  if (!isText(meta.description) || meta.description.length < 10 || meta.description.length > 1024) {
    fail(file, 'description must have 10-1024 characters');
  }
}

function checkAgent(dir, filename, pluginSkills) {
  const file = `${dir}/${filename}`;
  if (!filename.endsWith('.agent.md')) return fail(file, 'agent files must end with .agent.md');
  const name = filename.replace('.agent.md', '');
  checkSlug(file, name);
  checkUnique('agent', name, file);
  const meta = frontmatter(file);
  if (!meta) return;
  if (!isText(meta.name)) fail(file, 'name is required');
  if (!isText(meta.description)) fail(file, 'description is required');
  if (!Array.isArray(meta.tools)) fail(file, "tools must be a list, e.g. ['read', 'search']. Without it the agent gets all tools");
  if (meta.skills !== undefined && !Array.isArray(meta.skills)) fail(file, "skills must be a list, e.g. ['my-skill']");
  else for (const skill of meta.skills ?? []) {
    if (!pluginSkills.includes(skill)) fail(file, `skill "${skill}" does not exist in this plugin`);
  }
}

function checkHooks(file) {
  const config = attempt(file, readJson);
  if (!config) return;
  if (config.version !== 1) fail(file, 'version must be 1');
  if (!config.hooks || typeof config.hooks !== 'object' || Array.isArray(config.hooks)) {
    return fail(file, 'hooks must be an object');
  }
  for (const [event, entries] of Object.entries(config.hooks)) {
    if (!Array.isArray(entries) || entries.length === 0) fail(file, `${event} must be a non-empty list`);
  }
}

function checkPlugin(dir) {
  const base = `plugins/${dir}`;
  const file = `${base}/plugin.json`;
  checkSlug(file, dir);
  const manifest = attempt(file, readJson);
  if (manifest) {
    if (manifest.$schema !== SCHEMA) fail(file, `$schema must be ${SCHEMA}`);
    if (manifest.name !== dir) fail(file, `name must be "${dir}", the same as the folder`);
    if (!isText(manifest.description) || manifest.description.length > 1024) {
      fail(file, 'description must have 1-1024 characters');
    }
    if (!/^\d+\.\d+\.\d+$/.test(manifest.version ?? '')) fail(file, 'version must look like 1.2.3');
    for (const key of Object.keys(manifest)) {
      if (!MANIFEST_FIELDS.has(key)) fail(file, `unsupported field "${key}" (component paths are fixed)`);
    }
  }
  if (!existsSync(abs(base, 'README.md'))) fail(`${base}/README.md`, 'file is missing');

  for (const wrong of ['agents', 'hooks', 'hooks.json']) {
    if (existsSync(abs(base, wrong))) fail(`${base}/${wrong}`, `move it to ${COPILOT_DIR}/`);
  }
  for (const entry of readdirSync(abs(base), { withFileTypes: true, recursive: true })) {
    if (entry.isSymbolicLink()) {
      fail(path.relative(ROOT, path.join(entry.parentPath, entry.name)), 'symlinks are not allowed in plugins');
    }
  }

  const skills = listDirs(`${base}/skills`);
  const agents = listFiles(`${base}/${COPILOT_DIR}/agents`);
  const hooks = `${base}/${COPILOT_DIR}/hooks/hooks.json`;
  for (const skill of skills) checkSkill(`${base}/skills`, skill);
  for (const agent of agents) checkAgent(`${base}/${COPILOT_DIR}/agents`, agent, skills);
  if (existsSync(abs(hooks))) checkHooks(hooks);
  else if (!skills.length && !agents.length) fail(base, 'plugin has no skills, agents or hooks');
}

for (const dir of listDirs('plugins')) checkPlugin(dir);
for (const name of listFiles('instructions')) {
  const file = `instructions/${name}`;
  if (!name.endsWith('.instructions.md')) {
    fail(file, 'instruction files must end with .instructions.md');
    continue;
  }
  checkSlug(file, name.replace('.instructions.md', ''));
  const meta = frontmatter(file);
  if (!meta) continue;
  if (!isText(meta.description)) fail(file, 'description is required');
  if (!isText(meta.applyTo)) fail(file, 'applyTo is required');
}

if (errors.length) {
  console.error(`Found ${errors.length} problem(s):\n${errors.map((error) => `- ${error}`).join('\n')}`);
  process.exit(1);
}
console.log('All resources are valid.');
