---
description: 'Lightning Web Component rules'
applyTo: '**/lwc/**'
---

# Lightning Web Components

- Prefer base components and Lightning Data Service over custom Apex.
- Import schema, labels and Apex methods through `@salesforce/*` modules.
- Handle loading, empty and error states. Do not ignore failed promises or wire errors.
- Do not change `@api` properties or wired data in place.
- Do not use `innerHTML` with untrusted data. Avoid `lwc:dom="manual"` unless a library requires it.
- Use SLDS, accessible labels and keyboard-friendly controls.
- Keep Jest tests in `__tests__` and update them when behaviour changes.
