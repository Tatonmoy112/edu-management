import { describe, expect, it } from "vitest";
import { createNextState } from "@reduxjs/toolkit";
import { seed } from "@/lib/seed";
import { applyCommand, accountTotals } from "@/lib/commands";
import {
  available,
  balance,
  can,
  depreciation,
  find,
  scoped,
  stock,
} from "@/lib/selectors";
import { parseCSV } from "@/lib/files";
import { Command, SchoolState } from "@/types/domain";
import { modules } from "@/lib/modules";
const transact = (s: SchoolState, c: Command): SchoolState =>
  createNextState(s, (draft) => applyCommand(draft, c));

describe("School seed and navigation", () => {
  it("contains 28 modules with unique routes, 300 students and 30 employees", () => {
    const s = seed();
    expect(modules).toHaveLength(28);
    expect(s.tables.students).toHaveLength(300);
    expect(s.tables.employees).toHaveLength(30);
    const routes = modules.flatMap((m) =>
      m.sections.map((sec) => `${m.id}/${sec.id}`),
    );
    expect(new Set(routes).size).toBe(routes.length);
  });
  it("scopes campus and academic session", () => {
    const s = seed();
    expect(scoped(s, "students")).toHaveLength(150);
    s.context.session = "2026";
    expect(scoped(s, "students")).toHaveLength(0);
  });
  it("limits teacher students to assigned classes", () => {
    const s = seed();
    s.context.role = "Teacher";
    expect(scoped(s, "students").length).toBe(150);
    s.tables.assignments = s.tables.assignments.slice(0, 1);
    expect(scoped(s, "students")).toHaveLength(15);
  });
  it("applies editable role permission overrides", () => {
    let s = seed();
    expect(
      can({ ...s, context: { ...s.context, role: "Teacher" } }, "fees"),
    ).toBe(false);
    s = transact(s, {
      type: "permission",
      data: { role: "Teacher", module: "fees", action: "view", allowed: true },
    });
    s = { ...s, context: { ...s.context, role: "Teacher" } };
    expect(can(s, "fees")).toBe(true);
  });
});
describe("Student lifecycle", () => {
  it("shows promoted students in their destination session", () => {
    let s = transact(seed(), {
      type: "promote",
      ids: ["ST-27001"],
      data: { session: "2028", className: "VII", section: "A" },
    });
    s = transact(s, { type: "context", data: { session: "2028" } });
    expect(scoped(s, "students")).toHaveLength(1);
    expect(scoped(s, "students")[0].className).toBe("VII");
  });
  it("enrolls exactly once and links student, guardian, invoices and context", () => {
    const s = transact(seed(), { type: "enroll", id: "APP-2028" }),
      application = find(s, "applications", "APP-2028")!;
    expect(application.status).toBe("Enrolled");
    expect(find(s, "students", application.studentId)?.guardianId).toBeTruthy();
    expect(
      s.tables.enrollments.some((e) => e.studentId === application.studentId),
    ).toBe(true);
    expect(
      s.tables.invoices.filter((i) => i.studentId === application.studentId),
    ).toHaveLength(2);
    expect(() => transact(s, { type: "enroll", id: "APP-2028" })).toThrow();
  });
  it("accepts public applications and inquiries into admin records", () => {
    let s = seed();
    s = transact(s, {
      type: "publicApply",
      data: {
        name: "New applicant",
        dob: "2015-01-01",
        className: "VI",
        guardian: "Demo guardian",
        phone: "01700000000",
        status: "Selected",
      },
    });
    expect(s.tables.applications[0].status).toBe("Submitted");
    s = transact(s, {
      type: "publicInquiry",
      data: {
        name: "Inquiry",
        className: "VI",
        guardian: "Parent",
        phone: "01700000000",
      },
    });
    expect(s.tables.inquiries[0].source).toBe("Website");
  });
  it("promotes while preserving historical enrollment and avoiding duplicates", () => {
    const original = seed(),
      s = transact(original, {
        type: "promote",
        ids: ["ST-27001"],
        data: { session: "2028", className: "VII", section: "A" },
      });
    const history = s.tables.enrollments.filter(
      (e) => e.studentId === "ST-27001",
    );
    expect(history).toHaveLength(2);
    expect(history.find((e) => e.session === "2027")?.status).toBe("Promoted");
    expect(s.tables.attendance.length).toBe(original.tables.attendance.length);
    expect(() =>
      transact(s, {
        type: "promote",
        ids: ["ST-27001"],
        data: { session: "2028", className: "VII", section: "A" },
      }),
    ).toThrow(/already/);
  });
  it("rolls back an entire invalid spreadsheet import", () => {
    const s = seed();
    expect(() =>
      transact(s, {
        type: "import",
        collection: "students",
        data: {
          records: JSON.stringify([
            { name: "Valid", guardianId: "G1" },
            { name: "Invalid" },
          ]),
        },
      }),
    ).toThrow(/guardian/);
    expect(s.tables.students).toHaveLength(300);
  });
});
describe("Attendance and learning", () => {
  it("updates attendance without duplicate alerts", () => {
    let s = seed();
    const cmd: Command = {
      type: "attendance",
      data: { studentId: "ST-27001", date: s.demoDate, status: "Absent" },
    };
    s = transact(s, cmd);
    const count = s.tables.attendance.length;
    s = transact(s, cmd);
    expect(s.tables.attendance.length).toBe(count);
    expect(
      s.tables.notifications.filter((n) => n.studentId === "ST-27001"),
    ).toHaveLength(1);
  });
  it("keeps unmarked students distinct from absence", () => {
    const s = seed();
    expect(
      s.tables.attendance.filter((a) => a.date === s.demoDate).length,
    ).toBeLessThan(300);
    expect(s.tables.notifications).toHaveLength(0);
  });
  it("publishes homework and accepts one student submission", () => {
    let s = transact(seed(), {
      type: "save",
      collection: "homework",
      data: {
        name: "New task",
        className: "VI",
        section: "A",
        subject: "Mathematics",
        employeeId: "EMP-1",
        dueDate: "2027-12-10",
        status: "Published",
      },
    });
    const id = s.tables.homework[0].id;
    expect(s.tables.notifications.some((n) => n.sourceId === id)).toBe(true);
    s = transact(s, { type: "context", data: { role: "Student" } });
    s = transact(s, {
      type: "portalSubmit",
      data: { homeworkId: id, answer: "My completed work" },
    });
    expect(s.tables.submissions[0].studentId).toBe("ST-27001");
    expect(() =>
      transact(s, {
        type: "portalSubmit",
        data: { homeworkId: id, answer: "Duplicate" },
      }),
    ).toThrow(/already/);
  });
  it("rejects timetable overlaps", () => {
    const s = seed();
    expect(() =>
      transact(s, {
        type: "save",
        collection: "routines",
        data: {
          name: "Clash",
          className: "VI",
          section: "A",
          employeeId: "EMP-1",
          day: "Sunday",
          start: "09:15",
          end: "10:00",
          subject: "Science",
        },
      }),
    ).toThrow(/overlaps/);
  });
});
describe("Finance invariants", () => {
  it.each(["Pending", "Failed"])(
    "does not post %s payment attempts",
    (status) => {
      const initial = seed(),
        s = transact(initial, {
          type: "pay",
          data: {
            invoiceId: "INV-ST-27001",
            amount: 100000,
            method: "bKash",
            status,
            requestId: `TEST-${status}`,
          },
        });
      expect(balance(s, find(s, "invoices", "INV-ST-27001")!)).toBe(250000);
      expect(s.tables.journals).toHaveLength(initial.tables.journals.length);
    },
  );
  it("collects partial payments, refunds and preserves journal history", () => {
    let s = transact(seed(), {
      type: "pay",
      data: {
        invoiceId: "INV-ST-27001",
        amount: 100000,
        method: "Cash",
        status: "Successful",
        requestId: "TEST-PAY",
      },
    });
    expect(balance(s, find(s, "invoices", "INV-ST-27001")!)).toBe(150000);
    s = transact(s, { type: "refund", id: "TEST-PAY" });
    expect(balance(s, find(s, "invoices", "INV-ST-27001")!)).toBe(250000);
    expect(s.tables.journals.some((j) => j.sourceId === "REF-TEST-PAY")).toBe(
      true,
    );
    expect(() => transact(s, { type: "refund", id: "TEST-PAY" })).toThrow(
      /already/,
    );
  });
  it("rejects overpayment and duplicate request IDs", () => {
    const s = seed();
    expect(() =>
      transact(s, {
        type: "pay",
        data: { invoiceId: "INV-ST-27001", amount: 300000, method: "Cash" },
      }),
    ).toThrow(/balance/);
    const next = transact(s, {
      type: "pay",
      data: {
        invoiceId: "INV-ST-27001",
        amount: 100,
        method: "Cash",
        requestId: "DUP",
      },
    });
    expect(() =>
      transact(next, {
        type: "pay",
        data: {
          invoiceId: "INV-ST-27001",
          amount: 100,
          method: "Cash",
          requestId: "DUP",
        },
      }),
    ).toThrow(/already/);
  });
  it("applies waivers and fines to balances", () => {
    let s = transact(seed(), {
      type: "save",
      collection: "adjustments",
      data: {
        name: "Concession",
        studentId: "ST-27001",
        amount: 50000,
        kind: "Waiver",
      },
    });
    expect(balance(s, find(s, "invoices", "INV-ST-27001")!)).toBe(200000);
    s = transact(s, {
      type: "save",
      collection: "adjustments",
      data: {
        name: "Late fee",
        studentId: "ST-27001",
        amount: 10000,
        kind: "Fine",
      },
    });
    expect(balance(s, find(s, "invoices", "INV-ST-27001")!)).toBe(210000);
  });
  it("allocates each configured fee once per student and session", () => {
    let s = transact(seed(), { type: "allocateFees", id: "FS0" });
    const count = s.tables.invoices.length;
    s = transact(s, { type: "allocateFees", id: "FS0" });
    expect(s.tables.invoices).toHaveLength(count);
  });
  it("generates and pays payroll once with correct components", () => {
    let s = transact(seed(), { type: "payrollGenerate" });
    expect(s.tables.payroll).toHaveLength(15);
    s = transact(s, { type: "payrollGenerate" });
    expect(s.tables.payroll).toHaveLength(15);
    const p = s.tables.payroll[0];
    expect(p.amount).toBe(
      Number(p.salary) +
        Number(p.allowance) +
        Number(p.bonus) -
        Number(p.deduction),
    );
    s = transact(s, { type: "salaryPay", id: p.id });
    expect(find(s, "payroll", p.id)?.status).toBe("Paid");
    expect(() => transact(s, { type: "salaryPay", id: p.id })).toThrow();
  });
  it("balances journal debit and credit totals", () => {
    const totals = Object.values(accountTotals(seed()));
    expect(totals.reduce((n, r) => n + r.debit, 0)).toBe(
      totals.reduce((n, r) => n + r.credit, 0),
    );
  });
  it("protects workflow-generated financial entries", () => {
    const s = seed();
    expect(() =>
      transact(s, { type: "delete", collection: "journals", id: "J-OPEN" }),
    ).toThrow(/cannot/);
    expect(() =>
      transact(s, {
        type: "save",
        collection: "journals",
        id: "J-OPEN",
        data: { name: "Edit" },
      }),
    ).toThrow(/read-only/);
  });
});
describe("Assessments", () => {
  it("generates unique seats within room capacity", () => {
    let s = transact(seed(), { type: "generateSeats", id: "EX1" });
    expect(s.tables.seats).toHaveLength(30);
    s = transact(s, { type: "generateSeats", id: "EX1" });
    expect(s.tables.seats).toHaveLength(30);
    expect(new Set(s.tables.seats.map((r) => `${r.room}-${r.seat}`)).size).toBe(
      30,
    );
  });
  it("imports zero marks and enforces teacher subject assignments", () => {
    let s = transact(seed(), {
      type: "import",
      collection: "marks",
      data: {
        records: JSON.stringify([
          {
            studentId: "ST-27001",
            examId: "EX1",
            subject: "Mathematics",
            score: 0,
          },
        ]),
      },
    });
    expect(
      s.tables.marks.find(
        (r) => r.studentId === "ST-27001" && r.subject === "Mathematics",
      )?.score,
    ).toBe(0);
    s = transact(s, { type: "context", data: { role: "Teacher" } });
    expect(() =>
      transact(s, {
        type: "marks",
        data: {
          studentId: "ST-27001",
          examId: "EX1",
          subject: "English",
          score: 90,
        },
      }),
    ).toThrow(/not assigned/);
  });
  it("processes, approves and publishes linked report cards", () => {
    let s = transact(seed(), { type: "processResults", id: "EX1" });
    expect(s.tables.results).toHaveLength(30);
    expect(() => transact(s, { type: "publishResults", id: "EX1" })).toThrow(
      /Approve/,
    );
    s = transact(s, { type: "approveResults", id: "EX1" });
    s = transact(s, { type: "publishResults", id: "EX1" });
    expect(s.tables.results.every((r) => r.status === "Published")).toBe(true);
    expect(s.tables.notifications).toHaveLength(30);
    expect(() =>
      transact(s, {
        type: "marks",
        data: {
          examId: "EX1",
          studentId: "ST-27001",
          subject: "Mathematics",
          score: 90,
        },
      }),
    ).toThrow(/locked/);
  });
  it("blocks processing missing marks and out-of-range marks", () => {
    const s = seed();
    s.tables.marks.shift();
    expect(() => transact(s, { type: "processResults", id: "EX1" })).toThrow(
      /incomplete/,
    );
    expect(() =>
      transact(s, {
        type: "marks",
        data: {
          examId: "EX1",
          studentId: "ST-27001",
          subject: "Mathematics",
          score: 101,
        },
      }),
    ).toThrow(/between/);
  });
  it("scores MCQ answers and prevents a second submission", () => {
    const cmd: Command = {
      type: "attempt",
      id: "OE1",
      data: {
        studentId: "ST-27001",
        answers: JSON.stringify({ Q1: "B", Q2: "C", Q3: "B" }),
      },
    };
    const s = transact(seed(), cmd);
    expect(s.tables.examAttempts[0].score).toBe(100);
    expect(() => transact(s, cmd)).toThrow(/already/);
  });
});
describe("Operations and publishing", () => {
  it("issues and returns a book without changing total copies", () => {
    let s = seed();
    const start = available(s, "BK1");
    s = transact(s, {
      type: "save",
      collection: "bookIssues",
      data: {
        name: "Issue",
        studentId: "ST-27002",
        bookId: "BK1",
        dueDate: "2027-12-20",
      },
    });
    expect(available(s, "BK1")).toBe(start - 1);
    s = transact(s, { type: "returnBook", id: s.tables.bookIssues[0].id });
    expect(available(s, "BK1")).toBe(start);
  });
  it("blocks unavailable books and insufficient stock", () => {
    const s = seed();
    s.tables.books[0].copies = 1;
    expect(() =>
      transact(s, {
        type: "save",
        collection: "bookIssues",
        data: { name: "Issue", studentId: "ST-27002", bookId: "BK1" },
      }),
    ).toThrow(/issued/);
    expect(() =>
      transact(s, {
        type: "save",
        collection: "sales",
        data: { name: "Sale", itemId: "IT1", quantity: 9999 },
      }),
    ).toThrow(/stock/);
  });
  it("posts sale and return to stock and accounts", () => {
    let s = transact(seed(), {
      type: "save",
      collection: "sales",
      data: {
        name: "Book sale",
        itemId: "IT1",
        quantity: 2,
        studentId: "ST-27001",
      },
    });
    expect(stock(s, "IT1")).toBe(248);
    const sale = s.tables.sales[0];
    expect(sale.amount).toBe(12000);
    s = transact(s, { type: "returnSale", id: sale.id });
    expect(stock(s, "IT1")).toBe(250);
    expect(find(s, "sales", sale.id)?.status).toBe("Returned");
  });
  it("rejects occupied beds and duplicate service billing", () => {
    const s = seed();
    expect(() =>
      transact(s, {
        type: "save",
        collection: "hostelAllocations",
        data: {
          name: "Allocation",
          studentId: "ST-27002",
          roomId: "RM1",
          bed: 1,
        },
      }),
    ).toThrow(/occupied/);
    const next = transact(s, {
      type: "save",
      collection: "hostelAllocations",
      data: {
        name: "Allocation",
        studentId: "ST-27002",
        roomId: "RM1",
        bed: 2,
      },
    });
    expect(
      next.tables.invoices.filter(
        (i) => i.studentId === "ST-27002" && i.name === "Hostel service",
      ),
    ).toHaveLength(1);
    expect(() =>
      transact(next, {
        type: "save",
        collection: "hostelAllocations",
        data: {
          name: "Duplicate",
          studentId: "ST-27002",
          roomId: "RM2",
          bed: 2,
        },
      }),
    ).toThrow(/already/);
  });
  it("checks transport vehicle capacity", () => {
    const s = seed();
    s.tables.vehicles[0].capacity = 1;
    expect(() =>
      transact(s, {
        type: "save",
        collection: "transportAllocations",
        data: { name: "Allocation", studentId: "ST-27002", routeId: "RT1" },
      }),
    ).toThrow(/available/);
  });
  it("caps straight-line depreciation at cost less salvage", () => {
    const s = seed();
    expect(depreciation(s, { ...s.tables.assets[0], date: "2000-01-01" })).toBe(
      Number(s.tables.assets[0].cost) - Number(s.tables.assets[0].salvage),
    );
  });
  it("preserves published content while drafts change", () => {
    let s = transact(seed(), {
      type: "block",
      id: "BL1",
      data: { body: "Unpublished edit", status: "Draft" },
    });
    expect(find(s, "blocks", "BL1")?.publishedBody).not.toBe(
      "Unpublished edit",
    );
    s = transact(s, { type: "publishPage", id: "PG1" });
    expect(find(s, "blocks", "BL1")?.publishedBody).toBe("Unpublished edit");
  });
  it("parses CSV quoted commas, multiline values and escaped quotes", () => {
    expect(
      parseCSV('name,note\r\n"A, B","line 1\nline 2"\r\nC,"a ""quote"""'),
    ).toEqual([
      ["name", "note"],
      ["A, B", "line 1\nline 2"],
      ["C", 'a "quote"'],
    ]);
  });
});
