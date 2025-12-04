const { test, expect } = require("@playwright/test");

test("teste de exemplo", async ({ page }) => {
  await page.goto("https://example.com");
  await expect(page).toHaveTitle("Example Domain");
  console.log("✅ Teste executado com sucesso!");
});
