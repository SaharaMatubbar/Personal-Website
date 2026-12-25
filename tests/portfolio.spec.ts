import { test, expect } from "@playwright/test";
const pages = ["index.html", "jobs.html", "portfolio.html", "hobbies.html", "cooking.html", "photography.html", "henna.html", "drawings.html", "about.html"];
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
    "hobbies.html",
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
  await expect(page.locator(".experience-card")).toHaveCount(14);
  await expect(page.locator(".experience-teaser")).toHaveCount(14);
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
      "hobbies.html",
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
test("companion persists across internal navigation", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4173/index.html");
  const companion = page.getByTestId("persistent-companion");
  await expect(companion).toBeAttached();
  await page.evaluate(() => {
    (
      document.querySelector('[data-testid="persistent-companion"]') as any
    ).__same = "yes";
  });
  for (const name of ["Projects", "Jobs", "About", "Home"]) {
    await page
      .locator(".cloud-nav")
      .getByRole("link", { name })
      .click({ force: true });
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
});

test("current teaching roles and earlier marking terms appear separately", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/jobs.html");
  await page.getByRole("button", { name: "On-campus", exact: true }).click();
  const cards = page.locator(".experience-card");
  await expect(cards).toHaveCount(10);
  await expect(cards.filter({ hasText: "Present" })).toHaveCount(2);
  await expect(cards.filter({ hasText: "CSCI 1170" })).toHaveCount(4);
  await expect(page.locator("details.experience-card .experience-body:empty")).toHaveCount(0);
});

test("floating vinyl stays aligned and switches genres on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("http://127.0.0.1:4173/jobs.html?musicTest");
  const player = page.getByTestId("persistent-player");
  await player.getByRole("button", { name: "K-Pop" }).click();
  await player.getByRole("button", { name: "Bollywood" }).click();
  await expect(player).toHaveClass(/bollywood/);
  await player.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(player.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  const record = await player.locator(".simple-record").boundingBox();
  const controls = await player.locator(".simple-now-playing").boundingBox();
  expect(record!.y + record!.height).toBeLessThan(controls!.y);
  expect(record!.x + record!.width / 2).toBeCloseTo(controls!.x + controls!.width / 2);
});

test("cooking gallery loads optimized previews", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/cooking.html");
  const photos = page.locator("#cooking-gallery img");
  await expect(photos.first()).toBeVisible();
  const optimized = await photos.evaluateAll(async (images: HTMLImageElement[]) => {
    await Promise.all(images.map(image => {
      image.loading = "eager";
      return image.decode();
    }));
    return images.every(image => image.src.includes(".webp") && image.naturalWidth <= 640);
  });
  expect(optimized).toBe(true);
});

test("night mode follows the device until a visitor chooses a theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("http://127.0.0.1:4173/index.html");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to day mode" }).click();
  await page.goto("http://127.0.0.1:4173/cooking.html");
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to night mode" }).click();
  await page.emulateMedia({ colorScheme: "light" });
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
});

test("audio service outages allow retry without skipping tracks", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/audio/extract", route => {
    calls++;
    return route.fulfill({ status: 503, body: "Audio tools unavailable." });
  });
  await page.goto("http://127.0.0.1:4173/index.html");
  const player = page.getByTestId("persistent-player");
  const track = await player.getAttribute("data-track");
  for (let i = 1; i <= 2; i++) {
    await player.getByRole("button", { name: "Play", exact: true }).click();
    await expect.poll(() => calls).toBe(i);
    await expect(player.getByRole("alert")).toHaveAttribute("title", "Audio tools unavailable.");
    await expect(player).toHaveAttribute("data-track", track!);
  }
});

test("shooting stars are limited to visible night mode with motion enabled", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "no-preference" });
  await page.goto("http://127.0.0.1:4173/index.html");
  const sky = page.locator(".night-sky");
  const flights = () => sky.locator(".shooting-star").evaluate(el => el.getAnimations().length);
  await expect(sky).toBeVisible();
  await expect.poll(flights, { timeout: 5500, intervals: [120] }).toBe(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(flights).toBe(0);
  await page.getByRole("button", { name: "Switch to day mode" }).click();
  await expect(sky).toBeHidden();
});

test("All groups roles into compact sections with keyboard access", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4173/jobs.html");
  await expect(page.locator(".role-section")).toHaveCount(4);
  await expect(page.locator(".experience-card")).toHaveCount(12);
  const first = page.locator("summary").first();
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".experience-teaser").first()).toBeVisible();
  await page.keyboard.press("Space");
  await expect(page.locator(".experience-teaser").first()).toBeHidden();
  const more = page.getByRole("button", { name: "Show 7 more on-campus roles" });
  await more.click();
  await expect(page.locator("#roles-on-campus details")).toHaveCount(10);
  await page.getByRole("button", { name: "Show fewer on-campus roles" }).click();
  await expect(page.locator("#roles-on-campus details")).toHaveCount(3);
  const vinyl = await page.locator(".simple-vinyl").boundingBox();
  const main = await page.locator("main").boundingBox();
  expect(vinyl!.y).toBeGreaterThanOrEqual(main!.y + main!.height);
});
