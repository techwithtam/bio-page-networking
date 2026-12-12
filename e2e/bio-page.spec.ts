import { expect, test } from "@playwright/test";
import { profile } from "../src/data/profile";

test("shows one heading with the profile name and does not scroll sideways", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText(profile.name);
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflows).toBe(false);
});

test("Save contact downloads a vCard named for the profile", async ({ page }) => {
  await page.goto("/");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Save contact" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(`${profile.name}.vcf`);
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  const body = Buffer.concat(chunks).toString("utf8");
  expect(body.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n")).toBe(true);
  expect(body).toContain(`FN:${profile.name}`);
});

test("a visitor can send their details and sees the confirmation", async ({ page }) => {
  test.skip(!profile.contactForm.enabled, "The contact form is turned off in profile.ts.");
  await page.goto("/");
  await page.locator("#share-name").fill("Ada Lovelace");
  await page.locator("#share-email").fill("ada@example.com");
  await page.getByRole("button", { name: "Send details" }).click();
  await expect(page.getByText("I have your details.")).toBeVisible();
});

test("links and buttons are at least 44 by 44 pixels", async ({ page }) => {
  await page.goto("/");
  const targets = page.locator("main a, main button");
  const count = await targets.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const box = await targets.nth(i).boundingBox();
    const label = (await targets.nth(i).innerText()).trim();
    expect(box, label).not.toBeNull();
    expect(box!.height, `${label} height`).toBeGreaterThanOrEqual(44);
    expect(box!.width, `${label} width`).toBeGreaterThanOrEqual(44);
  }
});
