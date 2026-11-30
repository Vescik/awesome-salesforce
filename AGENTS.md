# Repository guide for coding agents

This repo is a **public** GitHub Copilot plugin marketplace for a Salesforce team. It is not an SFDX project.
Never add confidential information, including internal business rules and org details. Deleted files stay in the
git history.

- Plugins use Agent Plugins 1.0. Skills live in `plugins/<plugin>/skills/`, and Copilot agents and hooks in
  `plugins/<plugin>/com.github.copilot/`. Do not add component path fields to `plugin.json`.
- A plugin must be self-contained: no `../` paths and no symlinks.
- Start new resources from `templates/` and follow `CONTRIBUTING.md`.
- Bump `version` in `plugin.json` whenever an existing plugin changes.
- `docs/CATALOG.md`, the `plugins` list in `.github/plugin/marketplace.json` and the domain index in
  `researcher.agent.md` are generated. Do not edit them by hand.
- Business rules belong in `domain-*` skills in `plugins/sf-domain/`, not in agents or procedure skills. Create that
  plugin from `templates/sf-domain/` with the first real domain. Never invent business rules. When the index changes,
  bump the version of `sf-research` too.
- After any change run `npm run build`, then `npm run check`. Keep the scripts free of npm dependencies.
- Write model-facing content in English and team documentation in Polish.
- Never add credentials, auth URLs, customer data, org IDs or record IDs.
