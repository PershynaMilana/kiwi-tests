import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { login, logout, TEST_USER, TEST_PASSWORD } from '../utils/auth';

test.describe('Authentication', () => {

    test('login with valid credentials redirects to dashboard', async ({ page }) => {
        const loginPage = new LoginPage(page);
        const dashboard = new DashboardPage(page);

        await loginPage.goto();
        await loginPage.login(TEST_USER, TEST_PASSWORD);

        await dashboard.expectLoaded();
        await dashboard.expectUserLoggedIn(TEST_USER);
    });

    test('login with wrong password shows error', async ({ page }) => {
        const loginPage = new LoginPage(page);

        await loginPage.goto();
        await loginPage.login(TEST_USER, 'wrongpassword');

        await loginPage.expectLoginError();
        await loginPage.expectOnLoginPage();
    });

    test('login with unknown user shows error', async ({ page }) => {
        const loginPage = new LoginPage(page);

        await loginPage.goto();
        await loginPage.login('nonexistentuser', 'anypassword');

        await loginPage.expectLoginError();
        await loginPage.expectOnLoginPage();
    });

    test('logout redirects away from dashboard', async ({ page }) => {
        await login(page);
        await logout(page);

        // after logout, accessing dashboard should redirect to login
        await page.goto('/');
        await expect(page).toHaveURL(/.*login.*/);
    });

    test('unauthenticated access to dashboard redirects to login', async ({ page }) => {
        await page.goto('/');
        await expect(page).toHaveURL(/.*login.*/);
    });
});
