import { test, expect } from '@playwright/test';
import { login, TEST_USER } from '../utils/auth';
import { NewTestPlanPage } from '../pages/TestPlanPage';
import { NewTestRunPage, TestRunViewPage } from '../pages/TestRunPage';

const RUN_SUMMARY = `Test Run ${Date.now()}`;
const PLAN_NAME = `Plan for Run ${Date.now()}`;

test.describe('Test Runs', () => {
    let planId: number;

    test.beforeAll(async ({ browser }) => {
        const page = await browser.newPage();
        await login(page);

        const newPlan = new NewTestPlanPage(page);
        await newPlan.goto();
        const planUrl = await newPlan.createPlan(PLAN_NAME);
        const match = planUrl.match(/\/plan\/(\d+)\//);
        planId = match ? parseInt(match[1]) : -1;

        await page.close();
    });

    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('create a new test run', async ({ page }) => {
        const newRun = new NewTestRunPage(page);

        await newRun.goto();
        const url = await newRun.createRun(RUN_SUMMARY, TEST_USER);

        expect(url).toMatch(/\/runs\/\d+\//);
    });

    test('created test run detail page loads correctly', async ({ page }) => {
        const newRun = new NewTestRunPage(page);
        const viewPage = new TestRunViewPage(page);

        await newRun.goto();
        await newRun.createRun(RUN_SUMMARY, TEST_USER);

        await viewPage.expectLoaded();
        await viewPage.expectSummary(RUN_SUMMARY);
    });

    test('test run detail page shows executions table', async ({ page }) => {
        const newRun = new NewTestRunPage(page);
        const viewPage = new TestRunViewPage(page);

        await newRun.goto();
        await newRun.createRun(RUN_SUMMARY, TEST_USER);

        await viewPage.expectExecutionsTableVisible();
    });

    test('test run appears in search results', async ({ page }) => {
        const newRun = new NewTestRunPage(page);

        await newRun.goto();
        await newRun.createRun(RUN_SUMMARY, TEST_USER);

        await page.goto('/runs/search/');
        await page.fill('#id_summary', RUN_SUMMARY);
        await page.locator('[type="submit"]').evaluate((btn: HTMLButtonElement) => btn.click());

        await expect(page.locator(`text=${RUN_SUMMARY}`).first()).toBeVisible();
    });

    test('create test run directly from plan page', async ({ page }) => {
        if (planId <= 0) test.skip();

        const newRun = new NewTestRunPage(page);
        await newRun.gotoFromPlan(planId);

        await page.fill('#id_summary', RUN_SUMMARY);
        await page.fill('#id_manager', TEST_USER);
        await newRun.selectFirstBuild();
        await newRun.submit();

        await expect(page).toHaveURL(/\/runs\/\d+\//);
    });
});
