import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
test("public analysis journey", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 130));
  });
  if (!process.env.LIVE)
    for (const user of ["octocat", "defunkt"]) {
      await page.route("**/api/" + user, (route) =>
        route.fulfill({
          contentType: "application/x-ndjson",
          body:
            JSON.stringify({
              data: JSON.parse(
                readFileSync("tests/data/" + user + ".json", "utf8"),
              ),
            }) + "\n",
        }),
      );
    }
  await page.goto("/");
  async function check(width: number, name?: string) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(850);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    if (name)
      await page.screenshot({ path: "docs/screenshots/" + name + ".png" });
  }
  await check(1440, "home");
  for (const width of [1024, 768, 430, 375])
    await check(width, width === 375 ? "mobile" : undefined);
  await page.getByLabel("Toggle theme").click();
  await expect(page.locator("body")).toHaveClass(/light/);
  await check(430, "light");
  await page.getByLabel("Toggle theme").click();
  await page
    .locator("main")
    .getByPlaceholder("Enter GitHub username")
    .first()
    .fill("octocat");
  await page.keyboard.press("Enter");
  await page
    .getByText("View on GitHub", { exact: false })
    .first()
    .waitFor({ timeout: 50000 });
  await check(1440, "dashboard");
  await check(375);
  for (const type of ["PNG", "PDF"]) {
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: new RegExp(type) }).click();
    expect((await pending).suggestedFilename()).toContain(type.toLowerCase());
  }
  await page.goto("/compare");
  await page.getByPlaceholder("GitHub username 1").fill("octocat");
  await page.getByPlaceholder("GitHub username 2").fill("defunkt");
  await page.getByRole("button", { name: "Compare", exact: true }).click();
  await expect(page.getByText("View on GitHub", { exact: false })).toHaveCount(
    2,
    { timeout: 45000 },
  );
  await check(375);
  await check(1440, "comparison");
  expect(errors).toEqual([]);
});

for (const width of [375, 1440]) {
  test(`navigation and direct reloads at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 500) errors.push(response.url());
    });
    await page.goto("/");
    for (const label of ["Compare", "Methodology", "Privacy"]) {
      const mobile = width === 375 && label !== "Privacy";
      if (mobile) await page.getByRole("button", { name: "Menu" }).click();
      const container =
        label === "Privacy" ? "footer" : mobile ? "dialog" : "nav";
      await page
        .locator(container)
        .getByRole("link", { name: label, exact: true })
        .click();
      await expect(page).toHaveURL("/" + label.toLowerCase());
      const heading = page.getByRole("heading", {
        name: label === "Compare" ? "Compare developers" : label,
        exact: true,
      });
      await expect(heading).toBeVisible();
      expect((await page.reload())?.status()).toBe(200);
      await expect(heading).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}
