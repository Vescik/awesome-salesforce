// preToolUse hook: denies Salesforce CLI write commands that target a protected org or name no org.
// It matches command text, so it catches mistakes. It is not a security boundary.
import { readFileSync } from 'node:fs';

const DEFAULT_PROTECTED = '(^|[^a-z])(prod|production|live)([^a-z]|$)';
const WRITE_COMMANDS = [
  /^project deploy (start|quick|resume)\b/,
  /^project delete source\b/,
  /^data (create|update|upsert|delete|import)\b/,
  /^apex run(?! test)\b/,
  /^org delete\b/,
];

function warn(message) {
  process.stderr.write(`sf-guardrails: ${message}\n`);
}

function protectedPattern() {
  try {
    return new RegExp(process.env.SF_PROTECTED_ORGS || DEFAULT_PROTECTED, 'i');
  } catch {
    warn('SF_PROTECTED_ORGS is not a valid regex, using the default');
    return new RegExp(DEFAULT_PROTECTED, 'i');
  }
}

function findProblem(command, isProtected) {
  for (const segment of command.replace(/\\\r?\n/g, ' ').split(/&&|\|\||[;|\n]/)) {
    const match = segment.match(/^\s*(?:\w+=\S+\s+)*(?:npx\s+)?(?:sf|sfdx)\s+(.+)$/);
    if (!match) continue;
    const args = match[1].trim();
    const name = args.split(/\s+-/)[0].replaceAll(':', ' ').replace(/\s+/g, ' ');
    if (!WRITE_COMMANDS.some((pattern) => pattern.test(name))) continue;

    const org = args.match(/(?:^|\s)(?:--target-org|-o)(?:\s+|=)?["']?([^\s"']+)/)?.[1];
    if (!org) return 'Name a non-production org explicitly with --target-org. The default org could be production.';
    if (isProtected.test(org)) return `"${org}" looks like a protected org. Use the team's release process instead.`;
  }
  return null;
}

try {
  const event = JSON.parse(readFileSync(0, 'utf8'));
  let args = event.toolArgs ?? event.tool_input ?? {};
  if (typeof args === 'string') args = JSON.parse(args);
  const problem = typeof args?.command === 'string' ? findProblem(args.command, protectedPattern()) : null;
  if (problem) {
    process.stdout.write(JSON.stringify({ permissionDecision: 'deny', permissionDecisionReason: problem }));
  }
} catch (error) {
  // A non-zero exit would block every Copilot tool, so warn and let the call through.
  warn(`could not read the hook input, command not checked (${error.message})`);
}
