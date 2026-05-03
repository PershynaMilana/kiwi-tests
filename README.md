# kiwi-tests

End-to-end test suite for [Kiwi TCMS](https://kiwitcms.org/), an open-source test case management system. Written in TypeScript using [Playwright](https://playwright.dev/) with the Page Object Model pattern. Tests run against a locally hosted Kiwi TCMS instance and support both headless and headed (WSLg) execution.

## What is covered

Authentication (login, logout, invalid credentials, unauthenticated access), Test Plans (create, view, search, required fields), Test Cases (create, view, search, required fields), Test Runs (create standalone and from a plan, view, search), and Test Executions (setting status to PASSED, FAILED, and BLOCKED via the run detail page).
