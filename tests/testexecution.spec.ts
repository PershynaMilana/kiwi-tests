import { test, expect } from '@playwright/test';
import { login, TEST_USER } from '../utils/auth';
import { NewTestPlanPage } from '../pages/TestPlanPage';
import { NewTestCasePage } from '../pages/TestCasePage';
import { NewTestRunPage } from '../pages/TestRunPage';
import { TestExecutionPage } from '../pages/TestExecutionPage';

// Execution status IDs from Kiwi TCMS: 4=PASSED, 5=FAILED, 6=BLOCKED
const PLAN_NAME = `Exec Plan ${Date.now()}`;
const CASE_SUMMARY = `Exec Case ${Date.now()}`;
const RUN_SUMMARY = `Exec Run ${Date.now()}`;

test.describe('Test Executions', () => {
    let runId: number;

    test.beforeAll(async ({ browser }) => {
        const page = await browser.newPage();
        await login(page);

        // create a plan
        const planPage = new NewTestPlanPage(page);
        await planPage.goto();
        const planUrl = await planPage.createPlan(PLAN_NAME);
        const planId = parseInt(planUrl.match(/\/plan\/(\d+)\//)?.[1] ?? '-1');

        // create a test case
        const casePage = new NewTestCasePage(page);
        await casePage.goto();
        const caseUrl = await casePage.createCase(CASE_SUMMARY);
        const caseId = parseInt(caseUrl.match(/\/case\/(\d+)\//)?.[1] ?? '-1');

        // link the case to the plan via JSON-RPC (run inside page context so session + CSRF cookies are automatic)
        await page.evaluate(async ([pId, cId]) => {
            const csrfToken = (document.cookie.split(';').find(c => c.trim().startsWith('csrftoken=')) ?? '').split('=')[1];
            await fetch('/json-rpc/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken },
                body: JSON.stringify({ jsonrpc: '2.0', id: 'jsonrpc', method: 'TestPlan.add_case', params: [pId, cId] }),
            });
        }, [planId, caseId]);

        // create a run from the plan (auto-adds the plan's cases as executions)
        const runPage = new NewTestRunPage(page);
        await runPage.gotoFromPlan(planId);
        await page.fill('#id_summary', RUN_SUMMARY);
        await page.fill('#id_manager', TEST_USER);
        await runPage.selectFirstBuild();
        await page.locator('[type="submit"]').evaluate((btn: HTMLButtonElement) => btn.click());
        await page.waitForURL(/\/runs\/\d+\//);

        const match = page.url().match(/\/runs\/(\d+)\//);
        runId = match ? parseInt(match[1]) : -1;

        await page.close();
    });

    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('test run shows execution for linked test case', async ({ page }) => {
        const execPage = new TestExecutionPage(page);
        await execPage.goto(runId);
        await execPage.expectExecutionExists();
    });

    test('can set execution status to PASSED', async ({ page }) => {
        const execPage = new TestExecutionPage(page);
        await execPage.goto(runId);
        await execPage.setFirstExecutionStatus(4);
        await execPage.expectFirstExecutionStatus('PASSED');
    });

    test('can set execution status to FAILED', async ({ page }) => {
        const execPage = new TestExecutionPage(page);
        await execPage.goto(runId);
        await execPage.setFirstExecutionStatus(5);
        await execPage.expectFirstExecutionStatus('FAILED');
    });

    test('can set execution status to BLOCKED', async ({ page }) => {
        const execPage = new TestExecutionPage(page);
        await execPage.goto(runId);
        await execPage.setFirstExecutionStatus(6);
        await execPage.expectFirstExecutionStatus('BLOCKED');
    });
});
