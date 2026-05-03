import { Page, expect } from '@playwright/test';

export class TestExecutionPage {
    constructor(private page: Page) {}

    async goto(runId: number) {
        await this.page.goto(`/runs/${runId}/`);
    }

    async expectExecutionExists() {
        await expect(this.page.locator('.test-execution-element').first()).toBeVisible({ timeout: 15000 });
    }

    async setFirstExecutionStatus(statusId: number) {
        await expect(this.page.locator('.test-execution-element').first()).toBeVisible({ timeout: 15000 });

        // expand the first execution row
        await this.page.locator('.list-group-item-header').first().click();
        await expect(this.page.locator('.change-status-button').first()).toBeVisible();

        // click the desired status button
        await this.page.locator(`.change-status-button[data-status-id="${statusId}"]`).first().click();

        // wait for the RPC to complete and the row to re-render
        await this.page.waitForFunction(
            () => document.querySelectorAll('.list-group-item-container:not(.hidden)').length === 0
        );
    }

    async expectFirstExecutionStatus(statusName: string) {
        await expect(this.page.locator('.test-execution-status-name').first()).toContainText(statusName);
    }
}
