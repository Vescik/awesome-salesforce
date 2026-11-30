---
description: 'Apex rules for classes and triggers'
applyTo: '**/*.cls, **/*.trigger'
---

# Apex

- Write for collections. Do not put SOQL, DML, callouts or async enqueues in loops.
- Follow the project's existing trigger handler, service and data access patterns. Keep logic out of triggers.
- Declare sharing on every class. Default to `with sharing`, and explain any `without sharing` in a comment.
- When code acts for a user, use `WITH USER_MODE` in SOQL and `as user` for DML. Explain intentional system mode.
- Use bind variables. Check dynamic object, field and sort names against an allowlist.
- Do not hard-code record IDs, org URLs or credentials. Use Named Credentials for callouts.
- Do not swallow exceptions. Use the project's logging and do not log personal data.
- Add or update tests for every behaviour change, including bulk and negative cases.
