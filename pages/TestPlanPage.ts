import { Page, expect } from '@playwright/test';

export class NewTestPlanPage {
    constructor(private page: Page) {}

    async goto() {
        await this.page.goto('/plan/new/');
    }

    async fillName(name: string) {
        await this.page.fill('#id_name', name);
    }

    async selectFirstProduct() {
        await this.page.selectOption('#id_product', { index: 1 });
        // wait for version dropdown to populate via AJAX
        await this.page.waitForTimeout(500);
    }

    async selectFirstVersion() {
        await this.page.selectOption('#id_version', { index: 1 });
    }

    async selectFirstType() {
        await this.page.selectOption('#id_type', { index: 1 });
    }

    async submit() {
        await this.page.locator('[type="submit"]').evaluate((btn: HTMLButtonElement) => btn.click());
    }

    async createPlan(name: string) {
        await this.fillName(name);
        await this.selectFirstProduct();
        await this.selectFirstVersion();
        await this.selectFirstType();
        await this.submit();
        // redirects to /plan/<id>/<slug>
        await this.page.waitForURL(/\/plan\/\d+\//);
        return this.page.url();
    }
}

export class TestPlanViewPage {
    constructor(private page: Page) {}

    async goto(planId: number) {
        await this.page.goto(`/plan/${planId}/`);
    }

    async expectPlanName(name: string) {
        await expect(this.page.locator('h1, .page-header, [class*="title"]').first()).toContainText(name);
    }

    async expectLoaded() {
        await expect(this.page).toHaveURL(/\/plan\/\d+\//);
        await expect(this.page.locator('body')).toBeVisible();
    }

    getPlanIdFromUrl(): number {
        const match = this.page.url().match(/\/plan\/(\d+)\//);
        return match ? parseInt(match[1]) : -1;
    }

    async clickNewTestRun() {
        await this.page.goto('/runs/new/');
    }
}
