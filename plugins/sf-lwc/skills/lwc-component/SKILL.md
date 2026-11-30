---
name: lwc-component
description: 'Create or change Lightning Web Components with Jest tests. Use when asked to build an LWC, connect one to Salesforce data, expose it in App Builder or fix its behaviour.'
---

# Lightning Web Component

## 1. Learn the context

- Look for a component or shared module that already does part of the work.
- Read a similar component and its tests. Follow its naming, error handling, labels and toast pattern.
- Confirm where it will be used (record page, app page, Flow or Experience Cloud) and what input it gets.

## 2. Choose the data source

Use the first option that fits:

1. base components such as `lightning-record-form`, for simple record views and edits
2. Lightning Data Service or UI API wire adapters, such as `getRecord`
3. Apex, when you need logic or queries the first two cannot handle

- Import objects and fields from `@salesforce/schema` rather than using string names.
- Use `@AuraEnabled(cacheable=true)` for wired Apex. Cacheable methods cannot perform DML.
- Apex must enforce sharing and user access. Hiding something in the UI is not access control.
- After a change made through Apex, refresh the affected data with the mechanism that matches its source.

## 3. Build it

- Handle loading, empty, error and success states.
- Do not change `@api` properties or wired data. Make a copy instead.
- Communicate up with events. Use Lightning Message Service only across unrelated parts of the page.
- Use custom labels for user-facing text, if the project does, and SLDS for styling.
- Give inputs labels, give icon buttons `alternative-text`, and keep everything usable from the keyboard.
- Remove listeners, timers and subscriptions in `disconnectedCallback`.
- In `js-meta.xml`, take the API version from `sfdx-project.json` and expose only the targets you need.

## 4. Test it

- Put tests in the component's `__tests__` folder. Cover data, empty and error states, as well as events.
- Mock Apex and emit wire results. Remove elements from the DOM and clear mocks after each test.
- Wait for promises to resolve before checking the DOM.
- Run the project's Jest script from `package.json` (often `npm run test:unit`) and its linter. Report the actual
  result, and say so if you could not run them.
