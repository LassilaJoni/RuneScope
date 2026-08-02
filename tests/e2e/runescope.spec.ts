import { expect, test } from "@playwright/test";

const mockHiscores = {
  player: "Zezima",
  fetchedAt: "2026-08-02T12:00:00.000Z",
  source: "https://secure.runescape.com/m=hiscore/index_lite.ws?player=Zezima",
  overall: {
    name: "Overall",
    rank: 1200,
    level: 2898,
    experience: 5400000000,
  },
  skills: [
    { name: "Attack", rank: 1, level: 99, experience: 13034431 },
    { name: "Defence", rank: 2, level: 99, experience: 13034431 },
    { name: "Strength", rank: 3, level: 99, experience: 13034431 },
    { name: "Constitution", rank: 4, level: 99, experience: 13034431 },
    { name: "Ranged", rank: 5, level: 99, experience: 13034431 },
    { name: "Prayer", rank: 6, level: 99, experience: 13034431 },
    { name: "Magic", rank: 7, level: 99, experience: 13034431 },
    { name: "Necromancy", rank: 8, level: 120, experience: 104273167 },
    { name: "Archaeology", rank: 9, level: 120, experience: 104273167 },
  ],
  activities: [
    { name: "RuneScore", rank: 30, score: 33000 },
    { name: "Clue Scrolls Easy", rank: 31, score: 20 },
    { name: "Clue Scrolls Medium", rank: 32, score: 15 },
    { name: "Clue Scrolls Hard", rank: 33, score: 10 },
    { name: "Clue Scrolls Elite", rank: 34, score: 5 },
    { name: "Clue Scrolls Master", rank: 35, score: 2 },
  ],
};

test("looks up a RuneScape 3 player and renders stats", async ({
  page,
}, testInfo) => {
  const browserErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
  page.on("pageerror", (error) => browserErrors.push(error.message));

  await page.route("**/api/player?name=Zezima", async (route) => {
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify(mockHiscores),
    });
  });

  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Check RuneScape 3 player stats." }),
  ).toBeVisible();

  await page.getByLabel("Player display name").fill("Zezima");
  await page.getByRole("button", { name: "Look up player stats" }).click();

  await expect(page.getByRole("heading", { name: "Zezima" })).toBeVisible();
  await expect(page.getByRole("button", { name: "List" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: "Game" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(
    page.getByRole("group", { name: "Skill view" }).locator("button").first(),
  ).toHaveText(/List/);
  await expect(page.getByText("Rank / level / XP")).toBeVisible();
  await expect(page.getByText("13M").first()).toBeVisible();
  if (testInfo.project.name === "desktop-chromium") {
    await expect(
      page
        .locator('[data-skill-row="Attack"]')
        .getByText("13,034,431", { exact: true }),
    ).toBeVisible();
    await page.setViewportSize({ height: 1080, width: 1920 });
    await expect(
      page
        .locator('[data-skill-row="Attack"]')
        .getByText("13,034,431", { exact: true }),
    ).toBeVisible();
    await expect(
      page.locator('[data-skill-row="Attack"]').getByText("1", { exact: true }),
    ).toBeVisible();
  }
  await expect(
    page.locator('[data-skill-row="Attack"]').getByText("1", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Game" }).click();
  await expect(page.getByText("Total level: 2,898")).toBeVisible();
  await expect(page.locator('button[title^="Attack:"]')).toBeVisible();
  await expect(page.getByText("Levels at a glance")).toBeVisible();
  await expect
    .poll(async () =>
      page
        .locator('button[title^="Attack:"] img')
        .evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect
    .poll(async () =>
      page
        .locator('button[title^="Attack:"] img')
        .evaluate((image) => Math.round(image.getBoundingClientRect().width)),
    )
    .toBeGreaterThanOrEqual(28);
  await expect(page.getByText("RuneScore", { exact: true })).toBeVisible();
  expect(browserErrors).toEqual([]);
});

test("serves deployment metadata and security headers", async (
  { request },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "desktop-chromium");

  const home = await request.get("/");
  const headers = home.headers();

  expect(home.ok()).toBe(true);
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-powered-by"]).toBeUndefined();

  const robots = await request.get("/robots.txt");
  await expect(robots).toBeOK();
  expect(await robots.text()).toContain("Sitemap:");

  const sitemap = await request.get("/sitemap.xml");
  await expect(sitemap).toBeOK();
  expect(await sitemap.text()).toContain("<urlset");
});
