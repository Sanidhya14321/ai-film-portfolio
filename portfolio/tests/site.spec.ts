import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { films } from "../app/films";

test("every film plays and matches its listed length", async ({ page }) => {
  await page.goto("/");
  const video = page.locator("video");
  for (const f of films) {
    await page.getByRole("button", { name: `${f.title} ${f.kind}` }).click();
    await expect(page.getByRole("heading", { name: f.title, level: 2 })).toBeVisible();
    const state = () => video.evaluate((v: HTMLVideoElement) => `${new URL(v.currentSrc).pathname} ${Math.floor(Math.round(v.duration) / 60)}:${String(Math.round(v.duration) % 60).padStart(2, "0")}`);
    await expect.poll(state, { timeout: 10_000 }).toBe(`/films/${f.id}.mp4 ${f.length}`);
    await video.evaluate((v: HTMLVideoElement) => { v.muted = true; return v.play(); });
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10_000 }).toBeGreaterThan(0.2);
  }
});

test("page has no errors, broken images or sideways scroll", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto("/");
  for (const img of await page.locator("img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("comparison slider works from the keyboard", async ({ page }) => {
  await page.goto("/");
  const slider = page.getByRole("slider").first();
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("51");
});

test("no autoplay when reduced motion is on", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(800);
  expect(await page.locator("video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});

test("accessible in every film's colours", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const f of films) {
    await page.getByRole("button", { name: `${f.title} ${f.kind}` }).click();
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${f.id}: ${v.id} ${v.nodes[0].target}`)).toEqual([]);
  }
});
