<!-- Plik generowany przez `npm run build`. Nie edytuj ręcznie. -->

# Katalog zasobów

## Pluginy

### [sf-apex](../plugins/sf-apex/README.md) (0.1.0)

Apex code review and test class authoring.

| Typ | Zasób | Opis |
| --- | --- | --- |
| Skill | [apex-test-class](../plugins/sf-apex/skills/apex-test-class/SKILL.md) | Write or improve Apex test classes. Use when asked to add Apex tests, cover a class or trigger, fix a failing Apex test or raise coverage with meaningful assertions. |
| Agent | [apex-reviewer](../plugins/sf-apex/com.github.copilot/agents/apex-reviewer.agent.md) | Read-only reviewer for Apex classes and triggers. Use when asked to review Apex for bulk safety, governor limits, sharing and data access, or test quality. |

### [sf-guardrails](../plugins/sf-guardrails/README.md) (0.1.0)

Hook that blocks Salesforce CLI write commands against production orgs.

| Typ | Zasób | Opis |
| --- | --- | --- |
| Hook | [hooks.json](../plugins/sf-guardrails/com.github.copilot/hooks/hooks.json) | Zdarzenia: preToolUse |

### [sf-lwc](../plugins/sf-lwc/README.md) (0.1.0)

Building and testing Lightning Web Components.

| Typ | Zasób | Opis |
| --- | --- | --- |
| Skill | [lwc-component](../plugins/sf-lwc/skills/lwc-component/SKILL.md) | Create or change Lightning Web Components with Jest tests. Use when asked to build an LWC, connect one to Salesforce data, expose it in App Builder or fix its behaviour. |

### [sf-research](../plugins/sf-research/README.md) (0.2.0)

Read-only research into Salesforce records and their financial dependencies.

| Typ | Zasób | Opis |
| --- | --- | --- |
| Skill | [record-research](../plugins/sf-research/skills/record-research/SKILL.md) | Read-only research into records of a given Salesforce object to find financial dependencies, mismatches and patterns. Use when asked to research, analyse, reconcile or trace records such as invoices, payments or orders. Combine with the domain skill that explains how that object works. |
| Agent | [researcher](../plugins/sf-research/com.github.copilot/agents/researcher.agent.md) | Read-only researcher for Salesforce records. Use to trace relationships, reconcile amounts or find financial dependencies and mismatches, for example in invoices or payments. |

## Instrukcje

| Plik | Zakres | Opis |
| --- | --- | --- |
| [apex.instructions.md](../instructions/apex.instructions.md) | `**/*.cls, **/*.trigger` | Apex rules for classes and triggers |
| [lwc.instructions.md](../instructions/lwc.instructions.md) | `**/lwc/**` | Lightning Web Component rules |
