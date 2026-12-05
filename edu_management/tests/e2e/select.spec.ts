import { expect, test } from "@playwright/test";
import { chooseOption } from "./select-helper";
import { seed } from "../../src/lib/seed";

test("searchable selectors find identifiers, handle empty searches, and support keyboard navigation", async ({
  page,
}) => {
  await page.goto("/learning/homework");
  await page.getByRole("button", { name: /Add homework/ }).click();
  const teacher = page.locator("#field-employeeId");
  await teacher.click();
  const search = page.getByRole("combobox", {
    name: "Search options",
    exact: true,
  });
  await search.fill("no matching employee");
  await expect(
    page.getByRole("status").filter({ hasText: "No matching options" }),
  ).toBeVisible();
  await search.fill("EMP-1");
  await expect(
    page.getByRole("option").filter({ hasText: "EMP-1" }).first(),
  ).toBeVisible();
  await search.press("Enter");
  await expect(teacher).toHaveAttribute("data-value", "EMP-1");
  await expect(teacher).toBeFocused();
  await teacher.click();
  await page
    .getByRole("combobox", { name: "Search options", exact: true })
    .press("Escape");
  await expect(page.locator(".select-popover")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(teacher).toBeFocused();
  await page.locator("#field-className").focus();
  await page.locator("#field-className").press("v");
  await expect(page.locator("#field-className")).toHaveAttribute(
    "data-value",
    "VI",
  );
  await page.locator("#field-className").press("ArrowDown");
  await page.locator(".select-popover").press("End");
  await page.locator(".select-popover").press("Enter");
  await expect(page.locator("#field-className")).toHaveAttribute(
    "data-value",
    "X",
  );
});

test("required selects validate forms and menus preserve modal focus and dismissal", async ({
  page,
}) => {
  await page.goto("/learning/homework");
  await page.getByRole("button", { name: /Add homework/ }).click();
  await page.locator("#field-name").fill("Dropdown validation exercise");
  await chooseOption(page.locator("#field-className"), "VI");
  await chooseOption(page.locator("#field-section"), "A");
  await chooseOption(page.locator("#field-subject"), "Mathematics");
  await page.locator("#field-dueDate").fill("2027-12-10");
  await chooseOption(page.locator("#field-status"), "Draft");
  await page
    .getByRole("button", { name: "Create record", exact: true })
    .click();
  await expect(page.locator("#field-employeeId")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.locator("#field-employeeId")).toBeFocused();
  await chooseOption(page.locator("#field-employeeId"), "EMP-1");
  await expect(page.locator("#field-employeeId")).toHaveAttribute(
    "aria-invalid",
    "false",
  );
  await page.locator("#field-status").click();
  await page.locator(".select-popover").press("Tab");
  await expect(page.locator(".select-popover")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.locator("#field-status").click();
  await page.locator(".modal-header h2").click();
  await expect(page.locator(".select-popover")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Create record", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("table")).toContainText(
    "Dropdown validation exercise",
  );
});

test("disabled options, upward placement and mobile long labels stay usable", async ({
  page,
}) => {
  const saved = seed();
  saved.tables.branches[0].name =
    "Main Campus with an exceptionally long institution and campus designation";
  saved.context.campus = "All campuses";
  await page.addInitScript(
    (state) =>
      localStorage.setItem("shapla-school-demo-v1", JSON.stringify(state)),
    saved,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fees/collection");
  await page.getByLabel("Student & invoice").click();
  const disabled = page.getByRole("option", {
    name: "Select an unpaid invoice",
  });
  await expect(disabled).toHaveAttribute("aria-disabled", "true");
  await disabled.dispatchEvent("click");
  await expect(page.locator(".select-popover")).toBeVisible();
  await page
    .getByRole("combobox", { name: "Search options", exact: true })
    .press("Escape");
  await page.getByLabel("Select campus").click();
  await expect(
    page.getByRole("option", { name: saved.tables.branches[0].name }),
  ).toBeVisible();
  const bounds = await page.locator(".select-popover").boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
  await page.screenshot({
    path: "test-results/dropdown-mobile.png",
    fullPage: true,
  });
  await page.keyboard.press("Escape");
  await page.goto("/students/directory");
  const pageSize = page.getByRole("combobox", {
    name: "Rows per page",
    exact: true,
  });
  await pageSize.scrollIntoViewIfNeeded();
  await pageSize.click();
  const trigger = await pageSize.boundingBox();
  const popover = await page.locator(".select-popover").boundingBox();
  expect(popover!.y).toBeLessThan(trigger!.y);
  await page.getByRole("option", { name: "20 / page", exact: true }).click();
  await expect(pageSize).toHaveAttribute("data-value", "20");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("previous default institution migrates and client surfaces contain clean presentation text", async ({
  page,
}) => {
  const saved = seed();
  saved.school.name = "Demo Secondary School";
  saved.school.email = "hello@demo-school.example.test";
  await page.addInitScript((state) => {
    if (!localStorage.getItem("shapla-school-demo-v1"))
      localStorage.setItem("shapla-school-demo-v1", JSON.stringify(state));
  }, saved);
  const forbidden =
    /\b(demo|demonstration|prototype|fictional|simulation|simulated|sample)\b/i;
  for (const path of [
    "/dashboard",
    "/login",
    "/school",
    "/school/admission",
    "/parent/overview",
    "/student/overview",
    "/teacher",
    "/fees/collection",
    "/transport/tracking",
    "/automation/assistant",
  ]) {
    await page.goto(path);
    await expect(page.locator("body")).not.toContainText(forbidden);
  }
  await page.goto("/documents/issued");
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(page.locator(".print-document")).toContainText(
    "Model Secondary School",
  );
  await expect(page.locator(".print-document")).not.toContainText(forbidden);
  await page.reload();
  await expect(page.locator(".campus-card strong")).toHaveText(
    "Model Secondary School",
  );
});
