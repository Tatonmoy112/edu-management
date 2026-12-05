"use client";
import { Select } from "@/components/select";
import { useState } from "react";
import { useSchool } from "@/store/store";
import { enrollment, find, scoped } from "@/lib/selectors";
import { Entity } from "@/types/domain";
import {
  act,
  Badge,
  Button,
  Card,
  ImportDialog,
  PrintDocument,
  Table,
} from "@/components/ui";

export function MarksImport() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Card
        title="Import assessment marks"
        description="Upload CSV/XLSX containing studentId, examId, subject and score. Invalid rows roll back the entire import."
      >
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Import marks spreadsheet
        </Button>
      </Card>
      {open && (
        <ImportDialog
          collection="marks"
          fields={[
            {
              key: "studentId",
              label: "Student",
              source: "students",
              required: true,
            },
            { key: "examId", label: "Exam", source: "exams", required: true },
            { key: "subject", label: "Subject", required: true },
            {
              key: "score",
              label: "Score",
              type: "number",
              min: 0,
              required: true,
            },
          ]}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
export function CombinedResults() {
  const s = useSchool(),
    [className, setClass] = useState("VI");
  const exams = s.tables.exams.filter(
      (e) => e.className === className && e.session === s.context.session,
    ),
    students = scoped(s, "students").filter((st) => st.className === className);
  const rows: Entity[] = students.map((st) => {
    const results = exams.map((e) => ({
      exam: e,
      result: s.tables.results.find(
        (r) =>
          r.studentId === st.id &&
          r.examId === e.id &&
          ["Approved", "Published"].includes(r.status),
      ),
    }));
    const complete = results.length > 0 && results.every((r) => r.result);
    const totalWeight = results.reduce(
      (n, r) => n + Number(r.exam.weight || 100),
      0,
    );
    return {
      ...st,
      combined: complete
        ? `${Math.round((results.reduce((n, r) => n + Number(r.result?.percent || 0) * Number(r.exam.weight || 100), 0) / totalWeight) * 100) / 100}%`
        : "Incomplete",
      assessments: results.filter((r) => r.result).length,
      status: complete ? "Completed" : "Pending",
    };
  });
  return (
    <Card
      title="Combined examination results"
      description="Weighted percentages use approved or published examinations in the current class/session. Missing assessments remain incomplete."
    >
      <div className="filter-bar">
        <label>
          Class
          <Select value={className} onChange={(e) => setClass(e.target.value)}>
            {["VI", "VII", "VIII", "IX", "X"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </label>
        <Badge>{exams.length} configured examinations</Badge>
      </div>
      {exams.map((exam) => (
        <div className="filter-bar" key={exam.id}>
          <span>{exam.name}</span>
          <label>
            Weight (%)
            <input
              type="number"
              aria-label={`Weight for ${exam.name}`}
              min={1}
              max={100}
              defaultValue={Number(exam.weight || 100)}
              onBlur={(e) => {
                const value = Number(e.target.value);
                if (value >= 1 && value <= 100)
                  void act(
                    {
                      type: "save",
                      collection: "exams",
                      id: exam.id,
                      data: { weight: value },
                    },
                    "Exam weighting saved",
                  );
              }}
            />
          </label>
        </div>
      ))}
      <Table
        rows={rows}
        columns={["name", "className", "assessments", "combined", "status"]}
        exportName="combined-examination-results"
      />
    </Card>
  );
}
export function ExamDocuments() {
  const s = useSchool(),
    [examId, setExam] = useState(s.tables.exams[0]?.id || ""),
    [studentId, setStudent] = useState("ST-27001"),
    [preview, setPreview] = useState<"admit" | "seats" | "blank">();
  const exam = find(s, "exams", examId),
    students = scoped(s, "students").filter(
      (st) => st.className === exam?.className,
    ),
    student = students.find((st) => st.id === studentId) || students[0],
    en = student ? enrollment(s, student.id) : undefined,
    schedule = scoped(s, "examSchedule").filter((r) => r.examId === examId);
  return (
    <>
      <Card
        title="Examination documents & seat plans"
        description="Generate a capacity-checked plan, preview admit cards, and print blank entry sheets."
      >
        <div className="filter-bar">
          <label>
            Examination
            <Select value={examId} onChange={(e) => setExam(e.target.value)}>
              {s.tables.exams.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </Select>
          </label>
          <label>
            Student
            <Select
              value={student?.id || ""}
              onChange={(e) => setStudent(e.target.value)}
            >
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} · {st.id}
                </option>
              ))}
            </Select>
          </label>
          <Button
            variant="secondary"
            disabled={!student}
            onClick={() => setPreview("admit")}
          >
            Preview admit card
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              act({ type: "generateSeats", id: examId }, "Seat plan generated")
            }
          >
            Generate seat plan
          </Button>
          <Button variant="secondary" onClick={() => setPreview("seats")}>
            Print seat plan
          </Button>
          <Button variant="secondary" onClick={() => setPreview("blank")}>
            Blank marksheet
          </Button>
        </div>
      </Card>
      {preview && (
        <PrintDocument
          title={
            preview === "admit"
              ? "Examination admit card"
              : preview === "seats"
                ? "Examination seat plan"
                : "Blank marks entry sheet"
          }
          onClose={() => setPreview(undefined)}
        >
          <h2>{exam?.name}</h2>
          {preview === "admit" ? (
            <>
              <h3 className="mt">{student?.name}</h3>
              <p>
                {student?.id} · Class {en?.className} · Section {en?.section} ·
                Roll {en?.roll}
              </p>
              <Table
                rows={schedule}
                columns={["subject", "date", "start", "room"]}
              />
              <p className="mt">
                Bring your school ID and admit card. Arrive 20 minutes before
                the examination.
              </p>
            </>
          ) : preview === "seats" ? (
            <Table
              rows={(s.tables.seats || []).filter(
                (r) => r.examId === examId && r.campus === s.context.campus,
              )}
              columns={[
                "studentId",
                "room",
                "seat",
                "className",
                "section",
                "roll",
              ]}
            />
          ) : (
            <Table
              rows={students.map((st) => ({
                ...st,
                marks: "________________",
                signature: "________________",
              }))}
              columns={["name", "section", "roll", "marks", "signature"]}
            />
          )}
        </PrintDocument>
      )}
    </>
  );
}
export function OMRSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Card
        title="OMR answer sheet"
        description="Print answer sheets for the configured examination."
      >
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Preview OMR sheet
        </Button>
      </Card>
      {open && (
        <PrintDocument title="OMR answer sheet" onClose={() => setOpen(false)}>
          <p>Name: ____________________ Student ID: ____________________</p>
          <div className="omr-grid">
            {Array.from({ length: 20 }, (_, i) => (
              <div key={i}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                {["A", "B", "C", "D"].map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            ))}
          </div>
          <small>Shade one answer per question clearly.</small>
        </PrintDocument>
      )}
    </>
  );
}
