const { test, expect } = require('@playwright/test');
test('catalog renders', async ({ page }) => { await page.goto('/catalog'); await expect(page.getByRole('heading',{name:'Каталог аниме'})).toBeVisible(); });

