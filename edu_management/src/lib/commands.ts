import { Command, Entity, SchoolState, Value } from "@/types/domain";
import { row } from "./seed";
import {
  available,
  balance,
  can,
  enrollment,
  find,
  netInvoice,
  notify,
  stock,
} from "./selectors";
import { modules } from "./modules";
const uid = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
function add(
  s: SchoolState,
  c: string,
  name: string,
  data: Record<string, Value> = {},
) {
  const r = row(uid(c.toUpperCase()), name, {
    campus:
      s.context.campus === "All campuses" ? "Main Campus" : s.context.campus,
    session: s.context.session,
    date: s.demoDate,
    ...data,
  });
  (s.tables[c] ||= []).unshift(r);
  return r;
}
function post(
  s: SchoolState,
  name: string,
  amount: number,
  debit: string,
  credit: string,
  sourceId: string,
  campus?: Value,
) {
  assert(Number.isInteger(amount) && amount > 0, "Enter a positive amount.");
  assert(debit !== credit, "Debit and credit accounts must differ.");
  return add(s, "journals", name, {
    amount,
    debit,
    credit,
    sourceId,
    ...(campus ? { campus } : {}),
    status: "Posted",
  });
}
function invoice(
  s: SchoolState,
  student: Entity,
  name: string,
  amount: number,
  sourceId: string,
) {
  if (
    s.tables.invoices.some(
      (i) => i.sourceId === sourceId && i.studentId === student.id,
    )
  )
    return;
  add(s, "invoices", name, {
    studentId: student.id,
    amount,
    waiver: 0,
    fine: 0,
    dueDate: "2027-12-10",
    sourceId,
    campus: student.campus,
    status: "Unpaid",
  });
}
function permitted(s: SchoolState, module: string, action = "create") {
  assert(
    can(s, module, action),
    "Your current role does not have permission for this action.",
  );
}
function save(
  s: SchoolState,
  c: string,
  data: Record<string, Value>,
  id?: string,
  publicApply = false,
) {
  const owner = modules.find((m) =>
    m.sections.some((sec) => sec.collection === c),
  );
  if (owner && !publicApply) permitted(s, owner.id, id ? "edit" : "create");
  const old = id ? find(s, c, id) : undefined,
    previousStatus = old?.status;
  if (id) assert(old, "The record was not found.");
  if (
    c === "activity" ||
    c === "payments" ||
    c === "marks" ||
    c === "results" ||
    c === "payroll"
  )
    throw new Error("Use this record’s dedicated workflow.");
  if (c === "staffAttendance" && !data.name)
    data = {
      ...data,
      name: find(s, "employees", data.employeeId)?.name || "Staff attendance",
    };
  const candidate = { ...old, ...data };
  assert(String(candidate.name || "").trim(), "A name or title is required.");
  for (const field of owner?.sections
    .filter((sec) => sec.collection === c)
    .flatMap((sec) => sec.fields) || []) {
    const value = candidate[field.key];
    if (field.source && value)
      assert(
        find(s, field.source, value),
        `Choose a valid ${field.label.toLowerCase()}.`,
      );
    if (field.type === "number" && value !== undefined && value !== "") {
      if (field.min !== undefined)
        assert(
          Number(value) >= field.min,
          `${field.label} must be at least ${field.min}.`,
        );
      if (field.max !== undefined)
        assert(
          Number(value) <= field.max,
          `${field.label} must not exceed ${field.max}.`,
        );
    }
  }
  if (c === "assets")
    assert(
      Number(candidate.salvage || 0) <= Number(candidate.cost),
      "Residual value cannot exceed acquisition cost.",
    );
  for (const [k, v] of Object.entries(candidate)) {
    if (typeof v === "number")
      assert(
        Number.isFinite(v) && v >= 0,
        `${k} must be a non-negative number.`,
      );
  }
  if (c === "students")
    assert(
      candidate.guardianId,
      "Select a guardian before registering a student.",
    );
  if (c === "applications")
    assert(
      candidate.guardian &&
        candidate.phone &&
        candidate.className &&
        candidate.dob,
      "Complete student, date of birth, class and guardian details.",
    );
  if (c === "grades") {
    assert(
      Number(candidate.minimum) <= Number(candidate.maximum),
      "Minimum grade percentage cannot exceed maximum.",
    );
    assert(
      !s.tables.grades.some(
        (g) =>
          g.id !== id &&
          Number(candidate.minimum) <= Number(g.maximum) &&
          Number(candidate.maximum) >= Number(g.minimum),
      ),
      "Grade bands cannot overlap.",
    );
  }
  if (c === "routines") {
    assert(
      candidate.start && candidate.end && candidate.start < candidate.end,
      "End time must be after start time.",
    );
    assert(
      !s.tables.routines.some(
        (r) =>
          r.id !== id &&
          r.session === s.context.session &&
          r.day === candidate.day &&
          String(r.start) < String(candidate.end) &&
          String(r.end) > String(candidate.start) &&
          (r.employeeId === candidate.employeeId ||
            (r.campus === (candidate.campus || s.context.campus) &&
              r.className === candidate.className &&
              r.section === candidate.section)),
      ),
      "This period overlaps an existing teacher or class allocation.",
    );
  }
  if (c === "journals") {
    assert(!old?.sourceId, "Workflow-generated journal entries are read-only.");
    assert(
      candidate.debit !== candidate.credit,
      "Debit and credit accounts must differ.",
    );
    assert(Number(candidate.amount) > 0, "Enter a positive journal amount.");
  }
  if (
    [
      "bookIssues",
      "stockMovements",
      "sales",
      "transportAllocations",
      "hostelAllocations",
      "adjustments",
      "expenses",
      "assets",
    ].includes(c)
  )
    assert(
      !old,
      "Posted resource and financial records are immutable. Use the return, refund, or replacement workflow.",
    );
  if (c === "libraryMembers" || c === "bookIssues")
    assert(
      candidate.studentId || candidate.employeeId,
      "Choose a student or an employee member.",
    );
  if (c === "bookIssues")
    assert(
      available(s, String(candidate.bookId)) > 0,
      "All copies of this book are currently issued.",
    );
  if (c === "books")
    assert(
      Number(candidate.copies) >=
        s.tables.bookIssues.filter(
          (i) => i.bookId === id && i.status === "Issued",
        ).length,
      "Copies cannot be below active loans.",
    );
  if (c === "items" && old)
    assert(
      Number(candidate.quantity) >= Number(old.quantity),
      "Use stock movements to reduce stock; opening stock cannot be reduced after creation.",
    );
  if (["stockMovements", "sales"].includes(c)) {
    assert(
      Number.isInteger(Number(candidate.quantity)) &&
        Number(candidate.quantity) > 0,
      "Quantity must be a positive whole number.",
    );
    if (c === "sales" || candidate.kind === "Distribution")
      assert(
        stock(s, String(candidate.itemId)) >= Number(candidate.quantity),
        "Insufficient stock for this quantity.",
      );
  }
  if (c === "transportAllocations") {
    const route = find(s, "routes", candidate.routeId);
    assert(route, "Select a route.");
    const vehicle = find(s, "vehicles", route.vehicleId);
    assert(vehicle, "Route has no vehicle.");
    assert(
      !s.tables.transportAllocations.some(
        (r) =>
          r.studentId === candidate.studentId &&
          r.session === s.context.session,
      ),
      "Student already has a transport allocation.",
    );
    assert(
      s.tables.transportAllocations.filter(
        (r) => find(s, "routes", r.routeId)?.vehicleId === vehicle.id,
      ).length < Number(vehicle.capacity),
      "This vehicle has no available seats.",
    );
  }
  if (c === "hostelAllocations") {
    const room = find(s, "rooms", candidate.roomId);
    assert(room, "Select a room.");
    assert(
      Number.isInteger(Number(candidate.bed)) &&
        Number(candidate.bed) >= 1 &&
        Number(candidate.bed) <= Number(room.capacity),
      "Choose a valid bed number.",
    );
    assert(
      !s.tables.hostelAllocations.some(
        (r) => r.roomId === candidate.roomId && r.bed === Number(candidate.bed),
      ),
      "This bed is occupied.",
    );
    assert(
      !s.tables.hostelAllocations.some(
        (r) =>
          r.studentId === candidate.studentId &&
          r.session === s.context.session,
      ),
      "Student already has a hostel bed.",
    );
  }
  if (c === "homework" && candidate.status === "Published")
    assert(
      candidate.className && candidate.section && candidate.dueDate,
      "Choose class, section and due date before publication.",
    );
  if (c === "submissions")
    assert(
      !s.tables.submissions.some(
        (r) =>
          r.id !== id &&
          r.homeworkId === candidate.homeworkId &&
          r.studentId === candidate.studentId,
      ),
      "This student has already submitted this assignment.",
    );
  if (
    ["studentLeave", "employeeLeave"].includes(c) &&
    ["Approved", "Rejected"].includes(String(candidate.status))
  )
    permitted(s, c === "studentLeave" ? "attendance" : "hr", "approve");
  const record = old
    ? Object.assign(old, data)
    : add(s, c, String(data.name), data);
  if (c === "admissionTests") {
    const application = find(s, "applications", record.applicationId);
    if (application) application.score = record.score;
  }
  if (publicApply) record.status = "Submitted";
  if (c === "pages" && record.status === "Published") {
    record.publishedBody = record.body || "";
    record.publishedName = record.name;
  }
  if (c === "students" && !old) {
    const className = String(data.className || "VI"),
      section = String(data.section || "A");
    const roll =
      1 +
      Math.max(
        0,
        ...s.tables.enrollments
          .filter(
            (e) =>
              e.className === className &&
              e.section === section &&
              e.campus === record.campus &&
              e.session === s.context.session,
          )
          .map((e) => Number(e.roll)),
      );
    add(s, "enrollments", record.name, {
      studentId: record.id,
      className,
      section,
      roll,
      campus: record.campus,
    });
    const fee = s.tables.feeStructure.find((f) => f.className === className);
    if (fee)
      invoice(s, record, fee.name, Number(fee.amount), `REG-${record.id}`);
  }
  if (c === "bookIssues") {
    record.status = "Issued";
    record.name = find(s, "books", record.bookId)?.name || record.name;
  }
  if (c === "expenses") {
    post(
      s,
      record.name,
      Number(record.amount),
      record.kind === "Income" ? "Bank" : "Operating Expense",
      record.kind === "Income" ? "Fee Income" : "Bank",
      record.id,
    );
    record.status = "Posted";
  }
  if (c === "sales") {
    const item = find(s, "items", record.itemId)!;
    record.amount = Number(item.price) * Number(record.quantity);
    record.cost = Number(item.cost) * Number(record.quantity);
    record.status = "Completed";
    add(s, "stockMovements", `Sale · ${item.name}`, {
      itemId: item.id,
      quantity: record.quantity,
      kind: "Sale",
      sourceId: record.id,
    });
    post(
      s,
      record.name,
      Number(record.amount),
      "Cash",
      "Store Income",
      record.id,
    );
    if (Number(record.cost) > 0)
      post(
        s,
        "Cost of goods sold",
        Number(record.cost),
        "Cost of Sales",
        "Inventory",
        record.id,
      );
  }
  if (c === "stockMovements" && record.kind === "Receipt") {
    const cost =
      Number(find(s, "items", record.itemId)?.cost || 0) *
      Number(record.quantity);
    if (cost) post(s, record.name, cost, "Inventory", "Bank", record.id);
  }
  if (c === "assets" && Number(record.cost) > 0)
    post(
      s,
      record.name,
      Number(record.cost),
      "Fixed Assets",
      "Bank",
      record.id,
    );
  if (c === "transportAllocations" || c === "hostelAllocations") {
    const st = find(s, "students", record.studentId)!;
    assert(st, "Select an existing student.");
    const resource = find(
      s,
      c === "transportAllocations" ? "routes" : "rooms",
      record.routeId || record.roomId,
    )!;
    invoice(
      s,
      st,
      c === "transportAllocations" ? "Transport service" : "Hostel service",
      Number(resource.amount),
      record.id,
    );
  }
  if (c === "adjustments") {
    const inv = s.tables.invoices.find(
      (i) => i.studentId === record.studentId && balance(s, i) > 0,
    );
    assert(inv, "No outstanding invoice for this student.");
    assert(
      record.kind !== "Waiver" || Number(record.amount) <= balance(s, inv),
      "Waiver exceeds the outstanding balance.",
    );
    const key = record.kind === "Waiver" ? "waiver" : "fine";
    inv[key] = Number(inv[key] || 0) + Number(record.amount);
    record.invoiceId = inv.id;
  }
  if (
    c === "homework" &&
    record.status === "Published" &&
    previousStatus !== "Published"
  )
    s.tables.enrollments
      .filter(
        (e) =>
          e.className === record.className &&
          e.section === record.section &&
          e.campus === record.campus &&
          e.session === record.session,
      )
      .forEach((e) =>
        notify(
          s,
          "Homework published",
          String(e.studentId),
          record.name,
          record.id,
        ),
      );
  return record;
}
export function applyCommand(s: SchoolState, cmd: Command): void {
  const d = cmd.data || {},
    id = cmd.id || "",
    c = cmd.collection || "";
  if (cmd.type === "publicInquiry") {
    assert(
      d.name && d.guardian && d.phone && d.className,
      "Complete the inquiry details.",
    );
    add(s, "inquiries", String(d.name), {
      ...d,
      source: "Website",
      status: "New",
    });
    return;
  }
  if (cmd.type === "generateSeats") {
    permitted(s, "exams");
    const exam = find(s, "exams", id);
    assert(exam, "Select an examination.");
    const students = s.tables.enrollments.filter(
      (e) =>
        e.className === exam.className &&
        e.session === s.context.session &&
        (s.context.campus === "All campuses" || e.campus === s.context.campus),
    );
    const roomMap = new Map<string, Entity>();
    s.tables.examSchedule
      .filter((r) => r.examId === id)
      .forEach((r) => roomMap.set(String(r.room), r));
    const rooms = [...roomMap.values()];
    assert(
      rooms.reduce((n, r) => n + Number(r.capacity || 0), 0) >= students.length,
      "Configured examination rooms do not have enough seats.",
    );
    s.tables.seats = (s.tables.seats || []).filter(
      (r) =>
        r.examId !== id || !students.some((e) => e.studentId === r.studentId),
    );
    let index = 0;
    rooms.forEach((room) => {
      for (
        let seat = 1;
        seat <= Number(room.capacity) && index < students.length;
        seat++
      ) {
        const en = students[index++];
        add(s, "seats", en.name, {
          studentId: en.studentId,
          examId: id,
          room: room.room,
          seat,
          className: en.className,
          section: en.section,
          roll: en.roll,
          campus: en.campus,
        });
      }
    });
    return;
  }
  if (cmd.type === "import") {
    const records = JSON.parse(String(d.records)) as Record<string, Value>[];
    assert(
      Array.isArray(records) && records.length > 0 && records.length <= 1000,
      "Import between 1 and 1,000 records at a time.",
    );
    records.forEach((record) =>
      c === "marks"
        ? applyCommand(s, { type: "marks", data: record })
        : save(s, c, record),
    );
    add(s, "activity", `Imported ${records.length} ${c}`, {
      actor: s.context.role,
      date: s.demoDate,
    });
    return;
  }
  if (cmd.type === "attendanceBatch" || cmd.type === "marksBatch") {
    const records = JSON.parse(String(d.records)) as Record<string, Value>[];
    records.forEach((data) =>
      applyCommand(s, {
        type: cmd.type === "attendanceBatch" ? "attendance" : "marks",
        data,
      }),
    );
    return;
  }
  if (cmd.type === "portalSubmit") {
    const hw = find(s, "homework", d.homeworkId),
      st = find(s, "students", s.context.studentId),
      en = enrollment(s, s.context.studentId);
    assert(
      hw &&
        st &&
        hw.status === "Published" &&
        hw.className === en?.className &&
        hw.section === en?.section &&
        hw.campus === st.campus,
      "Assignment is unavailable for this student.",
    );
    assert(
      !s.tables.submissions.some(
        (r) => r.studentId === st.id && r.homeworkId === hw.id,
      ),
      "You have already submitted this assignment.",
    );
    assert(d.answer || d.attachment, "Add an answer or attachment.");
    add(s, "submissions", hw.name, {
      ...d,
      studentId: st.id,
      campus: st.campus,
      status: "Submitted",
    });
    return;
  }
  if (cmd.type === "portalLeave") {
    const st = find(s, "students", d.studentId);
    assert(
      st &&
        (s.context.role === "Parent"
          ? st.guardianId === s.context.guardianId
          : st.id === s.context.studentId),
      "Choose your own child.",
    );
    add(s, "studentLeave", String(d.name), {
      ...d,
      campus: st.campus,
      status: "Pending",
    });
    return;
  }
  if (cmd.type === "portalChat") {
    const st = find(s, "students", d.studentId);
    assert(
      st && st.guardianId === s.context.guardianId,
      "Choose your own child.",
    );
    assert(d.body, "Write a message first.");
    add(
      s,
      "chats",
      `Message from ${find(s, "guardians", st.guardianId)?.name}`,
      { ...d, campus: st.campus, author: "Parent" },
    );
    return;
  }
  if (cmd.type === "teacherLeave") {
    assert(
      ["Teacher", "Class Teacher", "Super Admin"].includes(s.context.role),
      "Switch to a teacher identity.",
    );
    add(s, "employeeLeave", String(d.name), {
      ...d,
      employeeId: s.context.employeeId,
      status: "Pending",
    });
    return;
  }
  if (cmd.type === "reorderBlocks") {
    permitted(s, "website");
    const ids = JSON.parse(String(d.ids)) as string[];
    ids.forEach((blockId, i) => {
      const block = find(s, "blocks", blockId);
      if (block && block.pageId === id) {
        block.order = i;
        block.status = "Draft";
      }
    });
    return;
  }
  if (cmd.type === "remind") {
    permitted(s, "fees");
    const inv = find(s, "invoices", id);
    assert(inv && balance(s, inv) > 0, "No outstanding balance.");
    const st = find(s, "students", inv.studentId)!;
    add(s, "notifications", "Fee reminder", {
      studentId: st.id,
      guardianId: st.guardianId,
      body: `${inv.name}: ৳${balance(s, inv) / 100} outstanding.`,
      audience: "Parents",
      status: "Unread",
      campus: st.campus,
    });
    add(s, "messages", `Fee reminder · ${st.name}`, {
      studentId: st.id,
      channel: "SMS",
      body: `Outstanding fee: ৳${balance(s, inv) / 100}`,
      status: "Queued",
      campus: st.campus,
    });
    return;
  }
  if (cmd.type === "approveRequisition") {
    permitted(s, "inventory", "approve");
    const req = find(s, "requisitions", id);
    assert(
      req && req.status === "Pending",
      "This requisition is no longer pending.",
    );
    assert(
      stock(s, String(req.itemId)) >= Number(req.quantity),
      "Insufficient stock.",
    );
    add(s, "stockMovements", req.name, {
      itemId: req.itemId,
      quantity: req.quantity,
      kind: "Distribution",
      sourceId: id,
    });
    req.status = "Approved";
    return;
  }
  if (cmd.type === "allocateFees") {
    permitted(s, "fees");
    const fee = find(s, "feeStructure", id);
    assert(fee, "Select a fee structure.");
    s.tables.enrollments
      .filter(
        (e) =>
          e.className === fee.className &&
          e.session === s.context.session &&
          (s.context.campus === "All campuses" ||
            e.campus === s.context.campus),
      )
      .forEach((e) => {
        const st = find(s, "students", e.studentId);
        if (st)
          invoice(
            s,
            st,
            fee.name,
            Number(fee.amount),
            `${id}-${s.context.session}`,
          );
      });
    return;
  }
  if (cmd.type === "context") {
    Object.assign(s.context, d);
    return;
  }
  if (cmd.type === "school") {
    permitted(s, "administration");
    assert(
      !d.primary || /^#[0-9a-f]{6}$/i.test(String(d.primary)),
      "Use a six-digit hexadecimal brand color, such as #486ab8.",
    );
    Object.assign(s.school, d);
    return;
  }
  if (cmd.type === "toggleModule") {
    permitted(s, "administration");
    s.disabledModules = s.disabledModules.includes(id)
      ? s.disabledModules.filter((m) => m !== id)
      : [...s.disabledModules, id];
    return;
  }
  if (cmd.type === "permission") {
    permitted(s, "administration");
    const existing = s.tables.permissionOverrides.find(
      (r) =>
        r.name === d.role && r.module === d.module && r.action === d.action,
    );
    if (existing) existing.allowed = d.allowed;
    else add(s, "permissionOverrides", String(d.role), d);
    return;
  }
  if (cmd.type === "save" || cmd.type === "publicApply")
    save(
      s,
      c || "applications",
      d,
      id || undefined,
      cmd.type === "publicApply",
    );
  else if (cmd.type === "delete") {
    const owner = modules.find((m) =>
      m.sections.some((sec) => sec.collection === c),
    );
    if (owner) permitted(s, owner.id, "edit");
    assert(
      ![
        "payments",
        "journals",
        "enrollments",
        "activity",
        "payroll",
        "sales",
        "stockMovements",
        "assets",
        "adjustments",
      ].includes(c),
      "Financial and historical records cannot be deleted.",
    );
    const refs = Object.entries(s.tables).some(
      ([key, rows]) =>
        key !== "activity" &&
        key !== c &&
        rows.some((r) =>
          Object.entries(r).some(([k, v]) => k.endsWith("Id") && v === id),
        ),
    );
    assert(
      !refs,
      "This record is linked to other records and cannot be deleted.",
    );
    s.tables[c] = s.tables[c].filter((r) => r.id !== id);
  } else if (cmd.type === "enroll") {
    permitted(s, "admissions");
    const a = find(s, "applications", id);
    assert(a, "Application not found.");
    assert(a.status === "Selected", "Select the applicant before enrollment.");
    assert(!a.studentId, "Applicant is already enrolled.");
    const guardian =
      s.tables.guardians.find((g) => g.phone === a.phone) ||
      add(s, "guardians", String(a.guardian), {
        phone: a.phone,
        email: a.email || "",
        campus: a.campus,
        relationship: "Guardian",
      });
    const st = add(s, "students", a.name, {
      guardianId: guardian.id,
      gender: a.gender || "",
      dob: a.dob || "",
      phone: a.phone,
      campus: a.campus,
    });
    const roll =
      1 +
      Math.max(
        0,
        ...s.tables.enrollments
          .filter(
            (e) =>
              e.className === a.className &&
              e.section === a.section &&
              e.session === a.session &&
              e.campus === a.campus,
          )
          .map((e) => Number(e.roll)),
      );
    add(s, "enrollments", st.name, {
      studentId: st.id,
      className: a.className,
      section: a.section || "A",
      version: a.version || "Bangla",
      roll,
      campus: a.campus,
    });
    invoice(s, st, "Admission fee", 200000, id);
    const fee = s.tables.feeStructure.find((f) => f.className === a.className);
    if (fee) invoice(s, st, fee.name, Number(fee.amount), `TUITION-${id}`);
    a.status = "Enrolled";
    a.studentId = st.id;
    s.context.studentId = st.id;
    s.context.guardianId = guardian.id;
  } else if (cmd.type === "attendance") {
    permitted(s, "attendance");
    const student = find(s, "students", d.studentId);
    assert(student, "Student not found.");
    if (["Teacher", "Class Teacher"].includes(s.context.role)) {
      const en = enrollment(s, student.id);
      assert(
        s.tables.assignments.some(
          (a) =>
            a.employeeId === s.context.employeeId &&
            a.className === en?.className &&
            a.section === en?.section &&
            a.campus === en?.campus,
        ),
        "This student is outside your assigned classes.",
      );
    }
    assert(
      ["Present", "Absent", "Late", "Leave"].includes(String(d.status)),
      "Choose an attendance status.",
    );
    const existing = s.tables.attendance.find(
      (r) =>
        r.studentId === d.studentId &&
        r.date === d.date &&
        r.session === s.context.session,
    );
    const record = existing
      ? Object.assign(existing, d)
      : add(s, "attendance", student.name, { ...d, campus: student.campus });
    if (record.status === "Absent")
      notify(
        s,
        "Student absent",
        student.id,
        `${student.name} was marked absent on ${d.date}.`,
        record.id,
      );
  } else if (cmd.type === "pay") {
    if (!["Parent", "Student"].includes(s.context.role)) permitted(s, "fees");
    const inv = find(s, "invoices", d.invoiceId);
    assert(inv, "Select an invoice.");
    const st = find(s, "students", inv.studentId)!;
    if (s.context.role === "Parent")
      assert(
        st.guardianId === s.context.guardianId,
        "Invoice does not belong to your child.",
      );
    if (s.context.role === "Student")
      assert(st.id === s.context.studentId, "Invoice does not belong to you.");
    assert(
      !find(s, "payments", String(d.requestId)),
      "This payment has already been recorded.",
    );
    const amount = Number(d.amount);
    assert(
      Number.isInteger(amount) && amount > 0 && amount <= balance(s, inv),
      "Payment must be positive and cannot exceed the outstanding balance.",
    );
    const payment = add(s, "payments", `Receipt · ${st.name}`, {
      ...d,
      studentId: inv.studentId,
      campus: inv.campus,
      amount,
      status: d.status || "Successful",
      refund: 0,
    });
    payment.id = String(d.requestId || payment.id);
    if (payment.status === "Successful") {
      post(
        s,
        "Fee collection",
        amount,
        d.method === "Cash" ? "Cash" : "Bank",
        "Fee Income",
        payment.id,
        inv.campus,
      );
      notify(
        s,
        "Payment successful",
        String(inv.studentId),
        `A payment of ৳${amount / 100} was recorded. Receipt ${payment.id}.`,
        payment.id,
      );
    } else payment.name = `${payment.status} payment attempt`;
  } else if (cmd.type === "refund") {
    permitted(s, "fees");
    const p = find(s, "payments", id);
    assert(
      p && p.status === "Successful",
      "Only successful payments can be refunded.",
    );
    assert(!p.refund, "This payment has already been refunded.");
    p.refund = p.amount;
    post(
      s,
      "Fee refund",
      Number(p.amount),
      "Fee Income",
      p.method === "Cash" ? "Cash" : "Bank",
      `REF-${id}`,
      p.campus,
    );
    add(s, "refunds", `Refund · ${p.name}`, {
      paymentId: p.id,
      amount: p.amount,
      campus: p.campus,
    });
  } else if (cmd.type === "payrollGenerate") {
    permitted(s, "payroll");
    for (const e of s.tables.employees.filter(
      (e) =>
        e.campus === s.context.campus || s.context.campus === "All campuses",
    )) {
      if (
        s.tables.payroll.some(
          (p) => p.employeeId === e.id && p.month === "2027-12",
        )
      )
        continue;
      const base = s.tables.salaryStructure.find((r) => r.employeeId === e.id);
      const components = s.tables.salaryComponents.filter(
        (r) => r.employeeId === e.id,
      );
      const salary = Number(base?.salary || e.salary),
        allowance =
          Number(base?.allowance || 0) +
          components
            .filter((r) => r.kind === "Allowance")
            .reduce((n, r) => n + Number(r.amount), 0),
        bonus =
          Number(base?.bonus || 0) +
          components
            .filter((r) => r.kind === "Bonus")
            .reduce((n, r) => n + Number(r.amount), 0),
        deduction =
          Number(base?.deduction || 0) +
          components
            .filter((r) => r.kind === "Deduction")
            .reduce((n, r) => n + Number(r.amount), 0);
      assert(
        salary + allowance + bonus >= deduction,
        "Deductions exceed gross salary.",
      );
      add(s, "payroll", e.name, {
        employeeId: e.id,
        salary,
        allowance,
        bonus,
        deduction,
        amount: salary + allowance + bonus - deduction,
        month: "2027-12",
        campus: e.campus,
        status: "Processed",
      });
    }
  } else if (cmd.type === "salaryPay") {
    permitted(s, "payroll");
    const p = find(s, "payroll", id);
    assert(
      p && p.status === "Processed",
      "Only an unpaid, processed salary can be paid.",
    );
    post(
      s,
      `Salary · ${p.name}`,
      Number(p.amount),
      "Salary Expense",
      "Bank",
      id,
      p.campus,
    );
    p.status = "Paid";
  } else if (cmd.type === "marks") {
    permitted(s, "exams");
    const exam = find(s, "exams", d.examId);
    assert(exam, "Select an examination.");
    const studentEnrollment = enrollment(s, String(d.studentId));
    assert(
      studentEnrollment && studentEnrollment.className === exam.className,
      "Student is not enrolled in this examination’s class.",
    );
    assert(
      s.tables.subjects.some(
        (sub) => sub.className === exam.className && sub.name === d.subject,
      ),
      "Subject is not configured for this examination’s class.",
    );
    if (["Teacher", "Class Teacher"].includes(s.context.role))
      assert(
        s.tables.assignments.some(
          (a) =>
            a.employeeId === s.context.employeeId &&
            a.className === studentEnrollment.className &&
            a.section === studentEnrollment.section &&
            a.campus === studentEnrollment.campus &&
            a.subject === d.subject,
        ),
        "You are not assigned this subject and section.",
      );
    assert(
      !s.tables.results.some(
        (r) => r.examId === exam.id && r.status === "Published",
      ),
      "Published examination marks are locked.",
    );
    assert(
      Number(d.score) >= 0 && Number(d.score) <= Number(exam.maxMarks),
      `Marks must be between 0 and ${exam.maxMarks}.`,
    );
    const old = s.tables.marks.find(
      (r) =>
        r.studentId === d.studentId &&
        r.examId === d.examId &&
        r.subject === d.subject,
    );
    if (old) Object.assign(old, d, { status: "Submitted" });
    else
      add(s, "marks", String(d.subject), {
        ...d,
        status: "Submitted",
        campus: find(s, "students", d.studentId)?.campus || s.context.campus,
      });
    s.tables.results = s.tables.results.filter((r) => r.examId !== exam.id);
  } else if (cmd.type === "processResults") {
    permitted(s, "exams");
    const exam = find(s, "exams", id);
    assert(exam, "Examination not found.");
    assert(
      !s.tables.results.some(
        (r) => r.examId === id && r.status === "Published",
      ),
      "Results are already published.",
    );
    const students = s.tables.enrollments.filter(
      (e) =>
        e.className === exam.className &&
        e.session === exam.session &&
        (s.context.campus === "All campuses" || e.campus === s.context.campus),
    );
    assert(students.length, "There are no students in this examination.");
    const subjects = s.tables.subjects
      .filter((sub) => sub.className === exam.className)
      .map((sub) => sub.name);
    assert(subjects.length, "Configure examination subjects first.");
    const results = students.map((e) => {
      const marks = subjects.map((subject) =>
        s.tables.marks.find(
          (m) =>
            m.examId === id &&
            m.studentId === e.studentId &&
            m.subject === subject,
        ),
      );
      assert(marks.every(Boolean), `Marks are incomplete for ${e.name}.`);
      const scores = marks.map((m) => Number(m!.score));
      const total = scores.reduce((n, v) => n + v, 0),
        percent = (total / (subjects.length * Number(exam.maxMarks))) * 100;
      const grade = s.tables.grades.find(
        (g) => percent >= Number(g.minimum) && percent <= Number(g.maximum),
      );
      assert(grade, "The grading scale does not cover this score.");
      const passed = scores.every((v) => v >= Number(exam.passMarks));
      return row(uid("RES"), e.name, {
        studentId: e.studentId,
        examId: id,
        total,
        percent: Math.round(percent * 100) / 100,
        gpa: passed ? Number(grade.gpa) : 0,
        grade: passed ? grade.name : "F",
        outcome: passed ? "Passed" : "Failed",
        campus: e.campus,
        session: e.session,
        status: "Draft",
      });
    });
    results.sort((a, b) => Number(b.total) - Number(a.total));
    results.forEach((r, i) => {
      r.rank =
        i && r.total === results[i - 1].total ? results[i - 1].rank : i + 1;
    });
    s.tables.results = s.tables.results
      .filter(
        (r) =>
          r.examId !== id || !students.some((e) => e.studentId === r.studentId),
      )
      .concat(results);
  } else if (cmd.type === "approveResults" || cmd.type === "publishResults") {
    permitted(s, "exams", "approve");
    const results = s.tables.results.filter(
      (r) =>
        r.examId === id &&
        (s.context.campus === "All campuses" || r.campus === s.context.campus),
    );
    assert(results.length, "Process the results first.");
    const publish = cmd.type === "publishResults";
    assert(
      results.every((r) => r.status === (publish ? "Approved" : "Draft")),
      publish
        ? "Approve all results before publication."
        : "Only draft results can be approved.",
    );
    results.forEach((r) => {
      r.status = publish ? "Published" : "Approved";
      if (publish)
        notify(
          s,
          "Result published",
          String(r.studentId),
          `${find(s, "exams", id)?.name} results are available.`,
          r.id,
        );
    });
  } else if (cmd.type === "returnBook") {
    permitted(s, "library");
    const issue = find(s, "bookIssues", id);
    assert(
      issue && issue.status === "Issued",
      "This book has already been returned.",
    );
    issue.status = "Returned";
    issue.returnedDate = s.demoDate;
  } else if (cmd.type === "returnSale") {
    permitted(s, "inventory");
    const sale = find(s, "sales", id);
    assert(
      sale && sale.status === "Completed",
      "Only a completed sale can be returned.",
    );
    sale.status = "Returned";
    add(s, "stockMovements", `Return · ${sale.name}`, {
      itemId: sale.itemId,
      quantity: sale.quantity,
      kind: "Return",
      sourceId: id,
    });
    post(
      s,
      "Store refund",
      Number(sale.amount),
      "Store Income",
      "Cash",
      `RET-${id}`,
    );
    if (Number(sale.cost))
      post(
        s,
        "Returned goods",
        Number(sale.cost),
        "Inventory",
        "Cost of Sales",
        `RET-${id}`,
      );
  } else if (cmd.type === "promote") {
    permitted(s, "students");
    assert(cmd.ids?.length, "Select students to promote.");
    for (const studentId of cmd.ids) {
      const old = enrollment(s, studentId);
      assert(old, "Current enrollment not found.");
      assert(
        !s.tables.enrollments.some(
          (e) => e.studentId === studentId && e.session === String(d.session),
        ),
        "One or more students are already enrolled in the destination session.",
      );
      assert(
        String(d.session) !== old.session,
        "Choose a different destination session.",
      );
      const roll =
        1 +
        Math.max(
          0,
          ...s.tables.enrollments
            .filter(
              (e) =>
                e.session === String(d.session) &&
                e.campus === old.campus &&
                e.className === d.className &&
                e.section === d.section,
            )
            .map((e) => Number(e.roll)),
        );
      add(s, "enrollments", old.name, {
        studentId,
        session: String(d.session),
        className: d.className,
        section: d.section,
        roll,
        campus: old.campus,
        previousEnrollmentId: old.id,
      });
      old.status = "Promoted";
    }
  } else if (cmd.type === "syncDevice") {
    permitted(s, "attendance");
    const device = find(s, "devices", id);
    assert(
      device && device.status === "Connected",
      "Connect the device before synchronization.",
    );
    device.lastSync = s.demoDate;
    add(s, "deviceLogs", `${device.name} synchronized`, {
      deviceId: id,
      description: "Device log preview refreshed.",
      status: "Preview",
    });
  } else if (cmd.type === "attempt") {
    const exam = find(s, "onlineExams", id);
    assert(exam && exam.status === "Published", "This exam is not available.");
    assert(
      !s.tables.examAttempts.some(
        (a) => a.examId === id && a.studentId === d.studentId,
      ),
      "This exam has already been submitted.",
    );
    const qs = s.tables.questions.filter((q) => q.subject === exam.subject);
    assert(qs.length, "This exam has no questions.");
    let answers: Record<string, string>;
    try {
      answers = JSON.parse(String(d.answers));
    } catch {
      throw new Error("Invalid answers.");
    }
    const correct = qs.filter((q) => answers[q.id] === q.answer).length;
    add(s, "examAttempts", exam.name, {
      studentId: d.studentId,
      examId: id,
      score: Math.round((correct / qs.length) * 100),
      correct,
      total: qs.length,
      answers: String(d.answers),
      status: "Submitted",
    });
  } else if (cmd.type === "omrTransfer") {
    permitted(s, "online-exams");
    const omr = find(s, "omr", id);
    assert(
      omr && omr.status === "Reviewed",
      "Review the extracted marks before transfer.",
    );
    applyCommand(s, {
      type: "marks",
      data: {
        studentId: omr.studentId,
        examId: String(d.examId),
        subject: String(d.subject),
        score: Number(omr.score),
      },
    });
    omr.status = "Transferred";
  } else if (cmd.type === "block") {
    permitted(s, "website");
    if (id) {
      const b = find(s, "blocks", id);
      assert(b, "Block not found.");
      Object.assign(b, d);
    } else
      add(s, "blocks", String(d.name || "New section"), {
        ...d,
        status: "Draft",
      });
  } else if (cmd.type === "publishPage") {
    permitted(s, "website");
    const page = find(s, "pages", id);
    assert(page, "Page not found.");
    page.status = "Published";
    page.publishedBody = page.body;
    page.publishedName = page.name;
    for (const b of s.tables.blocks.filter((b) => b.pageId === id)) {
      b.status = "Published";
      b.publishedBody = b.body;
      b.publishedName = b.name;
      b.publishedOrder = b.order;
    }
  } else if (cmd.type === "readNotifications") {
    s.tables.notifications
      .filter(
        (n) =>
          n.guardianId === s.context.guardianId ||
          s.context.role === "Super Admin",
      )
      .forEach((n) => {
        n.status = "Read";
      });
    return;
  } else throw new Error("Unknown workflow.");
  add(s, "activity", `${cmd.type} · ${c || id || "workspace"}`, {
    actor: s.context.role,
    description:
      cmd.type === "save" ? String(d.name || id) : "Connected records updated",
    status: "Recorded",
  });
}
export function accountTotals(s: SchoolState) {
  const totals: Record<string, { debit: number; credit: number }> = {};
  s.tables.accounts.forEach((a) => {
    totals[a.id] = { debit: 0, credit: 0 };
  });
  s.tables.journals.forEach((j) => {
    (totals[String(j.debit)] ||= { debit: 0, credit: 0 }).debit += Number(
      j.amount,
    );
    (totals[String(j.credit)] ||= { debit: 0, credit: 0 }).credit += Number(
      j.amount,
    );
  });
  return totals;
}
export function invoiceStatus(s: SchoolState, i: Entity) {
  const outstanding = balance(s, i);
  return !outstanding
    ? "Paid"
    : outstanding < netInvoice(i)
      ? "Partially Paid"
      : String(i.dueDate) < s.demoDate
        ? "Overdue"
        : "Unpaid";
}
