import { Page, expect } from '@playwright/test';

export class NewTestCasePage {
    constructor(private page: Page) {}

    async goto() {
        await this.page.goto('/cases/new/');
    }

    async fillSummary(summary: string) {
        await this.page.fill('#id_summary', summary);
    }

    async selectFirstProduct() {
        await this.page.selectOption('#id_product', { index: 1 });
        await this.page.waitForFunction(
            () => (document.querySelector('#id_category') as HTMLSelectElement)?.options.length > 0
        );
    }

    async selectFirstCategory() {
        await this.page.selectOption('#id_category', { index: 0 });
    }

    async selectFirstStatus() {
        await this.page.selectOption('#id_status', { label: 'CONFIRMED' });
    }

    async selectFirstPriority() {
        await this.page.selectOption('#id_priority', { index: 1 });
    }

    async submit() {
        await this.page.locator('[type="submit"]').evaluate((btn: HTMLButtonElement) => btn.click());
    }

    async createCase(summary: string) {
        await this.fillSummary(summary);
        await this.selectFirstProduct();
        await this.selectFirstCategory();
        await this.selectFirstStatus();
        await this.selectFirstPriority();
        await this.submit();
        await this.page.waitForURL(/\/case\/\d+\//);
        return this.page.url();
    }
}

export class TestCaseViewPage {
    constructor(private page: Page) {}

    async goto(caseId: number) {
        await this.page.goto(`/case/${caseId}/`);
    }

    async expectSummary(summary: string) {
        await expect(this.page.locator('h1, .page-header, [class*="title"]').first()).toContainText(summary);
    }

    async expectLoaded() {
        await expect(this.page).toHaveURL(/\/case\/\d+\//);
        await expect(this.page.locator('body')).toBeVisible();
    }

    getCaseIdFromUrl(): number {
        const match = this.page.url().match(/\/case\/(\d+)\//);
        return match ? parseInt(match[1]) : -1;
    }
}
