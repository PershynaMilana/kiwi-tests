import { test, expect } from '@playwright/test';
import { login } from '../utils/auth';
import { NewTestPlanPage, TestPlanViewPage } from '../pages/TestPlanPage';

const PLAN_NAME = `Test Plan ${Date.now()}`;

test.describe('Test Plans', () => {

    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('create a new test plan', async ({ page }) => {
        const newPlan = new NewTestPlanPage(page);

        await newPlan.goto();
        const url = await newPlan.createPlan(PLAN_NAME);

        expect(url).toMatch(/\/plan\/\d+\//);
    });

    test('created plan detail page loads correctly', async ({ page }) => {
        const newPlan = new NewTestPlanPage(page);
        const viewPage = new TestPlanViewPage(page);

        await newPlan.goto();
        await newPlan.createPlan(PLAN_NAME);

        await viewPage.expectLoaded();
        await viewPage.expectPlanName(PLAN_NAME);
    });

    test('plan appears in search results', async ({ page }) => {
        const newPlan = new NewTestPlanPage(page);

        await newPlan.goto();
        await newPlan.createPlan(PLAN_NAME);

        await page.goto('/plan/search/');
        await page.fill('#id_name', PLAN_NAME);
        await page.locator('[type="submit"]').evaluate((btn: HTMLButtonElement) => btn.click());

        await expect(page.locator(`text=${PLAN_NAME}`).first()).toBeVisible();
    });

    test('new plan page requires name field', async ({ page }) => {
        const newPlan = new NewTestPlanPage(page);

        await newPlan.goto();
        await newPlan.selectFirstProduct();
        await newPlan.selectFirstVersion();
        await newPlan.selectFirstType();
        await newPlan.submit();

        // should stay on same page (browser validation or server error)
        await expect(page).toHaveURL(/\/plan\/new\//);
    });
});
