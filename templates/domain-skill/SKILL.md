---
name: domain-my-domain
description: 'Domain rules for <process and main objects>. Use when a task involves <records, terms and synonyms users would type>.'
---

# <Domain name>

- **Business owner:** <role or team>
- **Last confirmed:** <YYYY-MM-DD>
- **In scope:** <processes, record types and countries covered>
- **Out of scope:** <what this skill does not cover, and which domain skill does>

Replace every `<...>` placeholder and delete the rows you do not need. Only add facts confirmed by the owner, the
metadata or the code. Put everything else under "Open questions".

## Objects and relationships

| Object (API name) | Meaning | Related object | Linking field (API name) | Cardinality |
| --- | --- | --- | --- | --- |
| `<Object__c>` | <meaning> | `<Related__c>` | `<Object__c.Field__c>` | <for example, one to many> |

## Key fields

| Field (API name) | Meaning | Set by | Currency, sign or unit |
| --- | --- | --- | --- |
| `<Object__c.Field__c>` | <meaning> | <user, formula, roll-up, automation or integration> | <details> |

## Lifecycle

| Status (API value) | Meaning | Allowed next statuses | Include in calculations? |
| --- | --- | --- | --- |
| `<Value>` | <meaning> | `<Value>` | <yes or no, and when> |

Name the date field used to assign records to a period: `<Object__c.Date__c>`.

## Rules

Give each rule an ID that does not change, so that reports can refer to it. Never reuse the ID of a removed rule.

### <PREFIX>-001: <short name>

- **Rule:** <precise condition or formula, with API names>
- **Applies to:** <record types, statuses and dates>
- **Currency and rounding:** <currency, precision, when to round and allowed difference>
- **Valid exceptions:** <conditions, or "none">
- **Source:** <document, decision, or class or flow name>

## Example

Show a short calculation with made-up values, the expected result and the rule IDs it uses.

## Open questions

- <what is not confirmed, and who can answer it>
