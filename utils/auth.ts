import { Page } from '@playwright/test';

export const TEST_USER = 'TestUser';
export const TEST_PASSWORD = 'S123D456F789';

export async function login(page: Page, username = TEST_USER, password = TEST_PASSWORD) {
    await page.goto('/accounts/login/');
    await page.fill('#inputUsername', username);
    await page.fill('#inputPassword', password);
    await page.click('[type="submit"]');
    await page.waitForURL('/');
}

export async function logout(page: Page) {
    await page.goto('/');
    await page.evaluate(() => (document.getElementById('logout_form') as HTMLFormElement).submit());
    await page.waitForURL(/.*login.*/);
}
