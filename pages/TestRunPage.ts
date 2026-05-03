import { Page, expect } from '@playwright/test';

export class NewTestRunPage {
    constructor(private page: Page) {}

    async goto() {
        await this.page.goto('/runs/new/');
    }

    async gotoFromPlan(planId: number) {
        await this.page.goto(`/runs/from-plan/${planId}/`);
    }

    async fillSummary(summary: string) {
        await this.page.fill('#id_summary', summary);
    }

    async fillManager(username: string) {
        await this.page.fill('#id_manager', username);
    }

    async selectFirstProduct() {
        await this.page.selectOption('#id_product', { index: 1 });
        await this.page.waitForFunction(
            () => (document.querySelector('#id_test_plan') as HTMLSelectElement)?.options.length > 1
        );
    }

    async selectFirstPlan() {
        await this.page.selectOption('#id_test_plan', { index: 1 });
        await this.page.waitForFunction(
            () => (document.querySelector('#id_build') as HTMLSelectElement)?.options.length > 1
        );
    }

    async selectFirstBuild() {
        await this.page.selectOption('#id_build', { index: 1 });
    }

    async submit() {
        await this.page.locator('[type="submit"]').evaluate((btn: HTMLButtonElement) => btn.click());
    }

    async createRun(summary: string, manager: string) {
        await this.fillSummary(summary);
        await this.fillManager(manager);
        await this.selectFirstProduct();
        await this.selectFirstPlan();
        await this.selectFirstBuild();
        await this.submit();
        await this.page.waitForURL(/\/runs\/\d+\//);
        return this.page.url();
    }
}

export class TestRunViewPage {
    constructor(private page: Page) {}

    async goto(runId: number) {
        await this.page.goto(`/runs/${runId}/`);
    }

    async expectSummary(summary: string) {
        await expect(this.page.locator('h1, .page-header, [class*="title"]').first()).toContainText(summary);
    }

    async expectLoaded() {
        await expect(this.page).toHaveURL(/\/runs\/\d+\//);
        await expect(this.page.locator('body')).toBeVisible();
    }

    async expectExecutionsTableVisible() {
        await expect(this.page.locator('table').first()).toBeVisible();
    }

    getRunIdFromUrl(): number {
        const match = this.page.url().match(/\/runs\/(\d+)\//);
        return match ? parseInt(match[1]) : -1;
    }
}
