import { Entity, SchoolState } from "@/types/domain";
export const money = (amount: unknown) =>
  `৳${(Number(amount || 0) / 100).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;
export const dateLabel = (date: unknown) =>
  date
    ? new Date(
        `${String(date).slice(0, 10)}T12:00:00+06:00`,
      ).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Dhaka",
      })
    : "—";
export const find = (s: SchoolState, c: string, id: unknown) =>
  s.tables[c]?.find((r) => r.id === id);
export const enrollment = (
  s: SchoolState,
  id: string,
  session = s.context.session,
) =>
  s.tables.enrollments.find((e) => e.studentId === id && e.session === session);
export function netInvoice(i: Entity) {
  return Math.max(
    0,
    Number(i.amount) - Number(i.waiver || 0) + Number(i.fine || 0),
  );
}
export function paid(s: SchoolState, invoiceId: string) {
  return s.tables.payments
    .filter((p) => p.invoiceId === invoiceId && p.status === "Successful")
    .reduce((n, p) => n + Number(p.amount) - Number(p.refund || 0), 0);
}
export function balance(s: SchoolState, i: Entity) {
  return Math.max(0, netInvoice(i) - paid(s, i.id));
}
export function available(s: SchoolState, id: string) {
  const b = find(s, "books", id);
  return (
    Number(b?.copies || 0) -
    s.tables.bookIssues.filter((i) => i.bookId === id && i.status === "Issued")
      .length
  );
}
export function stock(s: SchoolState, id: string) {
  return (
    Number(find(s, "items", id)?.quantity || 0) +
    s.tables.stockMovements
      .filter((m) => m.itemId === id)
      .reduce(
        (n, m) =>
          n +
          Number(m.quantity) *
            (m.kind === "Distribution" || m.kind === "Sale" ? -1 : 1),
        0,
      )
  );
}
export function depreciation(s: SchoolState, a: Entity) {
  const years = Math.max(
    0,
    (new Date(s.demoDate).getTime() - new Date(String(a.date)).getTime()) /
      (365.25 * 86400000),
  );
  return Math.round(
    Math.min(
      Number(a.cost) - Number(a.salvage || 0),
      ((Number(a.cost) - Number(a.salvage || 0)) / Number(a.life || 1)) * years,
    ),
  );
}
const allAdmin = [
  "Super Admin",
  "School Owner",
  "Principal",
  "School Administrator",
];
const access: Record<string, string[]> = {
  "Academic Coordinator": [
    "academics",
    "students",
    "attendance",
    "routine",
    "learning",
    "exams",
    "online-exams",
    "reports",
  ],
  "Admission Officer": ["admissions", "students", "communication"],
  Teacher: [
    "teacher",
    "attendance",
    "routine",
    "learning",
    "exams",
    "online-exams",
    "communication",
  ],
  "Class Teacher": [
    "teacher",
    "students",
    "attendance",
    "routine",
    "learning",
    "exams",
    "communication",
  ],
  Accountant: ["fees", "accounting", "payroll", "reports"],
  Cashier: ["fees"],
  "HR Manager": ["hr", "payroll", "attendance"],
  Librarian: ["library"],
  "Store Manager": ["inventory", "assets"],
  "Transport Manager": ["transport"],
  "Hostel Manager": ["hostel"],
  Reception: ["admissions", "communication"],
  Student: ["student"],
  Parent: ["parent"],
  "Website Administrator": ["website", "communication", "documents"],
};
export function can(s: SchoolState, module: string, action = "view") {
  if (s.disabledModules.includes(module) && s.context.role !== "Super Admin")
    return false;
  const override = s.tables.permissionOverrides.find(
    (r) =>
      r.name === s.context.role && r.module === module && r.action === action,
  );
  if (override) return override.allowed === true;
  if (allAdmin.includes(s.context.role)) return true;
  if (module === "dashboard")
    return !["Student", "Parent", "Teacher", "Class Teacher"].includes(
      s.context.role,
    );
  if (action === "approve")
    return (
      [
        "Academic Coordinator",
        "HR Manager",
        "Store Manager",
        "Hostel Manager",
      ].includes(s.context.role) &&
      (access[s.context.role] || []).includes(module)
    );
  return (access[s.context.role] || []).includes(module);
}
const globalCollections = [
  "sessions",
  "grades",
  "settings",
  "accounts",
  "templates",
  "messageTemplates",
  "permissionOverrides",
  "users",
  "pages",
  "blocks",
  "menus",
  "branches",
  "feeCategories",
  "assetCategories",
  "categories",
  "questions",
];
export function scoped(s: SchoolState, c: string): Entity[] {
  let rows = s.tables[c] || [];
  if (!globalCollections.includes(c))
    rows = rows.filter(
      (r) =>
        (s.context.campus === "All campuses" ||
          r.campus === s.context.campus) &&
        (c === "students"
          ? Boolean(enrollment(s, r.id))
          : [
              "employees",
              "guardians",
              "books",
              "items",
              "vehicles",
              "routes",
              "rooms",
              "suppliers",
            ].includes(c) || r.session === s.context.session),
    );
  if (["Teacher", "Class Teacher"].includes(s.context.role)) {
    const assignments = s.tables.assignments.filter(
      (a) =>
        a.employeeId === s.context.employeeId &&
        a.session === s.context.session,
    );
    const ids = new Set(
      s.tables.enrollments
        .filter(
          (e) =>
            assignments.some(
              (a) =>
                a.className === e.className &&
                a.section === e.section &&
                a.campus === e.campus,
            ) && e.session === s.context.session,
        )
        .map((e) => e.studentId),
    );
    if (c === "students") rows = rows.filter((r) => ids.has(r.id));
    if (
      [
        "attendance",
        "marks",
        "submissions",
        "studentLeave",
        "results",
        "enrollments",
      ].includes(c)
    )
      rows = rows.filter((r) => ids.has(r.studentId));
    if (c === "guardians") {
      const guardianIds = new Set(
        s.tables.students
          .filter((st) => ids.has(st.id))
          .map((st) => st.guardianId),
      );
      rows = rows.filter((r) => guardianIds.has(r.id));
    }
    if (["routines", "homework", "lessons", "assignments", "diary"].includes(c))
      rows = rows.filter((r) => r.employeeId === s.context.employeeId);
  }
  return rows.map((r) =>
    c === "students"
      ? {
          ...r,
          ...Object.fromEntries(
            Object.entries(enrollment(s, r.id) || {}).filter(([k]) =>
              ["className", "section", "roll", "version", "shift"].includes(k),
            ),
          ),
        }
      : r,
  );
}
export function notify(
  s: SchoolState,
  trigger: string,
  studentId: string,
  body: string,
  sourceId: string,
) {
  const student = find(s, "students", studentId);
  const en = enrollment(s, studentId);
  if (!student) return;
  const rules = s.tables.automationRules.filter(
    (r) =>
      r.status === "Active" &&
      r.trigger === trigger &&
      (r.className === "All" || r.className === en?.className),
  );
  for (const rule of rules) {
    const id = `NT-${sourceId}-${rule.id}`;
    if (!find(s, "notifications", id))
      s.tables.notifications.unshift({
        id,
        name: trigger,
        body,
        studentId,
        guardianId: student.guardianId,
        sourceId,
        status: "Unread",
        campus: student.campus,
        session: s.context.session,
        date: s.demoDate,
        audience:
          rule.action === "Create principal summary" ? "Principal" : "Parents",
      });
  }
}
