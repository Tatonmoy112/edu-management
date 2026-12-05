import { chooseOption } from "./select-helper";
import { expect, test } from "@playwright/test";
import { modules } from "../../src/lib/modules";

test("dashboard renders and every module section resolves without browser exceptions", async ({
  page,
}) => {
  test.setTimeout(240000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/dashboard");
  await expect(
    page.getByRole("heading", {
      name: "A good day starts with a clear picture.",
    }),
  ).toBeVisible();
  await page.screenshot({
    path: "test-results/dashboard-desktop.png",
    fullPage: true,
  });
  for (const m of modules) {
    if (m.id === "dashboard") continue;
    for (const sec of m.sections.length ? m.sections : [{ id: "overview" }]) {
      await page.goto(`/${m.id}/${sec.id}`);
      await expect(page.locator(".workspace-content")).toBeVisible();
      await expect(page.locator(".workspace-content")).not.toContainText(
        "Page not found",
      );
      await expect(page.locator("body")).not.toContainText(
        /\b(demo|demonstration|prototype|fictional|simulation|simulated|sample)\b/i,
      );
    }
  }
  expect(errors).toEqual([]);
});

test("selected applicant enrolls and persists after refresh", async ({
  page,
}) => {
  await page.goto("/admissions/enrollment");
  await page.getByRole("textbox", { name: "Search records" }).fill("Adnan");
  await page.getByRole("button", { name: "Enroll", exact: true }).click();
  await expect(
    page.getByText("Student enrolled · profile, fees and portal linked", {
      exact: true,
    }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("textbox", { name: "Search records" }).fill("Adnan");
  await expect(
    page.getByRole("row").filter({ hasText: "Adnan Rahman" }),
  ).toContainText("Enrolled");
  await page.goto("/students/directory");
  await page.getByRole("textbox", { name: "Search records" }).fill("Adnan");
  await page
    .getByRole("button", { name: /Adnan Rahman/ })
    .first()
    .click();
  await expect(
    page.getByRole("dialog", { name: "Student 360° profile" }),
  ).toContainText("Adnan Rahman");
  await page.getByRole("button", { name: "Fees", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Admission fee");
});

test("partial payment creates receipt and parent balance reflects the same records", async ({
  page,
}) => {
  await page.goto("/fees/collection");
  await chooseOption(page.getByLabel("Student & invoice"), "INV-ST-27001");
  await page.getByLabel("Payment amount (৳)").fill("1000");
  await page
    .getByRole("button", { name: "Confirm payment", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Document preview" }),
  ).toContainText("Money receipt");
  await page.getByRole("button", { name: "Close dialog" }).click();
  await chooseOption(page.getByLabel("Current role"), "Parent");
  await expect(
    page.getByRole("heading", {
      name: "A closer connection to their school day.",
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Fees", exact: true }).click();
  await expect(page.locator(".payment-summary .total")).toContainText("1,500");
  await expect(page.getByRole("table")).toContainText("1,000");
});

test("homework publication, student submission and teacher evaluation stay connected", async ({
  page,
}) => {
  await page.goto("/learning/homework");
  await page.getByRole("button", { name: /Add homework/ }).click();
  await page.locator("#field-name").fill("Connected fractions exercise");
  await chooseOption(page.locator("#field-className"), "VI");
  await chooseOption(page.locator("#field-section"), "A");
  await chooseOption(page.locator("#field-subject"), "Mathematics");
  await chooseOption(page.locator("#field-employeeId"), "EMP-1");
  await page.locator("#field-dueDate").fill("2027-12-10");
  await chooseOption(page.locator("#field-status"), "Published");
  await page
    .getByRole("button", { name: "Create record", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await chooseOption(page.getByLabel("Current role"), "Student");
  await page.getByRole("link", { name: "Homework", exact: true }).click();
  const card = page.locator(".card").filter({
    has: page.getByRole("heading", {
      name: "Connected fractions exercise",
      exact: true,
    }),
  });
  await card.getByRole("button", { name: "Submit assignment" }).click();
  await page
    .locator("#field-answer")
    .fill("Three quarters plus one quarter equals one.");
  await page
    .getByRole("button", { name: "Create record", exact: true })
    .click();
  await expect(card).toContainText("Submitted");
  await chooseOption(page.getByLabel("Current role"), "Teacher");
  await expect(page.getByLabel("Current role")).toHaveAttribute(
    "data-value",
    "Teacher",
  );
  await expect(
    page.getByRole("heading", { name: /Good morning/ }),
  ).toBeVisible();
  await page.goto("/learning/submissions");
  await page
    .getByRole("button", { name: /Edit Connected fractions exercise/ })
    .click();
  await page.locator("#field-score").fill("95");
  await page.locator("#field-feedback").fill("Excellent explanation.");
  await chooseOption(page.locator("#field-status"), "Evaluated");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(page.getByRole("table")).toContainText("Evaluated");
});

test("results publish to parent portal and payroll posts once", async ({
  page,
}) => {
  await page.goto("/exams/publication");
  await page
    .getByRole("button", { name: "Process results", exact: true })
    .click();
  await expect(
    page.getByText("Results processed", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await expect(
    page.getByText("Results approved", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Publish results", exact: true })
    .click();
  await expect(
    page.getByText("Results published to portals", { exact: true }),
  ).toBeVisible();
  await page.goto("/parent/results");
  await page.getByRole("button", { name: "Report card", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Academic report card");
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.goto("/payroll/monthly");
  await page
    .getByRole("button", { name: "Generate monthly payroll", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Pay salary", exact: true }).first(),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Pay salary", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: "Payslip", exact: true }),
  ).toHaveCount(1);
});

test("public application reaches admissions and document verification reveals public metadata", async ({
  page,
}) => {
  await page.goto("/school/admission");
  await page.locator("#field-name").fill("Public Demo Applicant");
  await page.locator("#field-dob").fill("2015-04-12");
  await page.locator("#field-guardian").fill("Demo Guardian");
  await page.locator("#field-phone").fill("01712345678");
  await page
    .getByRole("button", { name: "Submit application", exact: true })
    .click();
  await expect(
    page.getByText("Your application has been received", { exact: true }),
  ).toBeVisible();
  await page.goto("/admissions/applications");
  await page
    .getByRole("textbox", { name: "Search records" })
    .fill("Public Demo Applicant");
  await expect(page.getByRole("table")).toContainText("Public Demo Applicant");
  await page.goto("/school/verify");
  await page.getByPlaceholder("e.g. DOC-27001").fill("DOC-27001");
  await page
    .getByRole("button", { name: "Verify document", exact: true })
    .click();
  await expect(
    page.getByText("Document verified", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".public-inner")).not.toContainText("01710000000");
});

test("mobile pages fit the viewport and role guards work", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard");
  await expect(
    page.getByRole("heading", {
      name: "A good day starts with a clear picture.",
    }),
  ).toBeVisible();
  await page.screenshot({
    path: "test-results/dashboard-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await chooseOption(page.getByLabel("Current role"), "Parent");
  await expect(page.getByLabel("Select child")).toHaveCount(1);
  await chooseOption(page.getByLabel("Select child"), "ST-27002");
  await expect(page.locator(".portal-identity h2")).toHaveText("Nusrat Hasan");
  await page.goto("/accounting/statements");
  await expect(
    page.getByText("This workspace is outside your current role."),
  ).toBeVisible();
  await page.goto("/school");
  await page.screenshot({
    path: "test-results/school-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("spreadsheet import adds linked students and reset restores the seeded school", async ({
  page,
}) => {
  await page.goto("/students/import");
  await page.getByRole("button", { name: "Import", exact: true }).click();
  await page.getByLabel("Import spreadsheet").setInputFiles({
    name: "students.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "name,guardianId,className,section\nImported Demo Student,G1,VI,A",
    ),
  });
  await expect(
    page.getByText("Preview · 1 records", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Import 1 records", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("textbox", { name: "Search records" })
    .fill("Imported Demo Student");
  await expect(page.getByRole("table")).toContainText("Imported Demo Student");
  await page.goto("/administration/settings");
  await page
    .getByRole("button", { name: "Restore initial data", exact: true })
    .click();
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(
    page.getByRole("heading", {
      name: "A good day starts with a clear picture.",
    }),
  ).toBeVisible();
  await page.goto("/students/directory");
  await page
    .getByRole("textbox", { name: "Search records" })
    .fill("Imported Demo Student");
  await expect(
    page.getByText("No records found", { exact: true }),
  ).toBeVisible();
});

test("published website blocks change only after publication", async ({
  page,
}) => {
  await page.goto("/website/pages");
  await page
    .locator(".builder-block")
    .getByRole("button", { name: "Edit", exact: true })
    .click();
  await page
    .locator("#field-body")
    .fill("A newly published connected school story.");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto("/school");
  await expect(
    page.getByText("A newly published connected school story.", {
      exact: true,
    }),
  ).toHaveCount(0);
  await page.goto("/website/pages");
  await page.getByRole("button", { name: "Publish page", exact: true }).click();
  await expect(
    page.getByText("Page and blocks published", { exact: true }),
  ).toBeVisible();
  await page.goto("/school");
  await expect(
    page.getByText("A newly published connected school story.", {
      exact: true,
    }),
  ).toBeVisible();
});

test("certificate QR and print layout produce a visible PDF document", async ({
  page,
}) => {
  await page.goto("/documents/issued");
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "Document preview" }),
  ).toContainText("Participation Certificate");
  await expect(page.locator(".qr-code")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".print-document h1")).toBeVisible();
  const pdf = await page.pdf({
    path: "test-results/sample-certificate.pdf",
    format: "A4",
    printBackground: true,
  });
  expect(pdf.length).toBeGreaterThan(3000);
  await page.emulateMedia({ media: "screen" });
  await page.screenshot({
    path: "test-results/certificate-preview.png",
    fullPage: true,
  });
});
