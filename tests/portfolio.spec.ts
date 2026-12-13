import { test, expect } from "@playwright/test";
const pages = ["index.html", "jobs.html", "portfolio.html", "about.html"];
for (const pageName of pages)
  test(`${pageName} renders cleanly`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(`http://127.0.0.1:4173/${pageName}`);
    await expect(page.locator("h1")).toContainText("Sahara Matubbar");
    await expect(page.locator("body")).toBeVisible();
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth + 1,
    );
    expect(overflow).toBeFalsy();
    expect(errors).toEqual([]);
  });
test("carousel and experience filters work", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/index.html");
  const first = page.locator(".photo-frame img");
  const src = await first.getAttribute("src");
  await page.getByLabel("Next photo").click();
  await expect(first).not.toHaveAttribute("src", src!);
  await page.goto("http://127.0.0.1:4173/jobs.html");
  await page.getByRole("button", { name: "Co-op", exact: true }).click();
  await expect(page.locator(".experience-card")).toHaveCount(3);
});
test("brush and stream are removed", async ({ page }) => {
  for (const path of [
    "index.html",
    "jobs.html",
    "portfolio.html",
    "about.html",
  ]) {
    await page.goto(`http://127.0.0.1:4173/${path}`);
    await expect(page.locator(".stream,.brush")).toHaveCount(0);
  }
});
test("about omits personal GPA and uses direct email contact", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4173/about.html");
  await expect(page.getByText(/GPA 3\.76/i)).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /Email saharamatubbar@dal.ca/i }),
  ).toHaveAttribute("href", "mailto:saharamatubbar@dal.ca");
});
test("volunteering filter includes descriptions", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/jobs.html");
  await page.getByRole("button", { name: "Volunteering", exact: true }).click();
  await expect(page.locator(".experience-card")).toHaveCount(8);
  await expect(page.locator(".experience-teaser")).toHaveCount(8);
});
test("responsive screenshots", async ({ page }) => {
  for (const [name, width, height] of [
    ["desktop", 1440, 900],
    ["tablet", 768, 900],
    ["mobile", 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("http://127.0.0.1:4173/index.html");
    await page.screenshot({
      path: `test-results/home-${name}.png`,
      fullPage: true,
    });
    if (width <= 768) await expect(page.locator(".journey")).toBeHidden();
  }
});
test("all pages fit phone, tablet, and small laptop widths", async ({
  page,
}) => {
  for (const width of [390, 768, 1024])
    for (const path of [
      "index.html",
      "jobs.html",
      "portfolio.html",
      "about.html",
    ]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`http://127.0.0.1:4173/${path}`);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth + 1,
        ),
      ).toBeFalsy();
      await expect(page.locator(".cloud-nav")).toBeVisible();
    }
});
test("vinyl selection and companion persist across internal navigation", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4173/index.html?musicTest=1");
  const player = page.getByTestId("persistent-player");
  await player
    .locator(".simple-record")
    .evaluate((button: HTMLButtonElement) => button.click());
  await expect(player).toHaveClass(/playing/);
  await expect(player.locator(".simple-video")).toBeVisible();
  const before = Number(await player.getAttribute("data-progress"));
  await page.evaluate(() => {
    (
      document.querySelector('[data-testid="persistent-player"]') as any
    ).__same = "yes";
    (
      document.querySelector('[data-testid="persistent-companion"]') as any
    ).__same = "yes";
  });
  for (const name of ["Projects", "Jobs", "About", "Home"]) {
    await page
      .locator(".cloud-nav")
      .getByRole("link", { name })
      .click({ force: true });
    await expect(player).toHaveAttribute("data-track", "bts-spring-day");
    expect(
      await page.evaluate(
        () =>
          (document.querySelector('[data-testid="persistent-player"]') as any)
            .__same,
      ),
    ).toBe("yes");
    expect(
      await page.evaluate(
        () =>
          (
            document.querySelector(
              '[data-testid="persistent-companion"]',
            ) as any
          ).__same,
      ),
    ).toBe("yes");
  }
  await page.waitForTimeout(400);
  expect(Number(await player.getAttribute("data-progress"))).toBeGreaterThan(
    before,
  );
});
