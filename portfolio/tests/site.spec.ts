import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { films } from "../app/films";

const scan = async (page: Page, where: string) => {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${where}: ${v.id} ${v.nodes[0].target}`)).toEqual([]);
};
const playing = (page: Page) => page.locator("video").evaluateAll((vs) => (vs as HTMLVideoElement[]).filter((v) => !v.paused).length);

for (const f of films) test(`${f.id}: plays, matches its listed length, has its stills and is accessible`, async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`/work/${f.id}`);
  await expect(page.getByRole("heading", { name: f.title, level: 1 })).toBeVisible();
  await scan(page, f.id);
  const video = page.locator("video").first();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => `${Math.floor(Math.round(v.duration) / 60)}:${String(Math.round(v.duration) % 60).padStart(2, "0")}`), { timeout: 10_000 }).toBe(f.length);
  await page.getByRole("button", { name: "Turn sound off" }).click();
  await page.getByRole("button", { name: `Watch, ${f.length}` }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10_000 }).toBeGreaterThan(0.2);
  for (const img of await page.locator("img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  }
  expect((await page.request.get(`/films/${f.id}-loop.mp4`)).status()).toBe(200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("home page has no errors or sideways scroll, and is accessible in every section's colours", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const zones = page.locator("main section");
  const colours = new Set<string>();
  for (let i = 0; i < await zones.count(); i++) {
    await zones.nth(i).evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 100, behavior: "instant" }));
    await page.waitForTimeout(150);
    colours.add(await page.locator(".site").evaluate((el) => getComputedStyle(el).backgroundColor));
    await scan(page, `section ${i}`);
  }
  expect(colours.size).toBe(await zones.count());
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("the showreel strip jumps to a shot and the page follows it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Yuzu Club, at 7 seconds" }).click();
  await expect(page.getByRole("link", { name: "Watch this film" })).toHaveAttribute("href", "/work/yuzu");
  await expect(page.locator(".site")).toHaveCSS("background-color", "rgb(255, 211, 26)");
});

test("previews play on their own and the pause button stops them all", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => playing(page), { timeout: 10_000 }).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause previews" }).click();
  await expect.poll(() => playing(page)).toBe(0);
});

test("nothing moves by itself when reduced motion is on", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/work/salt"]) {
    await page.goto(path);
    await page.waitForTimeout(800);
    expect(await playing(page)).toBe(0);
  }
});

test("clicking a film opens its page, and the next film follows", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /^Orrin/ }).click();
  await expect(page).toHaveURL("/work/movement");
  await page.getByRole("navigation", { name: "Next film" }).getByRole("link").click();
  await expect(page).toHaveURL("/work/track");
  await expect(page.getByRole("heading", { name: "Build the track", level: 1 })).toBeVisible();
});

test("player seeks from the keyboard and keeps its place when the shape changes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/memo");
  const video = page.locator("video").first();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.readyState), { timeout: 10_000 }).toBeGreaterThan(0);
  await video.evaluate((v: HTMLVideoElement) => { v.currentTime = 30; });
  await expect(page.getByRole("slider")).toHaveValue("30");
  await page.getByRole("slider").focus();
  await page.keyboard.press("ArrowRight");
  await page.getByRole("button", { name: "Vertical" }).click();
  await expect(video).toHaveAttribute("src", "/films/memo-tall.mp4");
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10_000 }).toBeGreaterThan(29);
});

test("a film that fails to load says so", async ({ page }) => {
  await page.route("**/films/crumb.mp4", (r) => r.abort());
  await page.goto("/work/crumb");
  await expect(page.getByRole("alert").filter({ hasText: "didn’t load" })).toBeVisible();
});

test("comparison slider works from the keyboard", async ({ page }) => {
  await page.goto("/");
  const slider = page.getByRole("slider").first();
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("51");
});

test("unknown films get the site's own 404", async ({ page }) => {
  expect((await page.goto("/work/nope"))!.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This shot was cut." })).toBeVisible();
});
