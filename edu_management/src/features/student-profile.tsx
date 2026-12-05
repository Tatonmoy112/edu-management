"use client";
import { useState } from "react";
import { useSchool } from "@/store/store";
import { balance, enrollment, find, money } from "@/lib/selectors";
import { Entity } from "@/types/domain";
import { QR } from "@/components/qr-code";
import {
  Avatar,
  Badge,
  Card,
  Empty,
  Modal,
  PrintDocument,
  Table,
} from "@/components/ui";
export function StudentProfile({
  student,
  onClose,
}: {
  student: Entity;
  onClose: () => void;
}) {
  const s = useSchool(),
    [tab, setTab] = useState("Overview"),
    en = enrollment(s, student.id),
    guardian = find(s, "guardians", student.guardianId),
    invoices = s.tables.invoices.filter((i) => i.studentId === student.id),
    attendance = s.tables.attendance.filter((a) => a.studentId === student.id),
    results = s.tables.results.filter(
      (r) => r.studentId === student.id && r.status === "Published",
    );
  const tabs = [
    "Overview",
    "Personal",
    "Academics",
    "Guardians",
    "Attendance",
    "Results",
    "Fees",
    "Homework",
    "Library",
    "Transport",
    "Hostel",
    "Activities",
    "Documents",
  ];
  const config: Record<string, { rows: Entity[]; columns: string[] }> = {
    Academics: {
      rows: s.tables.enrollments.filter((e) => e.studentId === student.id),
      columns: ["session", "className", "section", "roll", "status"],
    },
    Attendance: { rows: attendance, columns: ["date", "status"] },
    Results: {
      rows: results,
      columns: ["examId", "total", "grade", "gpa", "rank", "status"],
    },
    Fees: {
      rows: invoices.map((i) => ({ ...i, outstanding: balance(s, i) })),
      columns: ["name", "amount", "waiver", "fine", "outstanding"],
    },
    Homework: {
      rows: s.tables.homework.filter(
        (h) =>
          h.className === en?.className &&
          h.section === en?.section &&
          h.campus === student.campus &&
          h.status === "Published",
      ),
      columns: ["name", "subject", "dueDate", "status"],
    },
    Library: {
      rows: s.tables.bookIssues.filter((i) => i.studentId === student.id),
      columns: ["bookId", "dueDate", "status"],
    },
    Transport: {
      rows: s.tables.transportAllocations.filter(
        (i) => i.studentId === student.id,
      ),
      columns: ["routeId", "stop", "status"],
    },
    Hostel: {
      rows: s.tables.hostelAllocations.filter(
        (i) => i.studentId === student.id,
      ),
      columns: ["roomId", "bed", "status"],
    },
    Activities: {
      rows: s.tables.achievements.filter((i) => i.studentId === student.id),
      columns: ["name", "award", "date"],
    },
    Documents: {
      rows: s.tables.documents.filter((i) => i.studentId === student.id),
      columns: ["name", "kind", "date", "status"],
    },
  };
  return (
    <Modal title="Student 360° profile" onClose={onClose} wide>
      <div className="detail-hero">
        <Avatar name={student.name} size="large" />
        <div>
          <h2>{student.name}</h2>
          <p>
            {student.id} · Class {en?.className || "—"} / {en?.section || "—"} ·
            Roll {en?.roll || "—"}
          </p>
          <small>
            {student.campus} · Session {s.context.session}
          </small>
        </div>
        <Badge>{student.status}</Badge>
      </div>
      <div className="tabs">
        {tabs.map((t) => (
          <button
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Overview" ? (
        <>
          <div className="mini-stats">
            <div>
              <span>Attendance</span>
              <strong>
                {attendance.length
                  ? Math.round(
                      (attendance.filter(
                        (a) => a.status === "Present" || a.status === "Late",
                      ).length /
                        attendance.length) *
                        100,
                    )
                  : 0}
                %
              </strong>
            </div>
            <div>
              <span>Outstanding fees</span>
              <strong>
                {money(invoices.reduce((n, i) => n + balance(s, i), 0))}
              </strong>
            </div>
            <div>
              <span>Latest GPA</span>
              <strong>{results[0]?.gpa ?? "Not published"}</strong>
            </div>
          </div>
          <dl className="detail-grid">
            <div>
              <dt>Guardian</dt>
              <dd>{guardian?.name}</dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>{guardian?.phone}</dd>
            </div>
            <div>
              <dt>Academic version</dt>
              <dd>{en?.version || "Bangla"}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{student.address || "Dhaka, Bangladesh"}</dd>
            </div>
          </dl>
          <Card title="Academic history">
            <div className="timeline">
              {s.tables.enrollments
                .filter((e) => e.studentId === student.id)
                .map((e) => (
                  <div key={e.id}>
                    <i />
                    <span>
                      <strong>
                        Session {e.session} · Class {e.className}
                      </strong>
                      <small>
                        Section {e.section} · {e.campus} · {e.status}
                      </small>
                    </span>
                  </div>
                ))}
            </div>
          </Card>
        </>
      ) : tab === "Personal" ? (
        <dl className="detail-grid">
          {["gender", "dob", "phone", "address"].map((k) => (
            <div key={k}>
              <dt>{k.toUpperCase()}</dt>
              <dd>{String(student[k] || "—")}</dd>
            </div>
          ))}
        </dl>
      ) : tab === "Guardians" ? (
        <dl className="detail-grid">
          {guardian &&
            Object.entries(guardian)
              .filter(([k]) =>
                ["name", "phone", "email", "relationship", "address"].includes(
                  k,
                ),
              )
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{String(v)}</dd>
                </div>
              ))}
        </dl>
      ) : config[tab] ? (
        <Table
          rows={config[tab].rows}
          columns={config[tab].columns}
          exportName={`${student.id}-${tab}`}
        />
      ) : (
        <Empty />
      )}
    </Modal>
  );
}
export function StudentCard({
  student,
  onClose,
  kind = "Student identification",
}: {
  student: Entity;
  onClose: () => void;
  kind?: string;
}) {
  const s = useSchool(),
    en = enrollment(s, student.id);
  return (
    <PrintDocument title={kind} onClose={onClose}>
      <div className="id-card">
        <Avatar name={student.name} size="large" />
        <h2>{student.name}</h2>
        <p>{student.id}</p>
        <p>
          Class {en?.className} · Section {en?.section} · Roll {en?.roll}
        </p>
        <strong>{student.campus}</strong>
        <p>Session {s.context.session}</p>
        <QR value={student.id} />
        <small>Student identification</small>
      </div>
    </PrintDocument>
  );
}
export function ReportCard({
  result,
  onClose,
}: {
  result: Entity;
  onClose: () => void;
}) {
  const s = useSchool(),
    student = find(s, "students", result.studentId),
    exam = find(s, "exams", result.examId);
  return (
    <PrintDocument title="Academic report card" onClose={onClose}>
      <div className="document-meta">
        <strong>
          {student?.name} · {String(result.studentId)}
        </strong>
        <span>{exam?.name}</span>
      </div>
      <Table
        rows={s.tables.marks.filter(
          (m) => m.studentId === result.studentId && m.examId === result.examId,
        )}
        columns={["subject", "score"]}
        exportName="report-card"
      />
      <div className="mini-stats">
        <div>
          <span>Total marks</span>
          <strong>{result.total}</strong>
        </div>
        <div>
          <span>Grade / GPA</span>
          <strong>
            {result.grade} / {result.gpa}
          </strong>
        </div>
        <div>
          <span>Merit position</span>
          <strong>{result.rank}</strong>
        </div>
      </div>
      <p>
        Result: <Badge>{result.outcome}</Badge>
      </p>
    </PrintDocument>
  );
}
