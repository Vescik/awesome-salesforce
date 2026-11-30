import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const plugin = fileURLToPath(new URL('../plugins/sf-guardrails', import.meta.url));
const hooks = JSON.parse(readFileSync(`${plugin}/com.github.copilot/hooks/hooks.json`, 'utf8'));
const hookCommand = hooks.hooks.preToolUse[0].bash;

function runHook(input, env = { COPILOT_PLUGIN_ROOT: plugin }) {
  const { COPILOT_PLUGIN_ROOT, PLUGIN_ROOT, SF_PROTECTED_ORGS, ...clean } = process.env;
  const result = spawnSync('bash', ['-c', hookCommand], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    env: { ...clean, ...env },
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  return { decision: result.stdout ? JSON.parse(result.stdout).permissionDecision : undefined, stderr: result.stderr };
}
const decide = (command, env) => runHook({ toolName: 'bash', toolArgs: { command } }, env).decision;

for (const command of [
  'sf project deploy start --target-org prod',
  'sf project deploy start -o acme-prod -d force-app',
  'sf project deploy start --target-org="Production"',
  'sf project deploy start \\\n  --target-org prod',
  'sf project:deploy:start --target-org=prod',
  'cd app && SF_LOG_LEVEL=debug npx sf data delete record -o prod -s Account -i 1',
  'sf apex run -f script.apex -o prod_eu',
  'sf org delete scratch -o live',
  'sf project deploy start -d force-app',
]) {
  test(`denies: ${command}`, () => assert.equal(decide(command), 'deny'));
}

for (const command of [
  'sf project deploy start --target-org dev',
  'sf project deploy start -o product-dev',
  'sf project deploy validate -o prod',
  'sf apex run test -o prod',
  'sf data query -q "SELECT Id FROM Account" -o prod',
  'grep -r "sf project deploy start -o prod" docs',
  'git status',
]) {
  test(`allows: ${command}`, () => assert.equal(decide(command), undefined));
}

test('reads the VS Code format, string arguments and PLUGIN_ROOT', () => {
  const command = 'sf project deploy start -o prod';
  assert.equal(runHook({ tool_name: 'Bash', tool_input: { command } }, { PLUGIN_ROOT: plugin }).decision, 'deny');
  assert.equal(runHook({ toolName: 'bash', toolArgs: JSON.stringify({ command }) }).decision, 'deny');
});

test('SF_PROTECTED_ORGS replaces the default pattern', () => {
  const env = { COPILOT_PLUGIN_ROOT: plugin, SF_PROTECTED_ORGS: '^main$' };
  assert.equal(decide('sf project deploy start -o main', env), 'deny');
  assert.equal(decide('sf project deploy start -o prod', env), undefined);
});

test('warns and does not block when the script is missing or the input is invalid', () => {
  const missing = runHook({ toolName: 'bash', toolArgs: { command: 'sf project deploy start -o prod' } }, {});
  assert.equal(missing.decision, undefined);
  assert.match(missing.stderr, /INACTIVE/);

  const invalid = runHook('not json');
  assert.equal(invalid.decision, undefined);
  assert.match(invalid.stderr, /command not checked/);
});
