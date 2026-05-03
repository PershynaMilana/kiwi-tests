import { Page, expect } from '@playwright/test';

export class DashboardPage {
    constructor(private page: Page) {}

    async goto() {
        await this.page.goto('/');
    }

    async expectLoaded() {
        await expect(this.page).toHaveURL('/');
        await expect(this.page.locator('body')).toBeVisible();
    }

    async expectUserLoggedIn(username: string) {
        await expect(this.page.locator(`text=${username}`).first()).toBeVisible();
    }

    async clickNewTestPlan() {
        await this.page.goto('/plan/new/');
    }

    async clickNewTestCase() {
        await this.page.goto('/cases/new/');
    }

    async clickNewTestRun() {
        await this.page.goto('/runs/new/');
    }
}
