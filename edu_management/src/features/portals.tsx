"use client";
import { Select } from "@/components/select";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  Wallet,
} from "lucide-react";
import { useSchool } from "@/store/store";
import {
  balance,
  dateLabel,
  enrollment,
  find,
  money,
  scoped,
} from "@/lib/selectors";
import { Entity } from "@/types/domain";
import {
  act,
  Avatar,
  Badge,
  Button,
  Card,
  Empty,
  PageHeader,
  RecordForm,
  Stat,
  Table,
} from "@/components/ui";
import { FeeWorkspace, OnlineAttempt, Receipt } from "./workspaces";
import { ReportCard, StudentProfile } from "./student-profile";
const familyTabs = [
  "Overview",
  "Attendance",
  "Routine",
  "Homework",
  "Online classes",
  "Online exams",
  "Results",
  "Fees",
  "Library",
  "Activities",
  "Notices",
  "Messages",
  "Transport",
  "Hostel",
  "Leave",
  "Profile",
];
export function Portal({
  kind,
  tab = "overview",
}: {
  kind: "teacher" | "student" | "parent";
  tab?: string;
}) {
  const s = useSchool(),
    [form, setForm] = useState<{ kind: string; record?: Entity }>(),
    [receipt, setReceipt] = useState<Entity>(),
    [report, setReport] = useState<Entity>(),
    [attempt, setAttempt] = useState<Entity>(),
    [profile, setProfile] = useState(false);
  if (kind === "teacher") return <TeacherPortal />;
  const family = s.tables.students.filter(
      (st) => st.guardianId === s.context.guardianId,
    ),
    student =
      kind === "parent"
        ? family.find((st) => st.id === s.context.studentId) || family[0]
        : find(s, "students", s.context.studentId),
    en = student ? enrollment(s, student.id) : undefined;
  if (!student)
    return (
      <Empty
        title="No linked student"
        description="Choose a guardian with enrolled children using the current role controls."
      />
    );
  const attendance = s.tables.attendance.filter(
      (r) => r.studentId === student.id && r.session === s.context.session,
    ),
    invoices = s.tables.invoices.filter(
      (r) => r.studentId === student.id && r.session === s.context.session,
    ),
    homework = s.tables.homework.filter(
      (r) =>
        r.className === en?.className &&
        r.section === en?.section &&
        r.campus === student.campus &&
        r.session === s.context.session &&
        r.status === "Published",
    ),
    results = s.tables.results.filter(
      (r) => r.studentId === student.id && r.status === "Published",
    ),
    notices = s.tables.notices.filter(
      (r) =>
        r.status === "Published" &&
        ["All", "Public", kind === "parent" ? "Parents" : "Students"].includes(
          String(r.audience),
        ) &&
        (!r.className || r.className === en?.className),
    );
  const current = tab.toLowerCase().replaceAll("-", " ");
  const notifications = s.tables.notifications.filter(
    (n) => n.studentId === student.id && n.audience !== "Principal",
  );
  const renderHomework = () => (
    <div className="homework-cards">
      {homework.map((h) => {
        const submission = s.tables.submissions.find(
          (r) => r.homeworkId === h.id && r.studentId === student.id,
        );
        return (
          <Card key={h.id} title={h.name} description={String(h.subject)}>
            <p>{String(h.description || "")}</p>
            <div className="homework-meta">
              <span>
                <CalendarDays size={14} />
                {dateLabel(h.dueDate)}
              </span>
              <Badge>{submission?.status || "Assigned"}</Badge>
            </div>
            {submission && (
              <div className="alert info">
                {String(submission.answer || "File submitted")}
                {submission.status === "Evaluated" && (
                  <p>
                    Score: {String(submission.score)} ·{" "}
                    {String(submission.feedback || "")}
                  </p>
                )}
              </div>
            )}
            {kind === "student" && !submission && (
              <Button
                variant="secondary"
                onClick={() => setForm({ kind: "submission", record: h })}
              >
                Submit assignment <ArrowRight size={14} />
              </Button>
            )}
          </Card>
        );
      })}
      {!homework.length && <Empty title="No published homework" />}
    </div>
  );
  return (
    <>
      <PageHeader
        eyebrow={`${kind} portal`}
        title={
          kind === "parent"
            ? "A closer connection to their school day."
            : `Welcome back, ${student.name.split(" ")[0]}.`
        }
        description={
          kind === "parent"
            ? "The updates that matter, all in one place."
            : "Your learning, progress, and school life — together."
        }
      />
      <div className="portal-identity">
        <Avatar name={student.name} size="large" />
        <div>
          <h2>{student.name}</h2>
          <p>
            {student.id} · Class {en?.className || "—"} / {en?.section || "—"} ·{" "}
            {student.campus}
          </p>
        </div>
        {kind === "parent" && (
          <label className="field">
            My children
            <Select
              aria-label="Select child"
              value={student.id}
              onChange={(e) =>
                act(
                  { type: "context", data: { studentId: e.target.value } },
                  "Child switched",
                )
              }
            >
              {family.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </Select>
          </label>
        )}
        <Badge>{student.status}</Badge>
      </div>
      <nav className="tabs portal-tabs">
        {familyTabs.map((t) => (
          <Link
            key={t}
            className={current === t.toLowerCase() ? "active" : ""}
            href={`/${kind}/${t.toLowerCase().replaceAll(" ", "-")}`}
          >
            {t}
          </Link>
        ))}
      </nav>
      {current === "overview" && (
        <>
          <div className="stats-grid">
            <Stat
              label="Attendance"
              value={`${attendance.length ? Math.round((attendance.filter((a) => ["Present", "Late"].includes(a.status)).length / attendance.length) * 100) : 0}%`}
              icon={<ClipboardCheck size={19} />}
              color="green"
            />
            <Stat
              label="Latest GPA"
              value={results[0]?.gpa ?? "Not published"}
              icon={<GraduationCap size={19} />}
            />
            <Stat
              label="Outstanding fees"
              value={money(invoices.reduce((n, i) => n + balance(s, i), 0))}
              icon={<Wallet size={19} />}
              color="orange"
            />
            <Stat
              label="Assignments"
              value={
                homework.filter(
                  (h) =>
                    !s.tables.submissions.some(
                      (r) =>
                        r.homeworkId === h.id && r.studentId === student.id,
                    ),
                ).length
              }
              change="Awaiting submission"
              icon={<BookOpen size={19} />}
              color="purple"
            />
          </div>
          <div className="split-grid">
            <Card
              title="Recent updates"
              description="Connected to your school’s daily activity"
            >
              <div className="notice-list">
                {notifications.slice(0, 8).map((n) => (
                  <div className="portal-notification" key={n.id}>
                    <span className="notice-dot" />
                    <div>
                      <strong>{n.name}</strong>
                      <p>{String(n.body)}</p>
                      <small>{dateLabel(n.date)}</small>
                    </div>
                  </div>
                ))}
                {!notifications.length && (
                  <p className="muted">
                    New attendance, payment and academic updates will appear
                    here.
                  </p>
                )}
              </div>
            </Card>
            <Card title="Today’s classes">
              <div className="timeline">
                {s.tables.routines
                  .filter(
                    (r) =>
                      r.className === en?.className &&
                      r.section === en?.section &&
                      r.campus === student.campus &&
                      r.status === "Published" &&
                      r.day === "Sunday",
                  )
                  .map((r) => (
                    <div key={r.id}>
                      <i />
                      <span>
                        <strong>
                          {String(r.start)} · {String(r.subject)}
                        </strong>
                        <small>
                          {find(s, "employees", r.employeeId)?.name}
                        </small>
                      </span>
                    </div>
                  ))}
              </div>
              <Link className="text-link" href={`/${kind}/routine`}>
                View weekly routine <ArrowRight size={14} />
              </Link>
            </Card>
          </div>
          <h2 className="section-title">Upcoming homework</h2>
          {renderHomework()}
        </>
      )}
      {current === "attendance" && (
        <Table
          rows={attendance}
          columns={["date", "status"]}
          exportName="my-attendance"
        />
      )}
      {current === "routine" && (
        <Table
          rows={s.tables.routines.filter(
            (r) =>
              r.className === en?.className &&
              r.section === en?.section &&
              r.campus === student.campus &&
              r.status === "Published",
          )}
          columns={["day", "start", "end", "subject", "employeeId"]}
        />
      )}
      {current === "homework" && renderHomework()}
      {current === "online classes" && (
        <div className="homework-cards">
          {s.tables.online
            .filter(
              (r) =>
                r.className === en?.className && r.campus === student.campus,
            )
            .map((r) => (
              <Card key={r.id} title={r.name} description={dateLabel(r.date)}>
                <p>{String(r.subject)}</p>
                {/^https:\/\//.test(String(r.url)) ? (
                  <a
                    className="btn primary"
                    target="_blank"
                    rel="noreferrer"
                    href={String(r.url)}
                  >
                    Open class link
                  </a>
                ) : (
                  <p className="muted">
                    The teacher has not added a valid meeting link yet.
                  </p>
                )}
              </Card>
            ))}
          {!s.tables.online.length && (
            <Empty title="No online classes scheduled" />
          )}
        </div>
      )}
      {current === "online exams" && (
        <>
          <div className="homework-cards">
            {s.tables.onlineExams
              .filter(
                (e) =>
                  e.className === en?.className &&
                  e.status === "Published" &&
                  e.campus === student.campus,
              )
              .map((e) => {
                const done = s.tables.examAttempts.find(
                  (a) => a.examId === e.id && a.studentId === student.id,
                );
                return (
                  <Card
                    key={e.id}
                    title={e.name}
                    description={`${e.duration} minutes · ${e.subject}`}
                  >
                    <p>Interactive multiple-choice examination</p>
                    {done ? (
                      <Badge>Score: {String(done.score)}%</Badge>
                    ) : kind === "student" ? (
                      <Button onClick={() => setAttempt(e)}>
                        Start examination
                      </Button>
                    ) : (
                      <p className="muted">
                        Your child can take this examination from the student
                        portal.
                      </p>
                    )}
                  </Card>
                );
              })}
          </div>
          <h2 className="section-title">Examination routine</h2>
          <Table
            rows={s.tables.examSchedule.filter(
              (r) => find(s, "exams", r.examId)?.className === en?.className,
            )}
            columns={["name", "subject", "date", "start", "room"]}
          />
        </>
      )}
      {current === "results" && (
        <>
          <Table
            rows={results}
            columns={["examId", "total", "grade", "gpa", "rank", "status"]}
            actions={(r) => (
              <Button variant="ghost" onClick={() => setReport(r)}>
                Report card
              </Button>
            )}
          />
          <h2 className="section-title">Admit cards</h2>
          {s.tables.exams
            .filter((e) => e.className === en?.className)
            .map((e) => (
              <Button
                key={e.id}
                variant="secondary"
                onClick={() =>
                  setReport({
                    ...e,
                    studentId: student.id,
                    examId: e.id,
                    kind: "admit",
                  })
                }
              >
                View admit card · {e.name}
              </Button>
            ))}
        </>
      )}
      {current === "fees" && (
        <>
          <FeeWorkspace key={student.id} studentId={student.id} />
          <h2 className="section-title">Payment history & receipts</h2>
          <Table
            rows={s.tables.payments.filter((p) => p.studentId === student.id)}
            columns={["date", "amount", "method", "status", "refund"]}
            actions={(r) =>
              r.status === "Successful" && (
                <Button variant="ghost" onClick={() => setReceipt(r)}>
                  Receipt
                </Button>
              )
            }
          />
        </>
      )}
      {current === "library" && (
        <Table
          rows={s.tables.bookIssues.filter((r) => r.studentId === student.id)}
          columns={["bookId", "date", "dueDate", "status"]}
        />
      )}
      {current === "activities" && (
        <Table
          rows={s.tables.achievements.filter((r) => r.studentId === student.id)}
          columns={["name", "award", "date"]}
        />
      )}
      {current === "notices" && (
        <div className="homework-cards">
          {notices.map((n) => (
            <Card key={n.id} title={n.name} description={dateLabel(n.date)}>
              <p>{String(n.description)}</p>
            </Card>
          ))}
        </div>
      )}
      {current === "messages" && (
        <>
          <Card
            title="Teacher communication"
            action={
              kind === "parent" ? (
                <Button onClick={() => setForm({ kind: "chat" })}>
                  Write a message
                </Button>
              ) : undefined
            }
          >
            <div className="notice-list">
              {s.tables.chats
                .filter((r) => r.studentId === student.id)
                .map((m) => (
                  <div className="chat-message" key={m.id}>
                    <Avatar name={m.name} />
                    <div>
                      <strong>{m.name}</strong>
                      <p>{String(m.body)}</p>
                      <small>{dateLabel(m.date)}</small>
                    </div>
                  </div>
                ))}
              {!s.tables.chats.some((r) => r.studentId === student.id) && (
                <Empty title="No messages yet" />
              )}
            </div>
          </Card>
          <h2 className="section-title">Assigned teachers</h2>
          <Table
            rows={s.tables.assignments.filter(
              (a) =>
                a.className === en?.className &&
                a.section === en?.section &&
                a.campus === student.campus,
            )}
            columns={["employeeId", "subject"]}
          />
        </>
      )}
      {current === "transport" && (
        <Table
          rows={s.tables.transportAllocations
            .filter((a) => a.studentId === student.id)
            .map((a) => ({
              ...a,
              name: find(s, "routes", a.routeId)?.name || a.name,
              pickup: find(s, "routes", a.routeId)?.start || "",
            }))}
          columns={["name", "stop", "pickup", "status"]}
        />
      )}
      {current === "hostel" && (
        <Table
          rows={s.tables.hostelAllocations.filter(
            (a) => a.studentId === student.id,
          )}
          columns={["roomId", "bed", "status"]}
        />
      )}
      {current === "leave" && (
        <>
          <div className="section-header">
            <h2>Leave applications</h2>
            <Button onClick={() => setForm({ kind: "leave" })}>
              Apply for leave
            </Button>
          </div>
          <Table
            rows={s.tables.studentLeave.filter(
              (r) => r.studentId === student.id,
            )}
            columns={["name", "date", "end", "status"]}
          />
        </>
      )}
      {current === "profile" && (
        <Card
          title="Student profile"
          description="Your full connected academic record"
        >
          <Button onClick={() => setProfile(true)}>
            Open student 360° profile
          </Button>
          <dl className="detail-grid">
            <div>
              <dt>Guardian</dt>
              <dd>{find(s, "guardians", student.guardianId)?.name}</dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>{student.phone}</dd>
            </div>
          </dl>
        </Card>
      )}
      {form && (
        <RecordForm
          title={
            form.kind === "submission"
              ? "Submit assignment"
              : form.kind === "leave"
                ? "Apply for leave"
                : "Message a teacher"
          }
          fields={
            form.kind === "submission"
              ? [
                  { key: "answer", label: "Your answer", type: "textarea" },
                  {
                    key: "attachment",
                    label: "Attach your work",
                    type: "file",
                  },
                ]
              : form.kind === "leave"
                ? [
                    { key: "name", label: "Reason", required: true },
                    {
                      key: "date",
                      label: "Start date",
                      type: "date",
                      required: true,
                    },
                    {
                      key: "end",
                      label: "End date",
                      type: "date",
                      required: true,
                    },
                    { key: "description", label: "Details", type: "textarea" },
                  ]
                : [
                    {
                      key: "employeeId",
                      label: "Teacher",
                      type: "select",
                      source: "employees",
                      required: true,
                    },
                    {
                      key: "body",
                      label: "Message",
                      type: "textarea",
                      required: true,
                    },
                  ]
          }
          onClose={() => setForm(undefined)}
          onSubmit={(data) =>
            act(
              {
                type:
                  form.kind === "submission"
                    ? "portalSubmit"
                    : form.kind === "leave"
                      ? "portalLeave"
                      : "portalChat",
                data: {
                  ...data,
                  studentId: student.id,
                  ...(form.record ? { homeworkId: form.record.id } : {}),
                },
              },
              "Submitted to your school",
            )
          }
        />
      )}
      {receipt && (
        <Receipt record={receipt} onClose={() => setReceipt(undefined)} />
      )}
      {report &&
        (report.kind === "admit" ? (
          <AdmitCard record={report} onClose={() => setReport(undefined)} />
        ) : (
          <ReportCard result={report} onClose={() => setReport(undefined)} />
        ))}
      {attempt && (
        <OnlineAttempt exam={attempt} onClose={() => setAttempt(undefined)} />
      )}
      {profile && (
        <StudentProfile student={student} onClose={() => setProfile(false)} />
      )}
    </>
  );
}
function TeacherPortal() {
  const s = useSchool(),
    employee = find(s, "employees", s.context.employeeId),
    assignments = scoped(s, "assignments"),
    routines = scoped(s, "routines");
  return (
    <>
      <PageHeader
        eyebrow="Teacher workspace"
        title={`Good morning, ${employee?.name.split(" ")[0] || "teacher"}.`}
        description="A little structure for a day full of possibilities."
      />
      <div className="stats-grid">
        <Stat
          label="Assigned sections"
          value={assignments.length}
          icon={<GraduationCap size={20} />}
        />
        <Stat
          label="Classes this week"
          value={routines.length}
          icon={<CalendarDays size={20} />}
        />
        <Stat
          label="Assignment submissions"
          value={
            scoped(s, "submissions").filter((r) => r.status === "Submitted")
              .length
          }
          icon={<BookOpen size={20} />}
        />
        <Stat
          label="My attendance records"
          value={
            s.tables.staffAttendance.filter(
              (a) => a.employeeId === s.context.employeeId,
            ).length
          }
          icon={<ClipboardCheck size={20} />}
        />
      </div>
      <div className="workspace-links">
        {[
          ["Take attendance", "/attendance/students"],
          ["My routine", "/routine/teachers"],
          ["Lesson plans", "/learning/lessons"],
          ["Class diary", "/learning/diary"],
          ["Homework", "/learning/homework"],
          ["Evaluate submissions", "/learning/submissions"],
          ["Enter marks", "/exams/marks"],
          ["Online examinations", "/online-exams/exams"],
          ["Messages & notices", "/communication/chat"],
        ].map(([title, href]) => (
          <Link key={href} href={href}>
            {title}
            <ArrowRight size={17} />
          </Link>
        ))}
      </div>
      <div className="split-grid">
        <Card title="My assigned classes">
          <Table
            rows={assignments}
            columns={["className", "section", "subject"]}
          />
        </Card>
        <TeacherSelfService />
      </div>
      <Card title="My profile">
        <dl className="detail-grid">
          {employee &&
            [
              "name",
              "designation",
              "subject",
              "qualification",
              "phone",
              "email",
            ].map((k) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{String(employee[k] || "—")}</dd>
              </div>
            ))}
        </dl>
      </Card>
    </>
  );
}
function TeacherSelfService() {
  const s = useSchool(),
    [form, setForm] = useState(false),
    [slip, setSlip] = useState<Entity>();
  return (
    <Card
      title="Leave & payslips"
      action={
        <Button variant="secondary" onClick={() => setForm(true)}>
          Request leave
        </Button>
      }
    >
      <Table
        rows={s.tables.employeeLeave.filter(
          (r) => r.employeeId === s.context.employeeId,
        )}
        columns={["name", "date", "status"]}
      />
      <h3 className="mt">My payslips</h3>
      {s.tables.payroll
        .filter(
          (r) => r.employeeId === s.context.employeeId && r.status === "Paid",
        )
        .map((p) => (
          <Button key={p.id} variant="secondary" onClick={() => setSlip(p)}>
            {p.month} · {money(p.amount)}
          </Button>
        ))}
      {!s.tables.payroll.some(
        (r) => r.employeeId === s.context.employeeId && r.status === "Paid",
      ) && <p className="muted">Paid salary slips will appear here.</p>}
      {form && (
        <RecordForm
          title="Leave request"
          fields={[
            { key: "name", label: "Reason", required: true },
            { key: "date", label: "Start date", type: "date", required: true },
            { key: "end", label: "End date", type: "date", required: true },
          ]}
          onClose={() => setForm(false)}
          onSubmit={(d) =>
            act(
              {
                type: "teacherLeave",
                data: { ...d, employeeId: s.context.employeeId },
              },
              "Leave request submitted",
            )
          }
        />
      )}
      {slip && <Payslip record={slip} onClose={() => setSlip(undefined)} />}
    </Card>
  );
}
import { PrintDocument } from "@/components/ui";
export function Payslip({
  record,
  onClose,
}: {
  record: Entity;
  onClose: () => void;
}) {
  return (
    <PrintDocument title="Salary payslip" onClose={onClose}>
      <h2>{record.name}</h2>
      <p>
        {record.month} · {record.employeeId}
      </p>
      <div className="payment-summary">
        {["salary", "allowance", "bonus", "deduction"].map((k) => (
          <div key={k}>
            <span>{k}</span>
            <strong>{money(record[k])}</strong>
          </div>
        ))}
        <div className="total">
          <span>Net salary</span>
          <strong>{money(record.amount)}</strong>
        </div>
      </div>
      <Badge>{record.status}</Badge>
    </PrintDocument>
  );
}
function AdmitCard({
  record,
  onClose,
}: {
  record: Entity;
  onClose: () => void;
}) {
  const s = useSchool(),
    student = find(s, "students", record.studentId),
    en = student ? enrollment(s, student.id) : undefined;
  return (
    <PrintDocument title="Examination admit card" onClose={onClose}>
      <h2>{student?.name}</h2>
      <p>
        {student?.id} · Class {en?.className} · Section {en?.section} · Roll{" "}
        {en?.roll}
      </p>
      <h3>{record.name}</h3>
      <Table
        rows={s.tables.examSchedule.filter((r) => r.examId === record.examId)}
        columns={["subject", "date", "start", "room"]}
      />
      <p>
        Bring this card and your school ID. Arrive 20 minutes before the
        examination.
      </p>
    </PrintDocument>
  );
}
