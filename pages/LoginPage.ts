import { Page, expect } from '@playwright/test';

export class LoginPage {
    constructor(private page: Page) {}

    async goto() {
        await this.page.goto('/accounts/login/');
    }

    async login(username: string, password: string) {
        await this.page.fill('#inputUsername', username);
        await this.page.fill('#inputPassword', password);
        await this.page.click('[type="submit"]');
    }

    async expectLoginError() {
        await expect(this.page.locator('.alert, .errorlist')).toBeVisible();
    }

    async expectOnLoginPage() {
        await expect(this.page).toHaveURL(/.*login.*/);
    }
}
