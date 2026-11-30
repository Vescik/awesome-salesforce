---
name: apex-test-class
description: 'Write or improve Apex test classes. Use when asked to add Apex tests, cover a class or trigger, fix a failing Apex test or raise coverage with meaningful assertions.'
---

# Apex test class

## 1. Learn the context

- Read the class or trigger under test and what it calls. List its branches, DML, callouts and async work.
- Find the project's test data factory, mocks and naming pattern, and reuse them. Create a new factory only if
  none exists.
- Check required fields and validation rules in the source. They often make test inserts fail.

## 2. Choose the cases

Cover each case that applies:

- expected result for one record
- 200 or more records for trigger and bulk logic
- invalid input and the expected error
- a user with limited permissions, using `System.runAs`, when access matters
- async work (`Queueable`, `@future`, `Batchable`), which runs at `Test.stopTest()`
- callouts with `HttpCalloutMock`, both successful and failed

## 3. Write the tests

- Do not use `@IsTest(SeeAllData=true)`.
- Put shared data in `@TestSetup` and query it again in each test method.
- Put only the action under test between `Test.startTest()` and `Test.stopTest()`.
- Use the `Assert` class with a message, and query records again before checking saved values.
- For an expected exception, call `Assert.fail` after the action inside `try`, and catch the specific exception
  type. Then check the message.
- Do not change production code just to raise coverage. If it cannot be tested as written, explain why and
  suggest a change.

```apex
@IsTest
static void shouldRejectOrderWithoutAccount() {
    Test.startTest();
    try {
        OrderService.submit(new List<Order>{ new Order() });
        Assert.fail('Expected OrderService.ValidationException');
    } catch (OrderService.ValidationException e) {
        Assert.isTrue(e.getMessage().contains('Account'), 'Unexpected message: ' + e.getMessage());
    }
    Test.stopTest();
}
```

`OrderService` is only an illustration. Use the project's own classes.

## 4. Run the tests

Local changes must be in the org before its tests can check them. Ask the user which development org to use and
whether you may deploy there. Never use production. After the user agrees:

```bash
sf project deploy start --source-dir <changed-path> --target-org <dev-org>
sf apex run test --class-names <TestClass> --code-coverage --result-format human --wait 10 --target-org <dev-org>
```

Report the actual result: passed and failed tests, coverage and any uncovered branch that matters. If the tests
were not run, say so.
