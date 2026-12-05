import { chooseOption } from "./select-helper";
import { expect, test } from "@playwright/test";
import { seed } from "../../src/lib/seed";
import { DEFAULT_SCHOOL_NAME, PRODUCT_NAME } from "../../src/lib/branding";
const storageKey = "shapla-school-demo-v1";

test("product branding fits desktop, collapsed, mobile, login and portal layouts", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await expect(page).toHaveTitle(PRODUCT_NAME);
  const brand = page.locator(".sidebar-brand");
  await expect(brand).toHaveAccessibleName(PRODUCT_NAME);
  await expect(brand.locator("strong")).toHaveText("Edu-Management");
  await expect(page.locator(".campus-card strong")).toHaveText(
    DEFAULT_SCHOOL_NAME,
  );
  await expect(page.locator(".app-footer")).toContainText(PRODUCT_NAME);
  expect(await brand.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.getByLabel("Toggle sidebar").click();
  await expect(page.locator(".app-shell")).toHaveClass(/collapsed/);
  await expect(brand).toHaveAttribute("title", PRODUCT_NAME);
  await expect(brand.locator("strong")).toHaveCount(0);
  await page.getByLabel("Toggle sidebar").click();
  for (const path of ["/teacher", "/student/overview", "/parent/overview"]) {
    await page.goto(path);
    await expect(page.locator(".sidebar-brand")).toHaveAccessibleName(
      PRODUCT_NAME,
    );
    await expect(page.locator(".app-footer")).toContainText(PRODUCT_NAME);
  }
  await page.goto("/login");
  await expect(
    page.getByRole("link", { name: PRODUCT_NAME, exact: true }),
  ).toBeVisible();
  await expect(page.locator(".login-page main")).toContainText(
    DEFAULT_SCHOOL_NAME,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.goto("/dashboard");
  await page.getByLabel("Toggle sidebar").click();
  await expect(page.locator(".sidebar-brand strong")).toBeVisible();
  expect(
    await page
      .locator(".sidebar-brand")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/edu-brand-mobile.png",
    fullPage: true,
  });
});

test("legacy saved data migrates without losing records, and reset uses the new defaults", async ({
  page,
}) => {
  const legacy = seed();
  legacy.school.name = "Shapla Model School";
  legacy.school.email = "hello@shapla.example.test";
  legacy.school.address = "Preserved custom address";
  legacy.tables.students[0].name = "Preserved Learner";
  legacy.tables.templates[0].body =
    "This certifies that {{student}} has demonstrated commitment and excellence at Shapla Model School.";
  await page.addInitScript(
    ({ key, state }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(state));
    },
    { key: storageKey, state: legacy },
  );
  await page.goto("/dashboard");
  await expect(page.locator(".campus-card strong")).toHaveText(
    DEFAULT_SCHOOL_NAME,
  );
  await page.goto("/students/directory");
  await page
    .getByLabel("Search records", { exact: true })
    .fill("Preserved Learner");
  await expect(page.getByRole("table")).toContainText("Preserved Learner");
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    storageKey,
  );
  expect(saved.school.name).toBe(DEFAULT_SCHOOL_NAME);
  expect(saved.school.email).toBe("hello@model-school.example.test");
  expect(saved.school.address).toBe(legacy.school.address);
  expect(saved.tables.payments).toEqual(legacy.tables.payments);
  expect(saved.tables.students).toEqual(legacy.tables.students);
  await page.goto("/documents/issued");
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(page.locator(".certificate-body")).toContainText(
    DEFAULT_SCHOOL_NAME,
  );
  await expect(page.locator(".certificate-body")).not.toContainText("Shapla");
  await page.getByLabel("Close dialog").click();
  await page.goto("/administration/settings");
  await page
    .getByRole("button", { name: "Restore initial data", exact: true })
    .click();
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(page.locator(".campus-card strong")).toHaveText(
    DEFAULT_SCHOOL_NAME,
  );
  await page.reload();
  await expect(page.locator(".campus-card strong")).toHaveText(
    DEFAULT_SCHOOL_NAME,
  );
});

test("customized institution names flow into public pages, certificates and prepared messages", async ({
  page,
}) => {
  const custom = seed();
  custom.school.name = "Northstar Academy";
  custom.school.email = "office@northstar.example.test";
  await page.addInitScript(
    ({ key, state }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(state));
    },
    { key: storageKey, state: custom },
  );
  await page.goto("/school");
  await expect(page).toHaveTitle(PRODUCT_NAME);
  await expect(page.locator(".public-header strong")).toHaveText(
    custom.school.name,
  );
  await expect(page.locator(".building-title")).toHaveText(custom.school.name);
  await page.goto("/documents/issued");
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(page.locator(".document-brand h2")).toHaveText(
    custom.school.name,
  );
  await expect(page.locator(".certificate-body")).toContainText(
    custom.school.name,
  );
  await page.getByLabel("Close dialog").click();
  await page.goto("/automation/assistant");
  await chooseOption(page.locator("#aiKind"), "Admissions marketing");
  await page.getByRole("button", { name: "Prepare report" }).click();
  await expect(page.locator(".ai-output")).toContainText(custom.school.name);
  await page.reload();
  await expect(page.locator(".campus-card strong")).toHaveText(
    custom.school.name,
  );
});
