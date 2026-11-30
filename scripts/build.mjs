// Generates docs/CATALOG.md, the `plugins` list in marketplace.json and the researcher's domain index.
// With --check it only compares them.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  COPILOT_DIR, DOMAIN_PLUGIN, DOMAIN_PREFIX, MARKETPLACE,
  abs, listDirs, listFiles, parseFrontmatter, readJson, readText,
} from './lib.mjs';

const RESEARCHER = `plugins/sf-research/${COPILOT_DIR}/agents/researcher.agent.md`;
const DOMAIN_INDEX = /(<!-- domains:start[^\n]*-->\n)[\s\S]*?(<!-- domains:end -->)/;

const cell = (text) => String(text).replaceAll('|', '\\|');
const link = (label, file) => `[${label}](../${file})`;
const row = (...cells) => `| ${cells.join(' | ')} |`;

const plugins = listDirs('plugins').map((dir) => ({ dir, ...readJson(`plugins/${dir}/plugin.json`) }));

const lines = [
  '<!-- Plik generowany przez `npm run build`. Nie edytuj ręcznie. -->',
  '',
  '# Katalog zasobów',
  '',
  '## Pluginy',
];
for (const plugin of plugins) {
  const base = `plugins/${plugin.dir}`;
  const rows = [];
  for (const skill of listDirs(`${base}/skills`)) {
    const file = `${base}/skills/${skill}/SKILL.md`;
    rows.push(row('Skill', link(skill, file), cell(parseFrontmatter(readText(file)).description)));
  }
  for (const agent of listFiles(`${base}/${COPILOT_DIR}/agents`).filter((f) => f.endsWith('.agent.md'))) {
    const file = `${base}/${COPILOT_DIR}/agents/${agent}`;
    rows.push(row('Agent', link(agent.replace('.agent.md', ''), file), cell(parseFrontmatter(readText(file)).description)));
  }
  const hooks = `${base}/${COPILOT_DIR}/hooks/hooks.json`;
  if (existsSync(abs(hooks))) {
    rows.push(row('Hook', link('hooks.json', hooks), cell(`Zdarzenia: ${Object.keys(readJson(hooks).hooks).join(', ')}`)));
  }
  lines.push('', `### ${link(plugin.name, `${base}/README.md`)} (${plugin.version})`, '', plugin.description, '');
  lines.push(row('Typ', 'Zasób', 'Opis'), row('---', '---', '---'), ...rows);
}
lines.push('', '## Instrukcje', '', row('Plik', 'Zakres', 'Opis'), row('---', '---', '---'));
for (const name of listFiles('instructions').filter((f) => f.endsWith('.instructions.md'))) {
  const file = `instructions/${name}`;
  const meta = parseFrontmatter(readText(file));
  lines.push(row(link(name, file), `\`${cell(meta.applyTo)}\``, cell(meta.description)));
}

const marketplace = {
  ...readJson(MARKETPLACE),
  plugins: plugins.map(({ dir, name, description, version }) => ({
    name,
    description,
    version,
    source: `./plugins/${dir}`,
  })),
};

function researcherWithIndex() {
  const text = readText(RESEARCHER);
  if (!DOMAIN_INDEX.test(text)) throw new Error(`${RESEARCHER}: domains:start and domains:end markers are missing`);
  const domains = listDirs(`plugins/${DOMAIN_PLUGIN}/skills`)
    .filter((name) => name.startsWith(DOMAIN_PREFIX))
    .map((name) => {
      const file = `plugins/${DOMAIN_PLUGIN}/skills/${name}/SKILL.md`;
      return `- \`${name}\`: ${parseFrontmatter(readText(file)).description}`;
    });
  const index = domains.length ? domains.join('\n') : 'No domain skills have been added yet.';
  return text.replace(DOMAIN_INDEX, (_, start, end) => `${start}${index}\n${end}`);
}

const outputs = {
  [RESEARCHER]: researcherWithIndex(),
  [MARKETPLACE]: `${JSON.stringify(marketplace, null, 2)}\n`,
  'docs/CATALOG.md': `${lines.join('\n')}\n`,
};

const check = process.argv.includes('--check');
for (const [file, content] of Object.entries(outputs)) {
  if (existsSync(abs(file)) && readText(file) === content) continue;
  if (check) {
    console.error(`${file} is out of date. Run: npm run build`);
    process.exitCode = 1;
  } else {
    mkdirSync(path.dirname(abs(file)), { recursive: true });
    writeFileSync(abs(file), content);
    console.log(`Updated ${file}`);
  }
}
if (!process.exitCode) console.log(check ? 'Generated files are up to date.' : 'Build finished.');
