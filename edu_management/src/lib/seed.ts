import { CAMPUSES, CLASSES, Entity, ROLES, SchoolState } from "@/types/domain";
import { modules } from "./modules";
import {
  DEFAULT_CERTIFICATE_BODY,
  DEFAULT_SCHOOL_EMAIL,
  DEFAULT_SCHOOL_NAME,
} from "./branding";
export const DEMO_DATE = "2027-12-05";
export function row(
  id: string,
  name: string,
  data: Partial<Entity> = {},
): Entity {
  return {
    id,
    name,
    campus: CAMPUSES[0],
    session: "2027",
    status: "Active",
    ...data,
  } as Entity;
}
export function seed(): SchoolState {
  const tables: Record<string, Entity[]> = {};
  modules.forEach((m) =>
    m.sections.forEach((s) => {
      tables[s.collection] ||= [];
    }),
  );
  [
    "enrollments",
    "notifications",
    "blocks",
    "activity",
    "permissionOverrides",
    "onlineAnswers",
  ].forEach((c) => {
    tables[c] = [];
  });
  const first = [
    "Arif",
    "Nusrat",
    "Tanvir",
    "Sadina",
    "Mehedi",
    "Ayesha",
    "Rafi",
    "Sumaiya",
    "Samiha",
    "Farhan",
    "Nafisa",
    "Imran",
    "Tasnim",
    "Sakib",
    "Maliha",
  ];
  const last = [
    "Hasan",
    "Jahan",
    "Ahmed",
    "Rahman",
    "Islam",
    "Akter",
    "Hossain",
    "Chowdhury",
    "Khan",
    "Alam",
  ];
  for (let i = 0; i < 150; i++)
    tables.guardians.push(
      row(`G${i + 1}`, `${last[i % 10]} family`, {
        phone: `017${String(10000000 + i)}`,
        email: `family${i + 1}@example.test`,
        relationship: i % 2 ? "Mother" : "Father",
        address: "Dhaka, Bangladesh",
        campus: CAMPUSES[i < 75 ? 0 : 1],
      }),
    );
  for (let i = 0; i < 300; i++) {
    const id = `ST-${27001 + i}`,
      campus = CAMPUSES[i < 150 ? 0 : 1],
      className = CLASSES[Math.floor((i % 150) / 30)],
      section = i % 30 < 15 ? "A" : "B";
    tables.students.push(
      row(id, `${first[i % 15]} ${last[Math.floor(i / 15) % 10]}`, {
        guardianId: `G${Math.floor(i / 2) + 1}`,
        gender: i % 2 ? "Female" : "Male",
        dob: `201${i % 3}-0${1 + (i % 9)}-${String(1 + (i % 27)).padStart(2, "0")}`,
        phone: `017${String(10000000 + Math.floor(i / 2))}`,
        address: "Dhaka, Bangladesh",
        campus,
      }),
    );
    tables.enrollments.push(
      row(`EN-${id}-2027`, tables.students[i].name, {
        studentId: id,
        className,
        section,
        roll: 1 + (i % 15),
        version: i % 2 ? "English" : "Bangla",
        shift: "Morning",
        campus,
      }),
    );
    for (let d = 1; d <= 5; d++)
      if ((i + d) % 23 !== 0)
        tables.attendance.push(
          row(`AT-${id}-${d}`, tables.students[i].name, {
            studentId: id,
            date: `2027-12-0${d}`,
            status:
              (i + d) % 17 === 0
                ? "Absent"
                : (i + d) % 13 === 0
                  ? "Late"
                  : "Present",
            campus,
          }),
        );
    tables.invoices.push(
      row(`INV-${id}`, "December tuition", {
        studentId: id,
        amount: 250000,
        waiver: 0,
        fine: 0,
        dueDate: "2027-12-10",
        date: "2027-12-01",
        status: "Unpaid",
        campus,
      }),
    );
    if (i % 4 !== 0) {
      const amount = i % 5 === 0 ? 150000 : 250000;
      tables.payments.push(
        row(`PAY-${id}`, `Receipt RC-${27001 + i}`, {
          studentId: id,
          invoiceId: `INV-${id}`,
          amount,
          method: ["Cash", "bKash", "Nagad", "Bank"][i % 4],
          date: `2027-12-0${1 + (i % 4)}`,
          status: "Successful",
          campus,
        }),
      );
      tables.journals.push(
        row(`J-PAY-${id}`, "Tuition collection", {
          debit: i % 4 ? "Bank" : "Cash",
          credit: "Fee Income",
          amount,
          sourceId: `PAY-${id}`,
          date: `2027-12-0${1 + (i % 4)}`,
          campus,
        }),
      );
    }
  }
  for (let i = 0; i < 30; i++) {
    const id = `EMP-${i + 1}`;
    tables.employees.push(
      row(
        id,
        `${["Farhana", "Mahmud", "Shamima", "Kamal", "Rumana", "Asif"][i % 6]} ${last[i % 10]}`,
        {
          designation: i < 24 ? "Teacher" : "Office staff",
          subject: ["Mathematics", "English", "Science", "Bangla", "ICT"][
            i % 5
          ],
          phone: `018${String(20000000 + i)}`,
          email: `staff${i + 1}@example.test`,
          qualification: "Master’s degree · 7 years experience",
          salary: 2800000 + i * 50000,
          campus: CAMPUSES[i < 15 ? 0 : 1],
        },
      ),
    );
    tables.salaryStructure.push(
      row(`SAL-${id}`, tables.employees[i].name, {
        employeeId: id,
        salary: 2800000 + i * 50000,
        allowance: 300000,
        bonus: 0,
        deduction: 100000,
        campus: tables.employees[i].campus,
      }),
    );
  }
  tables.sessions = [
    row("S2027", "2027", { start: "2027-01-01", end: "2027-12-31" }),
    row("S2026", "2026", {
      session: "2026",
      status: "Archived",
      start: "2026-01-01",
      end: "2026-12-31",
    }),
  ];
  CAMPUSES.forEach((campus, c) =>
    CLASSES.forEach((className, j) =>
      ["A", "B"].forEach((section, k) => {
        tables.classes.push(
          row(`C${c}${j}${k}`, `Class ${className} · ${section}`, {
            className,
            section,
            capacity: 30,
            campus,
          }),
        );
        tables.assignments.push(
          row(`AS${c}${j}${k}`, `Class ${className} · ${section}`, {
            className,
            section,
            employeeId: `EMP-${c * 15 + 1}`,
            subject: "Mathematics",
            campus,
          }),
        );
        ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"].forEach(
          (day, d) =>
            tables.routines.push(
              row(`R${c}${j}${k}${d}`, "Mathematics", {
                className,
                section,
                employeeId: `EMP-${c * 15 + 1 + j * 2 + k}`,
                subject: ["Mathematics", "English", "Science", "Bangla", "ICT"][
                  d
                ],
                day,
                start: "09:00",
                end: "09:45",
                status: "Published",
                campus,
              }),
            ),
        );
      }),
    ),
  );
  tables.subjects = ["Bangla", "English", "Mathematics", "Science", "ICT"].map(
    (n, i) => row(`SUB${i}`, n, { code: `10${i}`, className: "VI" }),
  );
  tables.shifts = [
    row("SHIFT1", "Morning shift", {
      start: "08:30",
      end: "14:00",
      version: "Bangla",
    }),
    row("SHIFT2", "Day shift", {
      start: "11:00",
      end: "16:30",
      version: "English",
    }),
  ];
  tables.branches = CAMPUSES.map((n, i) =>
    row(`BR${i}`, n, {
      campus: n,
      address: i ? "Uttara, Dhaka" : "Dhanmondi, Dhaka",
      phone: "02-55501234",
    }),
  );
  tables.calendar = [
    row("CAL1", "Annual examination", {
      date: "2027-12-10",
      status: "Examination",
    }),
    row("CAL2", "Victory Day celebration", {
      date: "2027-12-16",
      status: "Event",
    }),
    row("CAL3", "Parent–teacher meeting", {
      date: "2027-12-20",
      status: "Event",
    }),
  ];
  tables.applications = [
    row("APP-2028", "Adnan Rahman", {
      dob: "2015-04-12",
      gender: "Male",
      guardian: "Sadia Rahman",
      phone: "01712345678",
      email: "sadia@example.test",
      className: "VI",
      section: "A",
      version: "English",
      status: "Selected",
      score: 89,
      address: "Dhanmondi, Dhaka",
      previousSchool: "Sunrise Primary School",
    }),
    ...Array.from({ length: 11 }, (_, i) =>
      row(`APP-${2029 + i}`, `${first[i]} ${last[i % 10]}`, {
        className: CLASSES[i % 5],
        section: "A",
        guardian: `${last[i % 10]} family`,
        phone: `019${10000000 + i}`,
        status: ["Submitted", "Under Review", "Waiting List", "Selected"][
          i % 4
        ],
        score: 50 + i * 4,
        dob: "2014-03-18",
      }),
    ),
  ];
  tables.inquiries = [
    row("INQ1", "Raihan Kabir", {
      guardian: "Salma Kabir",
      phone: "01722334455",
      className: "VI",
      source: "Website",
      followUp: "2027-12-06",
      status: "New",
      description: "Interested in English version.",
    }),
  ];
  tables.admissionConfig = [
    row("AC1", "2028 admission", {
      className: "VI",
      amount: 100000,
      status: "Open",
      testRequired: true,
    }),
  ];
  tables.exams = [
    row("EX1", "Annual examination 2027", {
      className: "VI",
      date: "2027-12-10",
      maxMarks: 100,
      passMarks: 33,
      status: "Ongoing",
    }),
  ];
  tables.grades = [
    row("GR1", "A+", { minimum: 80, maximum: 100, gpa: 5, weight: 100 }),
    row("GR2", "A", { minimum: 70, maximum: 79.99, gpa: 4, weight: 100 }),
    row("GR3", "A−", { minimum: 60, maximum: 69.99, gpa: 3.5, weight: 100 }),
    row("GR4", "B", { minimum: 50, maximum: 59.99, gpa: 3, weight: 100 }),
    row("GR5", "C", { minimum: 40, maximum: 49.99, gpa: 2, weight: 100 }),
    row("GR6", "D", { minimum: 33, maximum: 39.99, gpa: 1, weight: 100 }),
    row("GR7", "F", { minimum: 0, maximum: 32.99, gpa: 0, weight: 100 }),
  ];
  tables.marks = [];
  tables.results = [];
  tables.enrollments
    .filter((e) => e.className === "VI")
    .forEach((e, i) =>
      ["Bangla", "English", "Mathematics", "Science", "ICT"].forEach(
        (subject, j) =>
          tables.marks.push(
            row(`MK-${e.studentId}-${j}`, subject, {
              studentId: e.studentId,
              examId: "EX1",
              subject,
              score: 55 + ((i * 7 + j * 3) % 44),
              campus: e.campus,
              status: "Draft",
            }),
          ),
      ),
    );
  tables.homework = [
    row("HW1", "Fractions in everyday life", {
      className: "VI",
      section: "A",
      subject: "Mathematics",
      employeeId: "EMP-1",
      dueDate: "2027-12-08",
      description:
        "Solve exercises 5.1 and 5.2. Show your working and explain one real-world example.",
      status: "Published",
    }),
    row("HW2", "A letter to your future self", {
      className: "VI",
      section: "A",
      subject: "English",
      employeeId: "EMP-2",
      dueDate: "2027-12-09",
      description: "Write a letter of 150–200 words.",
      status: "Published",
    }),
    row("HW3", "Our local ecosystem", {
      className: "VII",
      section: "A",
      subject: "Science",
      employeeId: "EMP-3",
      dueDate: "2027-12-12",
      status: "Draft",
    }),
  ];
  tables.syllabus = [
    row("SY1", "Mathematics · Term 3", {
      className: "VI",
      subject: "Mathematics",
      progress: 78,
      description: "Fractions, geometry and introductory algebra",
    }),
  ];
  tables.lessons = [
    row("LP1", "Understanding equivalent fractions", {
      employeeId: "EMP-1",
      className: "VI",
      subject: "Mathematics",
      date: DEMO_DATE,
      status: "Submitted",
      description: "Hands-on examples and group practice.",
    }),
  ];
  tables.questions = [
    row("Q1", "What is ¾ + ¼?", {
      subject: "Mathematics",
      optionA: "½",
      optionB: "1",
      optionC: "2",
      optionD: "¾",
      answer: "B",
    }),
    row("Q2", "What is 12 × 8?", {
      subject: "Mathematics",
      optionA: "86",
      optionB: "108",
      optionC: "96",
      optionD: "92",
      answer: "C",
    }),
    row("Q3", "How many degrees are in a triangle?", {
      subject: "Mathematics",
      optionA: "90",
      optionB: "180",
      optionC: "270",
      optionD: "360",
      answer: "B",
    }),
  ];
  tables.onlineExams = [
    row("OE1", "Mathematics quick check", {
      className: "VI",
      subject: "Mathematics",
      date: DEMO_DATE,
      duration: 5,
      status: "Published",
    }),
  ];
  tables.feeCategories = [
    "Tuition",
    "Admission",
    "Examination",
    "Transport",
    "Hostel",
  ].map((n, i) => row(`FC${i}`, n));
  tables.feeStructure = CLASSES.map((className, i) =>
    row(`FS${i}`, "Monthly tuition", {
      className,
      amount: 250000,
      frequency: "Monthly",
      dueDate: "2027-12-10",
    }),
  );
  tables.accounts = [
    "Cash",
    "Bank",
    "Fee Income",
    "Salary Expense",
    "Store Income",
    "Inventory",
    "Cost of Sales",
    "Operating Expense",
    "Opening Equity",
    "Fixed Assets",
    "Accumulated Depreciation",
  ].map((n, i) =>
    row(n, n, {
      code: `${1000 + i}`,
      category:
        n.includes("Expense") || n === "Cost of Sales"
          ? "Expense"
          : n.includes("Income")
            ? "Income"
            : n.includes("Equity")
              ? "Equity"
              : n === "Accumulated Depreciation"
                ? "Liability"
                : "Asset",
    }),
  );
  tables.journals.push(
    row("J-OPEN", "Opening balances", {
      debit: "Bank",
      credit: "Opening Equity",
      amount: 250000000,
      date: "2027-01-01",
      sourceId: "opening",
    }),
    row("J-EXP1", "Electricity and utilities", {
      debit: "Operating Expense",
      credit: "Bank",
      amount: 4500000,
      date: "2027-12-02",
      sourceId: "EXP1",
    }),
  );
  tables.expenses = [
    row("EXP1", "Electricity and utilities", {
      amount: 4500000,
      date: "2027-12-02",
      kind: "Expense",
      status: "Posted",
    }),
  ];
  tables.budget = [
    row("BUD1", "Operating expenses", {
      budget: 12000000,
      description: "December operating budget",
    }),
  ];
  tables.employeeLeave = [
    row("LV1", "Family commitment", {
      employeeId: "EMP-1",
      date: "2027-12-07",
      end: "2027-12-08",
      description: "Two days of personal leave.",
      status: "Pending",
    }),
  ];
  tables.books = [
    row("BK1", "The Story of Bangladesh", {
      author: "School Editorial Board",
      category: "History",
      copies: 8,
      isbn: "LIB-1001",
    }),
    row("BK2", "A World of Mathematics", {
      author: "School publishing team",
      category: "Mathematics",
      copies: 5,
      isbn: "LIB-1002",
    }),
    row("BK3", "Science Explorer", {
      author: "School Editorial Board",
      category: "Science",
      copies: 3,
      isbn: "LIB-1003",
    }),
  ];
  tables.bookIssues = [
    row("BI1", "The Story of Bangladesh", {
      studentId: "ST-27001",
      bookId: "BK1",
      date: "2027-11-15",
      dueDate: "2027-12-03",
      status: "Issued",
    }),
  ];
  tables.items = [
    row("IT1", "School exercise book", {
      category: "Stationery",
      quantity: 250,
      price: 6000,
      cost: 4000,
      reorder: 50,
    }),
    row("IT2", "School uniform · size M", {
      category: "Uniform",
      quantity: 45,
      price: 85000,
      cost: 60000,
      reorder: 20,
    }),
    row("IT3", "Whiteboard marker", {
      category: "Supplies",
      quantity: 12,
      price: 8000,
      cost: 5000,
      reorder: 20,
    }),
  ];
  tables.suppliers = [
    row("SUP1", "Dhaka School Supplies", {
      phone: "01755556666",
      email: "supply@example.test",
    }),
  ];
  tables.assets = [
    row("ASSET1", "Computer lab workstations", {
      category: "Computer",
      cost: 120000000,
      date: "2025-01-01",
      life: 5,
      salvage: 10000000,
    }),
    row("ASSET2", "Classroom furniture", {
      category: "Furniture",
      cost: 45000000,
      date: "2026-01-01",
      life: 10,
      salvage: 5000000,
    }),
  ];
  tables.vehicles = [
    row("VH1", "School bus 01", {
      registration: "BUS-01",
      driver: "Abdul Karim",
      phone: "01811223344",
      capacity: 40,
    }),
    row("VH2", "School bus 02", {
      registration: "BUS-02",
      driver: "Jamal Uddin",
      phone: "01811223345",
      capacity: 30,
      campus: CAMPUSES[1],
    }),
  ];
  tables.routes = [
    row("RT1", "Dhanmondi → Main Campus", {
      vehicleId: "VH1",
      stops: "Dhanmondi 27, Shankar, Campus",
      start: "07:30",
      amount: 150000,
    }),
    row("RT2", "Uttara → North Campus", {
      vehicleId: "VH2",
      stops: "Sector 7, Sector 11, Campus",
      start: "07:45",
      amount: 150000,
      campus: CAMPUSES[1],
    }),
  ];
  tables.transportAllocations = [
    row("TA1", "Arif’s morning route", {
      studentId: "ST-27001",
      routeId: "RT1",
      stop: "Dhanmondi 27",
    }),
  ];
  tables.rooms = [
    row("RM1", "Room 101", {
      capacity: 4,
      supervisor: "Mohammad Ali",
      amount: 500000,
    }),
    row("RM2", "Room 102", {
      capacity: 4,
      supervisor: "Mohammad Ali",
      amount: 500000,
    }),
    row("RM3", "Room 201", {
      capacity: 4,
      supervisor: "Salma Begum",
      amount: 500000,
      campus: CAMPUSES[1],
    }),
  ];
  tables.hostelAllocations = [
    row("HA1", "Tanvir’s room", {
      studentId: "ST-27003",
      roomId: "RM1",
      bed: 1,
    }),
  ];
  tables.meals = [
    row("MEAL1", "Sunday menu", {
      day: "Sunday",
      breakfast: "Roti, egg and banana",
      lunch: "Rice, fish, dal and vegetables",
      dinner: "Rice, chicken and salad",
      description: "Quiet hours 9 PM–6 AM. Gate passes require approval.",
    }),
  ];
  tables.clubs = [
    row("CL1", "Science & innovation", { supervisor: "Shamima Ahmed" }),
    row("CL2", "Debate society", { supervisor: "Farhana Hasan" }),
  ];
  tables.events = [
    row("EV1", "Annual science fair", {
      date: "2027-12-18",
      description: "Discover, experiment and share.",
    }),
  ];
  tables.achievements = [
    row("ACH1", "Young innovator award", {
      studentId: "ST-27001",
      eventId: "EV1",
      clubId: "CL1",
      award: "First place · Renewable energy model",
      date: "2027-11-15",
    }),
  ];
  tables.notices = [
    row("N1", "Welcome to the final term", {
      audience: "All",
      description:
        "Let’s finish the year with curiosity, kindness and hard work.",
      status: "Published",
      date: "2027-12-01",
    }),
    row("N2", "Admissions are open for 2028", {
      audience: "Public",
      description:
        "Applications for Classes VI–IX are now open. Visit our admission desk or apply online.",
      status: "Published",
      date: DEMO_DATE,
    }),
    row("N3", "Annual examination guidelines", {
      audience: "Parents",
      description:
        "Please review the examination timetable and ensure students bring their admit cards.",
      status: "Draft",
    }),
  ];
  tables.templates = [
    row("TPL1", "School certificate", {
      heading: "Certificate of achievement",
      body: DEFAULT_CERTIFICATE_BODY,
      signature: "Head Teacher",
      color: "#486ab8",
    }),
  ];
  tables.documents = [
    row("DOC-27001", "Participation certificate", {
      studentId: "ST-27001",
      kind: "Participation Certificate",
      date: "2027-11-15",
      status: "Issued",
    }),
  ];
  tables.pages = [
    row("PG1", "Home", {
      body: "A place to learn. A future to build.",
      status: "Published",
      publishedBody: "A place to learn. A future to build.",
    }),
    row("PG2", "About our school", {
      body: "We nurture curious minds, strong values and confident young people through an inclusive, supportive school community.",
      publishedBody:
        "We nurture curious minds, strong values and confident young people through an inclusive, supportive school community.",
      status: "Published",
    }),
  ];
  tables.blocks = [
    row("BL1", "Learning that lasts", {
      pageId: "PG1",
      body: "Small discoveries. Big possibilities. A caring school for every learner.",
      kind: "Text",
      order: 0,
      status: "Published",
      publishedBody:
        "Small discoveries. Big possibilities. A caring school for every learner.",
      publishedOrder: 0,
    }),
  ];
  tables.menus = [
    row("MN1", "About", { url: "/school/about", order: 1 }),
    row("MN2", "Admissions", { url: "/school/admission", order: 2 }),
    row("MN3", "Notices", { url: "/school/notices", order: 3 }),
  ];
  tables.automationRules = [
    row("AR1", "Absence alert", {
      trigger: "Student absent",
      className: "All",
      action: "Notify guardian",
      status: "Active",
    }),
    row("AR2", "Payment confirmation", {
      trigger: "Payment successful",
      className: "All",
      action: "Notify guardian",
      status: "Active",
    }),
    row("AR3", "Published results", {
      trigger: "Result published",
      className: "All",
      action: "Notify guardian",
      status: "Active",
    }),
    row("AR4", "New homework", {
      trigger: "Homework published",
      className: "All",
      action: "Notify guardian",
      status: "Active",
    }),
  ];
  tables.users = ROLES.map((role, i) =>
    row(`U${i}`, role, {
      email: `${role.toLowerCase().replaceAll(" ", ".")}@example.test`,
      role,
    }),
  );
  tables.settings = [
    row("SET1", "Working days", {
      value: "Sunday, Monday, Tuesday, Wednesday, Thursday",
    }),
    row("SET2", "Language", {
      value: "English",
      description: "Interface language",
    }),
    row("SET3", "Two-factor authentication", {
      value: "Disabled",
    }),
    row("SET4", "SMS credit balance", { value: "Not connected" }),
    row("SET5", "Payment channels", {
      value: "Cash, bKash, Nagad, Rocket, Bank, Card",
    }),
    row("SET6", "Notification preferences", {
      value: "Attendance, payment, results, homework",
    }),
    row("SET7", "Password reset", {
      value: "Role-based workspace access",
    }),
  ];
  tables.tickets = [
    row("TKT1", "Help setting up the new session", {
      priority: "Normal",
      description: "Please review the academic configuration.",
      status: "Open",
    }),
  ];
  tables.activity = [
    row("LOG1", "Workspace initialized", {
      description: "Initial school records loaded",
      date: DEMO_DATE,
      actor: "Super Admin",
    }),
  ];
  tables.menus = [
    ["Home", "home"],
    ["About", "about"],
    ["Academics", "academics"],
    ["Teachers", "teachers"],
    ["Admissions", "admission"],
    ["Notices", "notices"],
    ["Contact", "contact"],
  ].map(([name, slug], i) =>
    row(`MN${i + 1}`, name, { url: `/school/${slug}`, order: i }),
  );
  tables.devices = [
    row("DEV1", "Main gate · RFID reader", {
      serial: "RFID-01",
      mode: "RFID",
      status: "Connected",
    }),
    row("DEV2", "Staff room · biometric", {
      serial: "BIO-02",
      mode: "Biometric",
      status: "Connected",
    }),
    row("DEV3", "North gate · facial interface", {
      serial: "FACE-03",
      mode: "Facial",
      status: "Offline",
      campus: CAMPUSES[1],
    }),
  ];
  tables.staffAttendance = tables.employees.map((e, i) =>
    row(`STAFF-AT-${e.id}`, e.name, {
      employeeId: e.id,
      date: DEMO_DATE,
      status: i % 11 === 0 ? "Leave" : "Present",
      clockIn: "08:10",
      clockOut: "14:10",
      campus: e.campus,
    }),
  );
  tables.examSchedule = [
    "Bangla",
    "English",
    "Mathematics",
    "Science",
    "ICT",
  ].map((subject, i) =>
    row(`SCH-${i}`, `${subject} · Annual examination`, {
      examId: "EX1",
      subject,
      date: `2027-12-${10 + i}`,
      start: "09:00",
      room: "Examination Hall A",
      capacity: 40,
    }),
  );
  tables.messageTemplates = [
    row("MSG-T1", "Attendance alert", {
      body: "Dear guardian, {{student}} was absent today. Please contact the class teacher.",
    }),
    row("MSG-T2", "Payment acknowledgment", {
      body: "Your school fee payment has been recorded. Thank you.",
    }),
  ];
  tables.libraryMembers = [
    row("LM1", "Arif Hasan", { studentId: "ST-27001" }),
    row("LM2", "Farhana Hasan", { employeeId: "EMP-1" }),
  ];
  tables.categories = [
    row("GROUP1", "Science", { category: "Science" }),
    row("GROUP2", "Business Studies", { category: "Business Studies" }),
    row("GROUP3", "Humanities", { category: "Humanities" }),
  ];
  return {
    version: 1,
    tables,
    context: {
      role: "Super Admin",
      campus: "Main Campus",
      session: "2027",
      studentId: "ST-27001",
      employeeId: "EMP-1",
      guardianId: "G1",
    },
    school: {
      name: DEFAULT_SCHOOL_NAME,
      address: "Dhanmondi, Dhaka, Bangladesh",
      phone: "02-55501234",
      email: DEFAULT_SCHOOL_EMAIL,
      primary: "#486ab8",
      logo: "",
    },
    disabledModules: [],
    demoDate: DEMO_DATE,
    lastError: "",
  };
}
