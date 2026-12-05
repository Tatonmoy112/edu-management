"use client";
import { Select } from "@/components/select";
import { useEffect, useRef, useState } from "react";
import { CheckCheck, Clock, CreditCard, Save, Wallet } from "lucide-react";
import { useSchool } from "@/store/store";
import {
  balance,
  can,
  dateLabel,
  enrollment,
  find,
  money,
  netInvoice,
  paid,
  scoped,
} from "@/lib/selectors";
import { invoiceStatus } from "@/lib/commands";
import { CLASSES, Entity } from "@/types/domain";
import {
  act,
  Avatar,
  Badge,
  Button,
  Card,
  Empty,
  Modal,
  PrintDocument,
} from "@/components/ui";
export function AttendanceWorkspace() {
  const s = useSchool(),
    [className, setClass] = useState("VI"),
    [section, setSection] = useState("A"),
    [date, setDate] = useState(s.demoDate),
    [draft, setDraft] = useState<Record<string, string>>({}),
    [busy, setBusy] = useState(false);
  const students = scoped(s, "students").filter(
    (st) => st.className === className && st.section === section,
  );
  const value = (id: string) =>
    draft[id] ||
    s.tables.attendance.find((a) => a.studentId === id && a.date === date)
      ?.status ||
    "Unmarked";
  return (
    <>
      <Card
        title="Student attendance register"
        description="Mark today’s register, then save to update profiles and guardian alerts."
      >
        <div className="filter-bar">
          <label>
            Class
            <Select
              value={className}
              onChange={(e) => {
                setClass(e.target.value);
                setDraft({});
              }}
            >
              {CLASSES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </label>
          <label>
            Section
            <Select
              value={section}
              onChange={(e) => {
                setSection(e.target.value);
                setDraft({});
              }}
            >
              {["A", "B", "C"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </label>
          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setDraft({});
              }}
            />
          </label>
          <div className="filter-actions">
            <Button
              variant="secondary"
              onClick={() =>
                setDraft(
                  Object.fromEntries(students.map((st) => [st.id, "Present"])),
                )
              }
            >
              <CheckCheck size={15} />
              Mark all present
            </Button>
            <Button
              disabled={busy || !students.length || !date}
              onClick={async () => {
                setBusy(true);
                if (
                  await act(
                    {
                      type: "attendanceBatch",
                      data: {
                        records: JSON.stringify(
                          students
                            .filter((st) => value(st.id) !== "Unmarked")
                            .map((st) => ({
                              studentId: st.id,
                              date,
                              status: value(st.id),
                            })),
                        ),
                      },
                    },
                    "Attendance saved · profiles and alerts updated",
                  )
                )
                  setDraft({});
                setBusy(false);
              }}
            >
              <Save size={15} />
              Save attendance
            </Button>
          </div>
        </div>
        <div className="register-summary">
          {["Present", "Absent", "Late", "Leave", "Unmarked"].map((status) => (
            <span key={status}>
              <Badge>{status}</Badge>
              <b>{students.filter((st) => value(st.id) === status).length}</b>
            </span>
          ))}
        </div>
        <div className="attendance-grid">
          {students.map((st) => (
            <div className="attendance-row" key={st.id}>
              <Avatar name={st.name} />
              <div>
                <strong>{st.name}</strong>
                <small>
                  Roll {st.roll} · {st.id}
                </small>
              </div>
              <Select
                aria-label={`Attendance for ${st.name}`}
                value={value(st.id)}
                onChange={(e) =>
                  setDraft({ ...draft, [st.id]: e.target.value })
                }
              >
                <option>Unmarked</option>
                {["Present", "Absent", "Late", "Leave"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </Select>
            </div>
          ))}
        </div>
        {!students.length && (
          <Empty
            title="No students in this section"
            description="Choose an assigned class and section in the active campus."
          />
        )}
      </Card>
    </>
  );
}
export function FeeWorkspace({ studentId }: { studentId?: string }) {
  const s = useSchool(),
    [selected, setSelected] = useState(""),
    [amount, setAmount] = useState(""),
    [method, setMethod] = useState("Cash"),
    [outcome, setOutcome] = useState("Successful"),
    [receipt, setReceipt] = useState<Entity>(),
    [busy, setBusy] = useState(false);
  const invoices = (
      studentId
        ? s.tables.invoices.filter(
            (i) => i.studentId === studentId && i.session === s.context.session,
          )
        : scoped(s, "invoices")
    ).filter((i) => balance(s, i) > 0),
    invoice = invoices.find((i) => i.id === selected) || invoices[0];
  return (
    <>
      <div className="split-grid">
        <Card
          title="Fee collection counter"
          description="Record a payment against an outstanding invoice."
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!invoice) return;
              setBusy(true);
              const requestId = `PAY-${crypto.randomUUID().slice(0, 10)}`;
              if (
                await act(
                  {
                    type: "pay",
                    data: {
                      invoiceId: invoice.id,
                      amount: Math.round(
                        Number(amount || balance(s, invoice) / 100) * 100,
                      ),
                      method,
                      status: outcome,
                      requestId,
                    },
                  },
                  outcome === "Successful"
                    ? "Payment recorded · accounts and portal updated"
                    : `${outcome} attempt recorded · no funds collected`,
                )
              ) {
                if (outcome === "Successful")
                  setReceipt({
                    ...invoice,
                    id: requestId,
                    name: "Money receipt",
                    amount: Math.round(
                      Number(amount || balance(s, invoice) / 100) * 100,
                    ),
                    method,
                    status: "Successful",
                  });
                setAmount("");
              }
              setBusy(false);
            }}
          >
            <div className="field">
              <label htmlFor="invoice">Student & invoice</label>
              <Select
                id="invoice"
                value={invoice?.id || ""}
                onChange={(e) => {
                  setSelected(e.target.value);
                  setAmount("");
                }}
              >
                <option value="" disabled>
                  Select an unpaid invoice
                </option>
                {invoices.map((i) => (
                  <option key={i.id} value={i.id}>
                    {find(s, "students", i.studentId)?.name} · {i.name} ·{" "}
                    {money(balance(s, i))}
                  </option>
                ))}
              </Select>
            </div>
            {invoice ? (
              <>
                <div className="payment-student">
                  <Avatar
                    name={
                      find(s, "students", invoice.studentId)?.name || "Student"
                    }
                  />
                  <div>
                    <strong>
                      {find(s, "students", invoice.studentId)?.name}
                    </strong>
                    <small>
                      {String(invoice.studentId)} · Class{" "}
                      {enrollment(s, String(invoice.studentId))?.className}
                    </small>
                  </div>
                  <Badge>{invoiceStatus(s, invoice)}</Badge>
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="payAmount">Payment amount (৳)</label>
                    <input
                      id="payAmount"
                      type="number"
                      min="0.01"
                      step="0.01"
                      max={balance(s, invoice) / 100}
                      value={amount}
                      placeholder={String(balance(s, invoice) / 100)}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="payMethod">Payment method</label>
                    <Select
                      id="payMethod"
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                    >
                      {["Cash", "bKash", "Nagad", "Rocket", "Bank", "Card"].map(
                        (m) => (
                          <option key={m}>{m}</option>
                        ),
                      )}
                    </Select>
                  </div>
                  <div className="field full">
                    <label htmlFor="outcome">Payment outcome</label>
                    <Select
                      id="outcome"
                      value={outcome}
                      onChange={(e) => setOutcome(e.target.value)}
                    >
                      {["Successful", "Pending", "Failed"].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div className="alert info">
                  <CreditCard size={17} />
                  Payment entries update the school ledger.
                </div>
                <Button type="submit" disabled={busy}>
                  <Wallet size={16} />
                  {busy ? "Processing…" : "Confirm payment"}
                </Button>
              </>
            ) : (
              <Empty
                title="All fees are settled"
                description="There are no unpaid invoices in this selection."
              />
            )}
          </form>
        </Card>
        <Card
          title="Payment summary"
          description={invoice?.name || "Choose an invoice"}
        >
          {invoice ? (
            <div className="payment-summary">
              <div>
                <span>Original fee</span>
                <strong>{money(invoice.amount)}</strong>
              </div>
              <div>
                <span>Waiver</span>
                <strong>− {money(invoice.waiver)}</strong>
              </div>
              <div>
                <span>Fine</span>
                <strong>{money(invoice.fine)}</strong>
              </div>
              <div>
                <span>Net payable</span>
                <strong>{money(netInvoice(invoice))}</strong>
              </div>
              <div>
                <span>Already collected</span>
                <strong>{money(paid(s, invoice.id))}</strong>
              </div>
              <div className="total">
                <span>Outstanding balance</span>
                <strong>{money(balance(s, invoice))}</strong>
              </div>
              <div>
                <span>After this payment</span>
                <strong>
                  {money(
                    Math.max(
                      0,
                      balance(s, invoice) -
                        Math.round(
                          Number(amount || balance(s, invoice) / 100) * 100,
                        ),
                    ),
                  )}
                </strong>
              </div>
            </div>
          ) : (
            <Empty />
          )}
          <div className="payment-security">
            <CheckCheck size={20} />
            <span>
              Successful payments create a receipt, balanced journal entry, and
              guardian notification.
            </span>
          </div>
        </Card>
      </div>
      {receipt && (
        <Receipt record={receipt} onClose={() => setReceipt(undefined)} />
      )}
    </>
  );
}
export function Receipt({
  record,
  onClose,
}: {
  record: Entity;
  onClose: () => void;
}) {
  const s = useSchool();
  return (
    <PrintDocument title="Money receipt" onClose={onClose}>
      <div className="document-meta">
        <span>Receipt #{record.id}</span>
        <span>{dateLabel(record.date || s.demoDate)}</span>
      </div>
      <dl className="detail-grid">
        <div>
          <dt>Student</dt>
          <dd>{find(s, "students", record.studentId)?.name}</dd>
        </div>
        <div>
          <dt>Student ID</dt>
          <dd>{String(record.studentId)}</dd>
        </div>
        <div>
          <dt>Payment method</dt>
          <dd>{String(record.method)}</dd>
        </div>
        <div>
          <dt>Academic session</dt>
          <dd>{record.session}</dd>
        </div>
      </dl>
      <div className="document-total">
        Amount received <b>{money(record.amount)}</b>
      </div>
      {Number(record.refund) > 0 && <p>Refunded: {money(record.refund)}</p>}
    </PrintDocument>
  );
}
export function MarksWorkspace() {
  const s = useSchool(),
    [examId, setExam] = useState(s.tables.exams[0]?.id || ""),
    [subject, setSubject] = useState("Mathematics"),
    [draft, setDraft] = useState<Record<string, string>>({}),
    [busy, setBusy] = useState(false);
  const [absentDraft, setAbsentDraft] = useState<Record<string, boolean>>({});
  const exam = find(s, "exams", examId),
    students = scoped(s, "students").filter(
      (st) => st.className === exam?.className,
    ),
    existing = (id: string) =>
      s.tables.marks.find(
        (m) =>
          m.examId === examId && m.studentId === id && m.subject === subject,
      ),
    value = (id: string) => draft[id] ?? String(existing(id)?.score ?? "");
  const isAbsent = (id: string) =>
    absentDraft[id] ?? Boolean(existing(id)?.absent);
  const locked = s.tables.results.some(
    (r) => r.examId === examId && r.status === "Published",
  );
  return (
    <Card
      title="Subject-wise marks entry"
      description="Save marks for each subject, then process, approve, and publish results."
    >
      <div className="filter-bar">
        <label>
          Examination
          <Select
            value={examId}
            onChange={(e) => {
              setExam(e.target.value);
              setDraft({});
              setAbsentDraft({});
            }}
          >
            {s.tables.exams.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </Select>
        </label>
        <label>
          Subject
          <Select
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setDraft({});
              setAbsentDraft({});
            }}
          >
            {s.tables.subjects
              .filter((sub) => sub.className === exam?.className)
              .map((q) => (
                <option key={q.id}>{q.name}</option>
              ))}
          </Select>
        </label>
        <div className="filter-actions">
          <Button
            disabled={busy || locked || !students.length}
            onClick={async () => {
              const records = students
                .filter((st) => value(st.id) !== "" || isAbsent(st.id))
                .map((st) => ({
                  studentId: st.id,
                  examId,
                  subject,
                  score: isAbsent(st.id) ? 0 : Number(value(st.id)),
                  absent: isAbsent(st.id),
                }));
              setBusy(true);
              if (
                await act(
                  {
                    type: "marksBatch",
                    data: { records: JSON.stringify(records) },
                  },
                  "Marks saved",
                )
              )
                setDraft({});
              setBusy(false);
            }}
          >
            <Save size={15} />
            Save marks
          </Button>
        </div>
      </div>
      <div className="alert info">
        Maximum: {String(exam?.maxMarks || 100)} · Pass mark:{" "}
        {String(exam?.passMarks || 33)} ·{" "}
        {locked
          ? "Published marks are locked."
          : "Missing marks block result processing."}
      </div>
      <div className="marks-grid">
        {students.map((st) => (
          <div className="marks-row" key={st.id}>
            <Avatar name={st.name} />
            <span>
              <strong>{st.name}</strong>
              <small>
                {st.id} · Section {st.section}
              </small>
            </span>
            <input
              aria-label={`Marks for ${st.name}`}
              type="number"
              min={0}
              max={Number(exam?.maxMarks || 100)}
              disabled={locked || isAbsent(st.id)}
              value={isAbsent(st.id) ? 0 : value(st.id)}
              placeholder="—"
              onChange={(e) => setDraft({ ...draft, [st.id]: e.target.value })}
            />
            <small>/ {String(exam?.maxMarks || 100)}</small>
            <label className="exam-absent">
              <input
                type="checkbox"
                aria-label={`Absent in exam: ${st.name}`}
                disabled={locked}
                checked={isAbsent(st.id)}
                onChange={(e) =>
                  setAbsentDraft({ ...absentDraft, [st.id]: e.target.checked })
                }
              />
              Absent
            </label>
          </div>
        ))}
      </div>
      <div className="form-actions">
        <Button
          variant="secondary"
          disabled={!exam || locked}
          onClick={() =>
            act({ type: "processResults", id: examId }, "Results processed")
          }
        >
          Process results
        </Button>
        {can(s, "exams", "approve") && (
          <>
            <Button
              variant="secondary"
              disabled={locked}
              onClick={() =>
                act({ type: "approveResults", id: examId }, "Results approved")
              }
            >
              Approve results
            </Button>
            <Button
              disabled={locked}
              onClick={() =>
                act(
                  { type: "publishResults", id: examId },
                  "Results published to student and parent portals",
                )
              }
            >
              Publish results
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}
export function OnlineAttempt({
  exam,
  onClose,
}: {
  exam: Entity;
  onClose: () => void;
}) {
  const s = useSchool(),
    key = `shapla-attempt-${exam.id}-${s.context.studentId}`,
    questions = s.tables.questions.filter((q) => q.subject === exam.subject),
    [answers, setAnswers] = useState<Record<string, string>>(() => {
      try {
        return JSON.parse(localStorage.getItem(key) || "{}").answers || {};
      } catch {
        return {};
      }
    }),
    [deadline] = useState(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(key) || "{}");
        if (saved.deadline) return Number(saved.deadline);
      } catch {}
      return Date.now() + Number(exam.duration || 5) * 60000;
    }),
    [remaining, setRemaining] = useState(() =>
      Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
    ),
    [busy, setBusy] = useState(false);
  const submitted = useRef(false);
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  const submit = async () => {
    if (submitted.current) return;
    submitted.current = true;
    setBusy(true);
    if (
      await act(
        {
          type: "attempt",
          id: exam.id,
          data: {
            studentId: s.context.studentId,
            answers: JSON.stringify(answersRef.current),
          },
        },
        "Exam submitted and scored",
      )
    ) {
      localStorage.removeItem(key);
      onClose();
    } else {
      submitted.current = false;
      setBusy(false);
    }
  };
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify({ deadline, answers }));
  }, [answers, deadline, key]);
  useEffect(() => {
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) void submitRef.current();
    }, 1000);
    return () => clearInterval(timer);
  }, [deadline]);
  return (
    <Modal title={exam.name} onClose={onClose} wide>
      <div className="exam-top">
        <Badge>Interactive MCQ examination</Badge>
        <span className="exam-timer">
          <Clock size={16} />
          {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
        </span>
      </div>
      <p className="muted">
        Answers and the running deadline are retained if this dialog is
        reopened. It submits automatically when time expires.
      </p>
      {questions.map((q, i) => (
        <div className="question" key={q.id}>
          <h3>
            {i + 1}. {q.name}
          </h3>
          <div className="question-options">
            {["A", "B", "C", "D"]
              .filter((k) => q[`option${k}`])
              .map((k) => (
                <label
                  key={k}
                  className={answers[q.id] === k ? "selected" : ""}
                >
                  <input
                    type="radio"
                    name={q.id}
                    value={k}
                    checked={answers[q.id] === k}
                    onChange={() => setAnswers({ ...answers, [q.id]: k })}
                  />
                  <span>{k}.</span>
                  {String(q[`option${k}`])}
                </label>
              ))}
          </div>
        </div>
      ))}
      <div className="form-actions">
        <span className="muted">
          {Object.keys(answers).length} of {questions.length} answered
        </span>
        <Button disabled={busy || !questions.length} onClick={submit}>
          Submit examination
        </Button>
      </div>
    </Modal>
  );
}
export function RoutineGrid() {
  const s = useSchool(),
    [className, setClass] = useState("VI"),
    rows = scoped(s, "routines").filter((r) => r.className === className);
  return (
    <Card
      title="Your weekly timetable"
      description="Edit periods in the list below. Conflicting allocations are blocked."
    >
      <div className="filter-bar">
        <label>
          Class
          <Select value={className} onChange={(e) => setClass(e.target.value)}>
            {CLASSES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </label>
        <Badge>{rows.length} scheduled periods</Badge>
      </div>
      <div className="routine-grid">
        {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"].map((day) => (
          <div key={day}>
            <h3>{day}</h3>
            {rows
              .filter((r) => r.day === day)
              .map((r) => (
                <div className="routine-period" key={r.id}>
                  <small>
                    {String(r.start)}–{String(r.end)}
                  </small>
                  <strong>{String(r.subject)}</strong>
                  <span>
                    Section {r.section} ·{" "}
                    {find(s, "employees", r.employeeId)?.name}
                  </span>
                  <Badge>{r.status}</Badge>
                </div>
              ))}
            {!rows.some((r) => r.day === day) && (
              <p className="muted">No periods</p>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
export function AllocationBoard({ kind }: { kind: "hostel" | "transport" }) {
  const s = useSchool();
  return (
    <div className="allocation-grid">
      {scoped(s, kind === "hostel" ? "rooms" : "vehicles").map((resource) => {
        const allocations =
          kind === "hostel"
            ? s.tables.hostelAllocations.filter((a) => a.roomId === resource.id)
            : s.tables.transportAllocations.filter(
                (a) => find(s, "routes", a.routeId)?.vehicleId === resource.id,
              );
        return (
          <Card
            key={resource.id}
            title={resource.name}
            description={`${allocations.length} occupied · ${Number(resource.capacity) - allocations.length} available`}
          >
            <div className="beds">
              {Array.from({ length: Number(resource.capacity) }, (_, i) => (
                <span
                  key={i}
                  title={
                    kind === "hostel"
                      ? find(
                          s,
                          "students",
                          allocations.find((a) => Number(a.bed) === i + 1)
                            ?.studentId,
                        )?.name
                      : find(s, "students", allocations[i]?.studentId)?.name
                  }
                  className={
                    (
                      kind === "hostel"
                        ? allocations.some((a) => Number(a.bed) === i + 1)
                        : i < allocations.length
                    )
                      ? "occupied"
                      : ""
                  }
                >
                  {i + 1}
                </span>
              ))}
            </div>
            <p className="muted">
              {kind === "hostel"
                ? `Supervisor: ${resource.supervisor}`
                : `Driver: ${resource.driver}`}
            </p>
          </Card>
        );
      })}
    </div>
  );
}
export function Tracking() {
  const s = useSchool(),
    [step, setStep] = useState(0);
  return (
    <Card
      title="Route preview"
      description="View scheduled stops along the route."
    >
      <div className="route-map">
        <div className="map-road" />
        <div className="map-bus" style={{ left: `${12 + step * 22}%` }}>
          BUS 01
        </div>
        {["Dhanmondi 27", "Shankar", "School gate", "Main Campus"].map(
          (stop, i) => (
            <div className={`map-stop stop-${i}`} key={stop}>
              <i />
              {stop}
            </div>
          ),
        )}
        <span className="map-label">DHANMONDI · SCHOOL ROUTE</span>
      </div>
      <div className="form-actions">
        <span className="muted">
          {s.demoDate} · Position {step + 1} of 4
        </span>
        <Button onClick={() => setStep((step + 1) % 4)}>
          Preview next stop
        </Button>
      </div>
    </Card>
  );
}
