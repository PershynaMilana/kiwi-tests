import { test, expect } from '@playwright/test';
import { login } from '../utils/auth';
import { NewTestCasePage, TestCaseViewPage } from '../pages/TestCasePage';

const CASE_SUMMARY = `Test Case ${Date.now()}`;

test.describe('Test Cases', () => {

    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('create a new test case', async ({ page }) => {
        const newCase = new NewTestCasePage(page);

        await newCase.goto();
        const url = await newCase.createCase(CASE_SUMMARY);

        expect(url).toMatch(/\/case\/\d+\//);
    });

    test('created test case detail page loads correctly', async ({ page }) => {
        const newCase = new NewTestCasePage(page);
        const viewPage = new TestCaseViewPage(page);

        await newCase.goto();
        await newCase.createCase(CASE_SUMMARY);

        await viewPage.expectLoaded();
        await viewPage.expectSummary(CASE_SUMMARY);
    });

    test('test case appears in search results', async ({ page }) => {
        const newCase = new NewTestCasePage(page);

        await newCase.goto();
        await newCase.createCase(CASE_SUMMARY);

        await page.goto('/cases/search/');
        await page.fill('#id_summary', CASE_SUMMARY);
        await page.locator('[type="submit"]').evaluate((btn: HTMLButtonElement) => btn.click());

        await expect(page.locator(`text=${CASE_SUMMARY}`).first()).toBeVisible();
    });

    test('new case page requires summary field', async ({ page }) => {
        const newCase = new NewTestCasePage(page);

        await newCase.goto();
        await newCase.selectFirstProduct();
        await newCase.selectFirstCategory();
        await newCase.selectFirstStatus();
        await newCase.selectFirstPriority();
        await newCase.submit();

        await expect(page).toHaveURL(/\/cases\/new\//);
    });
});
