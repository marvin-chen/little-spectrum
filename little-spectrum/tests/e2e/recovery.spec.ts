import { expect, test, type Page } from "@playwright/test";
import { createGarden, createProfile, newPlayer, shot } from "./helpers";

const CODE = /[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}/;

async function createCode(page: Page, gardenId: string, shotName?: string): Promise<string> {
  await page.goto(`/g/${gardenId}/settings`);
  await page.getByRole("button", { name: /Save a recovery code|Recovery code saved/ }).click();
  await page.getByRole("button", { name: /Create code|Make a new code/ }).click();
  await expect(page.getByText(CODE)).toBeVisible();
  if (shotName) await shot(page, shotName);
  const code = (await page.getByText(CODE).textContent())!.trim();
  await page.getByRole("button", { name: "Done" }).click();
  return code;
}

async function restoreWith(page: Page, gardenId: string, code: string) {
  await page.goto(`/signin?next=${encodeURIComponent(`/g/${gardenId}`)}`);
  await page.getByLabel("Recovery code").fill(code);
  await page.getByRole("button", { name: "Restore my gardens" }).click();
}

test("a guest restores the garden on a new device with a recovery code", { tag: "@critical" }, async ({ browser }) => {
  const ada = await newPlayer(browser, "Ada");
  await createProfile(ada.page, "Ada");
  const gardenId = await createGarden(ada.page, "Recovery garden", "two");
  const code = await createCode(ada.page, gardenId, "recovery-code-sheet");

  const phone = await newPlayer(browser, "Ada on a new phone");
  await restoreWith(phone.page, gardenId, "abcd-efgh-jkmn-pqrs");
  await expect(phone.page.getByText("That code did not match")).toBeVisible();
  await expect(phone.page.getByText("This replaces any guest gardens already on it.")).toBeVisible();
  await shot(phone.page, "recovery-restore-error");

  await restoreWith(phone.page, gardenId, code);
  await phone.page.waitForURL(`**/g/${gardenId}`);
  await expect(phone.page.getByRole("heading", { name: "Recovery garden" })).toBeVisible();

  // The placeholder address behind the code never shows up as a kept account.
  await phone.page.goto(`/g/${gardenId}/settings`);
  await expect(phone.page.getByRole("button", { name: /Keep this account/ })).toBeVisible();
  await expect(phone.page.getByText("guest.invalid")).toHaveCount(0);
  await shot(phone.page, "recovery-restored-settings");
});

test("making a new recovery code stops the old one from working", { tag: "@critical" }, async ({ browser }) => {
  const ada = await newPlayer(browser, "Ada");
  await createProfile(ada.page, "Ada");
  const gardenId = await createGarden(ada.page, "Rotated garden", "two");
  const first = await createCode(ada.page, gardenId);
  const second = await createCode(ada.page, gardenId);
  expect(second).not.toBe(first);

  const phone = await newPlayer(browser, "Ada on a new phone");
  await restoreWith(phone.page, gardenId, first);
  await expect(phone.page.getByText("That code did not match")).toBeVisible();

  await restoreWith(phone.page, gardenId, second);
  await phone.page.waitForURL(`**/g/${gardenId}`);
  await expect(phone.page.getByRole("heading", { name: "Rotated garden" })).toBeVisible();
});
