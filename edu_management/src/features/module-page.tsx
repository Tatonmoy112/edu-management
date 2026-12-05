"use client";
import { Select } from "@/components/select";
import Link from "next/link";
import { useState } from "react";
import { Download, Eye, Pencil, Plus, Printer, Trash2 } from "lucide-react";
import { Entity, Field, Module, Section } from "@/types/domain";
import { useSchool } from "@/store/store";
import {
  available,
  balance,
  can,
  dateLabel,
  depreciation,
  find,
  money,
  scoped,
  stock,
} from "@/lib/selectors";
import { invoiceStatus } from "@/lib/commands";
import {
  act,
  Avatar,
  Badge,
  Button,
  Card,
  Confirm,
  Detail,
  ImportDialog,
  Modal,
  PageHeader,
  PrintDocument,
  RecordForm,
  Stat,
  Table,
} from "@/components/ui";
import {
  AttendanceWorkspace,
  AllocationBoard,
  FeeWorkspace,
  MarksWorkspace,
  OnlineAttempt,
  Receipt,
  RoutineGrid,
  Tracking,
} from "./workspaces";
import { ReportCard, StudentCard, StudentProfile } from "./student-profile";
import {
  AIWorkspace,
  FormBuilder,
  InstitutionSettings,
  ModuleSettings,
  PageBuilder,
  Permissions,
} from "./builders";
import { FinancialStatements, Reports } from "./reports";
import { Payslip } from "./portals";
import { QR } from "@/components/qr-code";
import { formatSchoolTemplate } from "@/lib/branding";
import {
  CombinedResults,
  ExamDocuments,
  MarksImport,
  OMRSheet,
} from "./assessment-tools";
const specialSections: Record<string, string[]> = {
  admissions: ["overview", "merit", "enrollment"],
  students: ["promotion", "cards", "import"],
  attendance: ["overview", "students", "reports"],
  exams: ["marks", "results", "publication", "cards", "tabulation"],
  fees: ["overview", "collection", "online", "dues", "receipts", "reports"],
  accounting: ["overview", "cash", "statements"],
  hr: ["cards"],
  payroll: ["monthly", "payments", "payslips"],
  library: ["overdue"],
  inventory: ["ledger"],
  assets: ["depreciation"],
  transport: ["tracking"],
  hostel: ["fees"],
  activities: ["portfolio"],
  documents: ["verify"],
  communication: ["phonebook"],
  website: ["preview"],
  administration: ["activity"],
};
export function ModulePage({
  module: m,
  section: sec,
}: {
  module: Module;
  section: Section;
}) {
  const s = useSchool(),
    [form, setForm] = useState<{
      collection: string;
      fields: Field[];
      record?: Entity;
      title: string;
    }>(),
    [detail, setDetail] = useState<Entity>(),
    [remove, setRemove] = useState<Entity>(),
    [print, setPrint] = useState<Entity>(),
    [importing, setImporting] = useState(false),
    [selected, setSelected] = useState<string[]>([]),
    [promoting, setPromoting] = useState(false),
    [payStudent, setPayStudent] = useState(""),
    [attempt, setAttempt] = useState<Entity>();
  const c = sec.collection;
  let rows = scoped(s, c);
  if (m.id === "admissions" && sec.id === "merit")
    rows = rows
      .filter((r) => ["Selected", "Waiting List"].includes(r.status))
      .sort((a, b) => Number(b.score || 0) - Number(a.score || 0));
  if (m.id === "admissions" && sec.id === "enrollment")
    rows = rows.filter((r) => ["Selected", "Enrolled"].includes(r.status));
  if (c === "invoices")
    rows = rows.map((i) => ({
      ...i,
      status: invoiceStatus(s, i),
      outstanding: balance(s, i),
    }));
  if (c === "invoices" && sec.id === "dues")
    rows = rows.filter((r) => Number(r.outstanding) > 0);
  if (m.id === "hostel" && sec.id === "fees")
    rows = rows.filter((r) => r.name.includes("Hostel"));
  if (c === "books")
    rows = rows.map((b) => ({ ...b, available: available(s, b.id) }));
  if (c === "bookIssues" && sec.id === "overdue")
    rows = rows
      .filter((i) => i.status === "Issued" && String(i.dueDate) < s.demoDate)
      .map((i) => ({ ...i, status: "Overdue" }));
  if (c === "items")
    rows = rows.map((i) => ({
      ...i,
      stock: stock(s, i.id),
      status: stock(s, i.id) < Number(i.reorder) ? "Low stock" : "Available",
    }));
  if (c === "assets")
    rows = rows.map((a) => ({
      ...a,
      depreciation: depreciation(s, a),
      bookValue: Number(a.cost) - depreciation(s, a),
    }));
  if (c === "employees" && sec.id === "teachers")
    rows = rows.filter((e) => e.designation === "Teacher");
  const createAllowed =
    !specialSections[m.id]?.includes(sec.id) && can(s, m.id, "create");
  const fields =
    c === "students"
      ? [
          ...sec.fields,
          ...(!form?.record
            ? ([
                {
                  key: "className",
                  label: "Class",
                  type: "select",
                  options: ["VI", "VII", "VIII", "IX", "X"],
                  required: true,
                },
                {
                  key: "section",
                  label: "Section",
                  type: "select",
                  options: ["A", "B", "C"],
                  required: true,
                },
              ] as Field[])
            : []),
        ]
      : sec.fields;
  const create = () =>
    setForm({
      collection: c,
      fields,
      title: `Create ${sec.title.toLowerCase().replace(/^all /, "")}`,
    });
  const edit = (r: Entity) =>
    setForm({
      collection: c,
      fields: sec.fields,
      record: find(s, c, r.id) || r,
      title: `Edit ${r.name}`,
    });
  const columns =
    sec.columns ||
    (
      {
        applications: ["name", "className", "guardian", "score", "status"],
        students: ["name", "className", "section", "roll", "status"],
        enrollments: [
          "name",
          "studentId",
          "className",
          "section",
          "roll",
          "status",
        ],
        attendance: ["studentId", "date", "status"],
        invoices: [
          "studentId",
          "name",
          "amount",
          "outstanding",
          "dueDate",
          "status",
        ],
        payments: ["studentId", "date", "amount", "method", "refund", "status"],
        journals: ["name", "date", "debit", "credit", "amount"],
        employees: ["name", "designation", "phone", "salary", "status"],
        payroll: [
          "name",
          "month",
          "salary",
          "allowance",
          "deduction",
          "amount",
          "status",
        ],
        books: ["name", "author", "copies", "available"],
        bookIssues: ["studentId", "bookId", "dueDate", "status"],
        items: ["name", "quantity", "stock", "price", "status"],
        assets: ["name", "date", "cost", "depreciation", "bookValue"],
        results: ["name", "total", "grade", "gpa", "rank", "status"],
        marks: ["studentId", "subject", "score", "status"],
        routines: [
          "className",
          "section",
          "day",
          "start",
          "subject",
          "employeeId",
          "status",
        ],
        activity: ["name", "actor", "description", "date"],
        submissions: ["studentId", "homeworkId", "score", "status"],
        homework: [
          "name",
          "className",
          "section",
          "subject",
          "dueDate",
          "status",
        ],
        documents: ["name", "studentId", "kind", "date", "status"],
      } as Record<string, string[]>
    )[c] ||
    Array.from(
      new Set([
        "name",
        ...sec.fields
          .filter((f) => !["textarea", "file"].includes(f.type || ""))
          .map((f) => f.key),
        "status",
      ]),
    ).slice(0, 7);
  const open = (r: Entity) => {
    if (c === "students") setDetail(find(s, "students", r.id) || r);
    else setDetail(r);
  };
  const mutable = ![
    "journals",
    "payments",
    "payroll",
    "results",
    "attendance",
    "marks",
    "bookIssues",
    "sales",
    "assets",
    "stockMovements",
    "transportAllocations",
    "hostelAllocations",
    "adjustments",
    "expenses",
    "activity",
  ].includes(c);
  const actions = (r: Entity) => (
    <>
      {c === "applications" &&
        r.status === "Selected" &&
        can(s, "admissions", "create") && (
          <Button
            variant="ghost"
            onClick={() =>
              act(
                { type: "enroll", id: r.id },
                "Student enrolled · profile, fees and portal linked",
              )
            }
          >
            Enroll
          </Button>
        )}
      {c === "students" && sec.id === "cards" && (
        <Button variant="ghost" onClick={() => setPrint(r)}>
          ID card
        </Button>
      )}
      {c === "payments" && r.status === "Successful" && (
        <>
          <Button variant="ghost" onClick={() => setPrint(r)}>
            Receipt
          </Button>
          {!r.refund && can(s, "fees", "edit") && (
            <Button
              variant="ghost"
              onClick={() => setRemove({ ...r, workflow: "refund" })}
            >
              Refund
            </Button>
          )}
        </>
      )}
      {c === "invoices" &&
        Number(r.outstanding) > 0 &&
        can(s, "fees", "create") && (
          <>
            <Button
              variant="ghost"
              onClick={() => setPayStudent(String(r.studentId))}
            >
              Collect
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                act(
                  { type: "remind", id: r.id },
                  "Reminder queued and added to parent updates",
                )
              }
            >
              Remind
            </Button>
          </>
        )}
      {c === "feeStructure" && (
        <Button
          variant="ghost"
          onClick={() =>
            act(
              { type: "allocateFees", id: r.id },
              "Fees allocated without duplicate billing",
            )
          }
        >
          Allocate
        </Button>
      )}
      {c === "payroll" &&
        r.status === "Processed" &&
        can(s, "payroll", "edit") && (
          <Button
            variant="ghost"
            onClick={() =>
              act(
                { type: "salaryPay", id: r.id },
                "Salary paid · payslip and accounts updated",
              )
            }
          >
            Pay salary
          </Button>
        )}
      {c === "payroll" && r.status === "Paid" && (
        <Button variant="ghost" onClick={() => setPrint(r)}>
          Payslip
        </Button>
      )}
      {c === "results" && (
        <Button variant="ghost" onClick={() => setPrint(r)}>
          Report card
        </Button>
      )}
      {c === "bookIssues" && ["Issued", "Overdue"].includes(r.status) && (
        <Button
          variant="ghost"
          onClick={() =>
            act(
              { type: "returnBook", id: r.id },
              "Book returned · availability updated",
            )
          }
        >
          Return
        </Button>
      )}
      {c === "books" &&
        can(s, "library", "create") &&
        Number(r.available) > 0 && (
          <Button
            variant="ghost"
            onClick={() =>
              setForm({
                collection: "bookIssues",
                fields: [
                  { key: "name", label: "Issue note", required: true },
                  {
                    key: "studentId",
                    label: "Member / student",
                    type: "select",
                    source: "students",
                    required: true,
                  },
                  {
                    key: "bookId",
                    label: "Book",
                    type: "select",
                    source: "books",
                    required: true,
                  },
                  {
                    key: "dueDate",
                    label: "Return by",
                    type: "date",
                    required: true,
                  },
                ],
                record: undefined,
                title: "Issue a book",
              })
            }
          >
            Issue
          </Button>
        )}
      {c === "sales" && r.status === "Completed" && (
        <Button
          variant="ghost"
          onClick={() =>
            act(
              { type: "returnSale", id: r.id },
              "Sale returned · stock and accounts reversed",
            )
          }
        >
          Return sale
        </Button>
      )}
      {c === "sales" && (
        <Button variant="ghost" onClick={() => setPrint(r)}>
          Receipt
        </Button>
      )}
      {c === "requisitions" &&
        r.status === "Pending" &&
        can(s, "inventory", "approve") && (
          <Button
            variant="ghost"
            onClick={() =>
              act(
                { type: "approveRequisition", id: r.id },
                "Requisition approved and stock distributed",
              )
            }
          >
            Approve & issue
          </Button>
        )}
      {c === "devices" && (
        <Button
          variant="ghost"
          onClick={() =>
            act({ type: "syncDevice", id: r.id }, "Device log preview updated")
          }
        >
          Refresh log preview
        </Button>
      )}
      {c === "documents" && (
        <Button variant="ghost" onClick={() => setPrint(r)}>
          Preview
        </Button>
      )}
      {c === "templates" && (
        <Button
          variant="ghost"
          onClick={() => setPrint({ ...r, templatePreview: true })}
        >
          Preview
        </Button>
      )}
      {c === "items" && (
        <Button
          variant="ghost"
          onClick={() => setPrint({ ...r, kind: "Inventory label" })}
        >
          Label
        </Button>
      )}
      {c === "employees" && sec.id === "cards" && (
        <Button
          variant="ghost"
          onClick={() => setPrint({ ...r, kind: "Employee identification" })}
        >
          ID card
        </Button>
      )}
      {c === "onlineExams" && r.status === "Published" && (
        <Button variant="ghost" onClick={() => setAttempt(r)}>
          Try exam
        </Button>
      )}
      {c === "omr" && r.status === "Pending" && r.attachment && (
        <Button
          variant="ghost"
          onClick={() =>
            act(
              {
                type: "save",
                collection: "omr",
                id: r.id,
                data: { status: "Reviewed", score: 82 },
              },
              "Marks preview ready: 82 marks",
            )
          }
        >
          Prepare marks preview
        </Button>
      )}
      {c === "omr" && r.status === "Reviewed" && (
        <Button
          variant="ghost"
          onClick={() =>
            act(
              {
                type: "omrTransfer",
                id: r.id,
                data: {
                  examId: s.tables.exams[0]?.id || "",
                  subject: "Mathematics",
                },
              },
              "Reviewed marks transferred",
            )
          }
        >
          Transfer marks
        </Button>
      )}
      {mutable &&
        can(s, m.id, "edit") &&
        !specialSections[m.id]?.includes(sec.id) && (
          <button
            className="icon-btn edit"
            aria-label={`Edit ${r.name}`}
            onClick={() => edit(r)}
          >
            <Pencil size={14} />
          </button>
        )}
      {mutable &&
        can(s, m.id, "edit") &&
        !specialSections[m.id]?.includes(sec.id) && (
          <button
            className="icon-btn danger-icon"
            aria-label={`Delete ${r.name}`}
            onClick={() => setRemove(r)}
          >
            <Trash2 size={14} />
          </button>
        )}
      <button
        className="icon-btn"
        aria-label={`View ${r.name}`}
        onClick={() => open(r)}
      >
        <Eye size={15} />
      </button>
    </>
  );
  const simple = (content: React.ReactNode) => (
    <>
      <PageHeader
        eyebrow={m.title}
        title={sec.title}
        description={m.description}
      />
      <ModuleTabs module={m} current={sec.id} />
      {content}
    </>
  );
  if (m.id === "reports")
    return simple(<Reports key={sec.id} category={sec.id} />);
  if (m.id === "administration" && sec.id === "institution")
    return simple(<InstitutionSettings />);
  if (m.id === "administration" && sec.id === "permissions")
    return simple(<Permissions />);
  if (m.id === "administration" && sec.id === "modules")
    return simple(<ModuleSettings />);
  if (m.id === "automation" && sec.id === "assistant")
    return simple(<AIWorkspace />);
  if (m.id === "automation" && sec.id === "forms")
    return simple(<FormBuilder />);
  if (m.id === "documents" && sec.id === "verify")
    return simple(<VerifyDocument />);
  if (m.id === "website" && sec.id === "preview")
    return simple(
      <Card
        title="Preview your school website"
        description="Published notices, content, admission applications and verification are connected to this workspace."
      >
        <Link className="btn primary" href="/school" target="_blank">
          Open public school website
        </Link>
      </Card>,
    );
  if (m.id === "transport" && sec.id === "tracking")
    return simple(<Tracking />);
  if (m.id === "accounting" && ["overview", "statements"].includes(sec.id))
    return simple(<FinancialStatements />);
  return (
    <>
      <PageHeader
        eyebrow={m.title}
        title={sec.title}
        description={m.description}
      >
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer size={15} />
          Print
        </Button>
        {(createAllowed || ["students", "administration"].includes(m.id)) &&
          can(s, m.id, "create") && (
            <Button variant="secondary" onClick={() => setImporting(true)}>
              <Download size={15} />
              Import
            </Button>
          )}
        {createAllowed && (
          <Button onClick={create}>
            <Plus size={16} />
            Add {sec.title.toLowerCase().replace(/^all /, "").replace(/s$/, "")}
          </Button>
        )}
      </PageHeader>
      <ModuleTabs module={m} current={sec.id} />
      {m.id === "exams" && sec.id === "marks" && <MarksImport />}
      {m.id === "exams" && sec.id === "tabulation" && <CombinedResults />}
      {m.id === "exams" && ["cards", "schedule"].includes(sec.id) && (
        <ExamDocuments />
      )}
      {m.id === "online-exams" && sec.id === "omr" && <OMRSheet />}
      {m.id === "attendance" && sec.id === "students" ? (
        <AttendanceWorkspace />
      ) : m.id === "exams" && sec.id === "marks" ? (
        <MarksWorkspace />
      ) : (
        <>
          {m.id === "fees" && ["collection", "online"].includes(sec.id) && (
            <FeeWorkspace />
          )}
          {m.id === "routine" && sec.id !== "periods" && <RoutineGrid />}
          {m.id === "website" && sec.id === "pages" && <PageBuilder />}
          {m.id === "hostel" && ["rooms", "residents"].includes(sec.id) && (
            <AllocationBoard kind="hostel" />
          )}
          {m.id === "transport" && sec.id === "allocation" && (
            <AllocationBoard kind="transport" />
          )}
          {m.id === "payroll" && ["monthly", "payments"].includes(sec.id) && (
            <Card
              title="December 2027 payroll"
              description="Salary structures, allowances, bonuses and deductions are applied once per employee."
            >
              <div className="filter-bar">
                <Button
                  onClick={() =>
                    act(
                      { type: "payrollGenerate" },
                      "Monthly salary sheet generated",
                    )
                  }
                >
                  Generate monthly payroll
                </Button>
                <Badge>
                  {rows.filter((r) => r.status === "Paid").length} paid
                </Badge>
                <span className="muted">
                  Net payroll:{" "}
                  {money(rows.reduce((n, r) => n + Number(r.amount || 0), 0))}
                </span>
              </div>
            </Card>
          )}
          {m.id === "students" && sec.id === "promotion" && (
            <Card
              title="Move students into a new academic session"
              description="Select enrollments below, preview the destination, then confirm. Previous session records stay intact."
            >
              <Button
                disabled={!selected.length}
                onClick={() => setPromoting(true)}
              >
                Promote {selected.length} selected students
              </Button>
            </Card>
          )}
          {m.id === "exams" &&
            ["results", "publication", "cards", "tabulation"].includes(
              sec.id,
            ) && <ResultActions />}
          {m.id === "online-exams" && sec.id === "omr" && (
            <div className="alert info">
              Upload an answer sheet, prepare a marks preview, review or edit
              marks, then transfer them to the first configured examination’s
              Mathematics register.
            </div>
          )}
          {m.id === "attendance" && sec.id === "devices" && (
            <div className="alert info">
              Manage attendance devices and review their log previews.
            </div>
          )}
          {m.id === "admissions" && sec.id === "overview" && (
            <div className="stats-grid">
              {["Submitted", "Under Review", "Selected", "Enrolled"].map(
                (status) => (
                  <Stat
                    key={status}
                    label={status}
                    value={rows.filter((r) => r.status === status).length}
                  />
                ),
              )}
            </div>
          )}
          {m.id === "fees" && sec.id === "overview" && (
            <div className="stats-grid">
              <Stat
                label="Total allocated"
                value={money(rows.reduce((n, r) => n + Number(r.amount), 0))}
              />
              <Stat
                label="Outstanding"
                value={money(
                  rows.reduce((n, r) => n + Number(r.outstanding), 0),
                )}
              />
              <Stat
                label="Settled invoices"
                value={rows.filter((r) => !r.outstanding).length}
              />
              <Stat
                label="Collection rate"
                value={`${rows.length ? Math.round((rows.filter((r) => !r.outstanding).length / rows.length) * 100) : 0}%`}
              />
            </div>
          )}
          <Table
            key={`${m.id}-${sec.id}`}
            rows={rows}
            columns={columns}
            onOpen={open}
            actions={actions}
            exportName={`${m.id}-${sec.id}`}
            selectable={m.id === "students" && sec.id === "promotion"}
            selected={selected}
            onSelect={setSelected}
          />
          {c === "devices" && (
            <Card title="Synchronization logs">
              <Table
                rows={s.tables.deviceLogs || []}
                columns={["name", "date", "description", "status"]}
              />
            </Card>
          )}
        </>
      )}
      {form && (
        <RecordForm
          key={form.record?.id || form.title}
          title={form.title}
          fields={form.fields}
          initial={form.record}
          onClose={() => setForm(undefined)}
          onSubmit={(data) =>
            act({
              type: "save",
              collection: form.collection,
              id: form.record?.id,
              data,
            })
          }
        />
      )}
      {detail &&
        (c === "students" ? (
          <StudentProfile
            student={detail}
            onClose={() => setDetail(undefined)}
          />
        ) : (
          <Detail record={detail} onClose={() => setDetail(undefined)} />
        ))}
      {remove && (
        <Confirm
          title={
            remove.workflow === "refund"
              ? "Refund this payment?"
              : "Delete this record?"
          }
          description={
            remove.workflow === "refund"
              ? "The full payment will be reversed, the invoice balance restored, and a refund journal retained."
              : "Linked records and financial history cannot be deleted."
          }
          onClose={() => setRemove(undefined)}
          onConfirm={() =>
            act(
              {
                type: remove.workflow === "refund" ? "refund" : "delete",
                collection: c,
                id: remove.id,
              },
              remove.workflow === "refund"
                ? "Refund recorded · balance and accounts updated"
                : "Record deleted",
            )
          }
        />
      )}
      {importing && (
        <ImportDialog
          collection={c}
          fields={
            c === "students"
              ? [
                  { key: "name", label: "Student name", required: true },
                  {
                    key: "guardianId",
                    label: "Guardian",
                    source: "guardians",
                    required: true,
                  },
                  { key: "className", label: "Class", required: true },
                  { key: "section", label: "Section", required: true },
                  { key: "gender", label: "Gender" },
                  { key: "phone", label: "Phone" },
                ]
              : fields
          }
          onClose={() => setImporting(false)}
        />
      )}
      {promoting && (
        <RecordForm
          title={`Promote ${selected.length} students`}
          fields={[
            {
              key: "session",
              label: "Destination session",
              type: "select",
              options: ["2026", "2027", "2028", "2029"],
              required: true,
            },
            {
              key: "className",
              label: "Destination class",
              type: "select",
              options: ["VI", "VII", "VIII", "IX", "X"],
              required: true,
            },
            {
              key: "section",
              label: "Section",
              type: "select",
              options: ["A", "B", "C"],
              required: true,
            },
          ]}
          onClose={() => setPromoting(false)}
          onSubmit={async (data) => {
            const success = await act(
              {
                type: "promote",
                ids: rows
                  .filter((r) => selected.includes(r.id))
                  .map((r) => String(r.studentId)),
                data,
              },
              "Students promoted · history preserved",
            );
            if (success) setSelected([]);
            return success;
          }}
        />
      )}
      {payStudent && (
        <Modal
          title="Collect student fees"
          onClose={() => setPayStudent("")}
          wide
        >
          <FeeWorkspace studentId={payStudent} />
        </Modal>
      )}
      {attempt && (
        <OnlineAttempt exam={attempt} onClose={() => setAttempt(undefined)} />
      )}
      {print &&
        (c === "payments" ? (
          <Receipt record={print} onClose={() => setPrint(undefined)} />
        ) : c === "payroll" ? (
          <Payslip record={print} onClose={() => setPrint(undefined)} />
        ) : c === "results" ? (
          <ReportCard result={print} onClose={() => setPrint(undefined)} />
        ) : c === "students" ? (
          <StudentCard student={print} onClose={() => setPrint(undefined)} />
        ) : (
          <GenericDocument record={print} onClose={() => setPrint(undefined)} />
        ))}
    </>
  );
}
export function ModuleTabs({
  module,
  current,
}: {
  module: Module;
  current: string;
}) {
  return (
    <nav className="tabs module-tabs" aria-label={`${module.title} sections`}>
      {module.sections.map((sec) => (
        <Link
          className={sec.id === current ? "active" : ""}
          href={`/${module.id}/${sec.id}`}
          key={sec.id}
        >
          {sec.title}
        </Link>
      ))}
    </nav>
  );
}
function ResultActions() {
  const s = useSchool(),
    [exam, setExam] = useState(s.tables.exams[0]?.id || "");
  return (
    <Card
      title="Examination result workflow"
      description="Process complete subject marks, approve the calculated grades, then publish to families."
    >
      <div className="filter-bar">
        <label>
          Examination
          <Select value={exam} onChange={(e) => setExam(e.target.value)}>
            {s.tables.exams.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </Select>
        </label>
        <Button
          variant="secondary"
          onClick={() =>
            act({ type: "processResults", id: exam }, "Results processed")
          }
        >
          Process results
        </Button>
        {can(s, "exams", "approve") && (
          <>
            <Button
              variant="secondary"
              onClick={() =>
                act({ type: "approveResults", id: exam }, "Results approved")
              }
            >
              Approve
            </Button>
            <Button
              onClick={() =>
                act(
                  { type: "publishResults", id: exam },
                  "Results published to portals",
                )
              }
            >
              Publish results
            </Button>
          </>
        )}
        <Link className="text-link" href="/exams/marks">
          Go to marks entry
        </Link>
      </div>
    </Card>
  );
}
export function VerifyDocument() {
  const s = useSchool(),
    [serial, setSerial] = useState(() =>
      typeof window === "undefined"
        ? ""
        : new URLSearchParams(window.location.search).get("serial") || "",
    ),
    [searched, setSearched] = useState(
      () =>
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).has("serial"),
    );
  const found = s.tables.documents.find(
    (d) => d.id.toLowerCase() === serial.trim().toLowerCase(),
  );
  return (
    <Card
      title="Verify an issued document"
      description="Check a serial number against the school’s issued documents."
    >
      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          setSearched(true);
        }}
      >
        <label>
          Document serial
          <input
            value={serial}
            onChange={(e) => {
              setSerial(e.target.value);
              setSearched(false);
            }}
            placeholder="e.g. DOC-27001"
            required
          />
        </label>
        <Button type="submit">Verify document</Button>
      </form>
      {searched &&
        (found ? (
          <div className="alert success">
            <strong>Document verified</strong>
            <p>
              {found.name} · {found.kind} · Issued {dateLabel(found.date)}
            </p>
            <small>Only public document metadata is shown.</small>
          </div>
        ) : (
          <div className="alert error">
            No issued document matches this serial number.
          </div>
        ))}
    </Card>
  );
}
function GenericDocument({
  record: r,
  onClose,
}: {
  record: Entity;
  onClose: () => void;
}) {
  const s = useSchool(),
    student = find(s, "students", r.studentId),
    template = r.templatePreview ? r : s.tables.templates[0];
  return (
    <PrintDocument title={String(r.kind || r.name)} onClose={onClose}>
      {r.kind === "Inventory label" ? (
        <div className="id-card">
          <h2>{r.name}</h2>
          <p>{r.id}</p>
          <p>Category: {r.category}</p>
          <p>Unit price: {money(r.price)}</p>
          <QR
            value={JSON.stringify({
              id: r.id,
              name: r.name,
              type: "school-inventory",
            })}
          />
          <small>Inventory reference label</small>
        </div>
      ) : r.kind === "Employee identification" ? (
        <div className="id-card">
          <Avatar name={r.name} size="large" />
          <h2>{r.name}</h2>
          <p>{r.id}</p>
          <p>{r.designation}</p>
          <p>{r.campus}</p>
        </div>
      ) : r.itemId ? (
        <>
          <h2>{r.name}</h2>
          <p>
            {find(s, "items", r.itemId)?.name} × {r.quantity}
          </p>
          <div className="document-total">
            Total <b>{money(r.amount)}</b>
          </div>
          <Badge>{r.status}</Badge>
        </>
      ) : (
        <>
          <div className="document-meta">
            <span>Serial: {r.id}</span>
            <span>{dateLabel(r.date || s.demoDate)}</span>
          </div>
          <h2 className="certificate-heading">
            {String(template?.heading || "School certificate")}
          </h2>
          <p className="certificate-body">
            {formatSchoolTemplate(
              String(
                template?.body ||
                  "This certifies that {{student}} is a student of our institution.",
              ),
              s.school.name,
              student?.name || "Student",
            )}
          </p>
          <p>Academic session: {r.session}</p>
          <p>Signatory: {String(template?.signature || "Head Teacher")}</p>
          {!r.templatePreview && (
            <div className="document-verification">
              <QR
                value={`${window.location.origin}/school/verify?serial=${encodeURIComponent(r.id)}`}
              />
              <small>Scan to verify document {r.id}</small>
            </div>
          )}
        </>
      )}
    </PrintDocument>
  );
}
