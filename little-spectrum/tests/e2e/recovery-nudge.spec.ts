import { expect, test, type Page } from "@playwright/test";
import { createGarden, createProfile, newPlayer, shot } from "./helpers";

const CREATOR_PROMPT = "Save a recovery code for this garden";

async function creatorHome(browser: Parameters<typeof newPlayer>[0]) {
  const ada = await newPlayer(browser, "Ada");
  await createProfile(ada.page, "Ada");
  const gardenId = await createGarden(ada.page, "Nudge garden", "two");
  return { ada, gardenId };
}

const prompt = (page: Page) => page.getByRole("region", { name: CREATOR_PROMPT });

test("a creator saves a recovery code from Home and the prompt goes away", async ({ browser }) => {
  const { ada, gardenId } = await creatorHome(browser);
  await expect(prompt(ada.page)).toBeVisible();
  await shot(ada.page, "home-recovery-nudge");

  await ada.page.getByRole("button", { name: "Save a code" }).click();
  await ada.page.getByRole("button", { name: "Create code" }).click();
  await expect(ada.page.getByRole("button", { name: "Copy code" })).toBeVisible();
  await ada.page.getByRole("button", { name: "Done" }).click();
  await expect(prompt(ada.page)).toHaveCount(0);

  await ada.page.reload();
  await expect(ada.page.getByText("Invite a friend to start playing")).toBeVisible();
  await expect(prompt(ada.page)).toHaveCount(0);

  await ada.page.goto(`/g/${gardenId}/settings`);
  await expect(ada.page.getByText("Recovery code saved")).toBeVisible();
});

test("Not now hides the prompt for three days and it returns after that", async ({ browser }) => {
  const { ada } = await creatorHome(browser);
  await ada.page.getByRole("button", { name: "Not now" }).click();
  await expect(prompt(ada.page)).toHaveCount(0);

  await ada.page.reload();
  await expect(ada.page.getByText("Invite a friend to start playing")).toBeVisible();
  await expect(prompt(ada.page)).toHaveCount(0);

  const snooze = (await ada.context.cookies()).find((cookie) => cookie.name === "ls_code_snooze");
  const days = (snooze!.expires - Date.now() / 1000) / 86_400;
  expect(days).toBeGreaterThan(2.9);
  expect(days).toBeLessThan(3.1);

  // Dropping the cookie stands in for the three days passing.
  await ada.context.clearCookies({ name: "ls_code_snooze" });
  await ada.page.reload();
  await expect(prompt(ada.page)).toBeVisible();
});
