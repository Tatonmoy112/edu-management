import { describe, expect, it } from "vitest";
import { seed } from "@/lib/seed";
import {
  DEFAULT_CERTIFICATE_BODY,
  DEFAULT_SCHOOL_EMAIL,
  DEFAULT_SCHOOL_NAME,
  formatSchoolTemplate,
  migrateBranding,
} from "@/lib/branding";

describe("Product branding compatibility", () => {
  it("cleans previous presentation defaults without touching customized fields or financial history", () => {
    const saved = seed();
    saved.school.name = "Demo Secondary School";
    saved.school.email = "hello@demo-school.example.test";
    saved.tables.books[0].author = "Fictional demo author";
    saved.tables.books[0].isbn = "DEMO-1001";
    saved.tables.books[1].isbn = "Custom Demo Catalogue";
    saved.tables.vehicles[0].registration = "Dhaka Metro DEMO-01";
    saved.tables.devices[0].serial = "DEMO-RFID-01";
    saved.tables.settings.find((record) => record.id === "SET4")!.value =
      "5000 simulated credits";
    saved.tables.activity[0].name = "Demo workspace initialized";
    saved.tables.messages.push({
      id: "OLD-MESSAGE",
      name: "Custom message",
      body: "My demo wording",
      campus: "Main Campus",
      session: "2027",
      status: "Queued (simulation)",
    });
    const migrated = migrateBranding(saved);
    expect(migrated.school.name).toBe(DEFAULT_SCHOOL_NAME);
    expect(migrated.school.email).toBe(DEFAULT_SCHOOL_EMAIL);
    expect(migrated.tables.books[0]).toMatchObject({
      id: "BK1",
      author: "School Editorial Board",
      isbn: "LIB-1001",
    });
    expect(migrated.tables.books[1].isbn).toBe("Custom Demo Catalogue");
    expect(migrated.tables.vehicles[0].registration).toBe("BUS-01");
    expect(migrated.tables.devices[0].serial).toBe("RFID-01");
    expect(
      migrated.tables.settings.find((record) => record.id === "SET4")!.value,
    ).toBe("Not connected");
    expect(migrated.tables.messages.at(-1)).toMatchObject({
      status: "Queued",
      body: "My demo wording",
    });
    expect(migrated.tables.payments).toBe(saved.tables.payments);
    expect(migrated.tables.journals).toBe(saved.tables.journals);
    expect(migrated.tables.enrollments).toBe(saved.tables.enrollments);
    expect(migrateBranding(migrated)).toEqual(migrated);
  });

  it("migrates exact legacy defaults without changing operational records", () => {
    const saved = seed();
    saved.school.name = "Shapla Model School";
    saved.school.email = "hello@shapla.example.test";
    saved.school.address = "A customized school address";
    saved.tables.templates[0].body =
      "This certifies that {{student}} has demonstrated commitment and excellence at Shapla Model School.";
    const migrated = migrateBranding(saved);
    expect(migrated.school.name).toBe(DEFAULT_SCHOOL_NAME);
    expect(migrated.school.email).toBe(DEFAULT_SCHOOL_EMAIL);
    expect(migrated.school.address).toBe(saved.school.address);
    expect(migrated.tables.templates[0].body).toBe(DEFAULT_CERTIFICATE_BODY);
    for (const [collection, records] of Object.entries(saved.tables)) {
      if (collection !== "templates")
        expect(migrated.tables[collection]).toBe(records);
    }
    expect(migrated.context).toBe(saved.context);
    expect(saved.school.name).toBe("Shapla Model School");
    expect(migrateBranding(migrated)).toEqual(migrated);
  });

  it("preserves customized institution details, templates and other settings", () => {
    const saved = seed();
    saved.school = {
      ...saved.school,
      name: "Northstar Academy",
      email: "office@northstar.example.test",
      logo: "saved-file|custom-logo.png",
      primary: "#123456",
    };
    saved.tables.templates[0].body =
      "Custom Shapla alumni wording for {{student}}.";
    saved.disabledModules = ["hostel"];
    const migrated = migrateBranding(saved);
    expect(migrated).toEqual(saved);
    expect(migrated.tables.templates[0]).toBe(saved.tables.templates[0]);
  });

  it("keeps the demo institution separate and formats configured names in documents", () => {
    expect(seed().school.name).toBe(DEFAULT_SCHOOL_NAME);
    expect(
      formatSchoolTemplate(
        DEFAULT_CERTIFICATE_BODY,
        "Northstar Academy",
        "Arif Hasan",
      ),
    ).toBe(
      "This certifies that Arif Hasan has demonstrated commitment and excellence at Northstar Academy.",
    );
    expect(
      formatSchoolTemplate(
        "{{school}} · {{student}}",
        "Literal {{student}} Academy",
        "Arif",
      ),
    ).toBe("Literal {{student}} Academy · Arif");
  });
});
