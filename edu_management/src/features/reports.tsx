"use client";
import { Select } from "@/components/select";
import { useState } from "react";
import { accountTotals } from "@/lib/commands";
import { balance, depreciation, money, scoped, stock } from "@/lib/selectors";
import { useSchool } from "@/store/store";
import { Entity } from "@/types/domain";
import { Badge, Card, Stat, Table } from "@/components/ui";

export function FinancialStatements() {
  const s = useSchool(),
    journals = scoped(s, "journals"),
    totals = accountTotals({ ...s, tables: { ...s.tables, journals } });
  const rows: Entity[] = s.tables.accounts.map((a) => ({
    ...a,
    debit: totals[a.id]?.debit || 0,
    credit: totals[a.id]?.credit || 0,
    amount: (totals[a.id]?.debit || 0) - (totals[a.id]?.credit || 0),
  }));
  const debit = rows.reduce((n, r) => n + Number(r.debit), 0),
    credit = rows.reduce((n, r) => n + Number(r.credit), 0);
  const sum = (category: string) =>
    rows
      .filter((r) => r.category === category)
      .reduce((n, r) => n + Number(r.amount), 0);
  const income = -sum("Income"),
    expenses = sum("Expense"),
    assets = sum("Asset"),
    liabilities = -sum("Liability"),
    equity = -sum("Equity");
  return (
    <>
      <div className="stats-grid">
        <Stat label="Income" value={money(income)} />
        <Stat label="Expenses" value={money(expenses)} />
        <Stat label="Surplus / deficit" value={money(income - expenses)} />
        <Stat
          label="Trial balance"
          value={debit === credit ? "Balanced" : "Check entries"}
          change={`${money(debit)} debit = ${money(credit)} credit`}
        />
      </div>
      <Card
        title="Trial balance"
        description="Every journal record contains matching debit and credit legs."
      >
        <Table
          rows={rows.map((r) => ({
            ...r,
            debit: money(r.debit),
            credit: money(r.credit),
          }))}
          columns={["name", "category", "debit", "credit", "amount"]}
          exportName="trial-balance"
        />
      </Card>
      <div className="split-grid">
        <Card title="Income statement">
          <div className="payment-summary">
            <div>
              <span>Total income</span>
              <strong>{money(income)}</strong>
            </div>
            <div>
              <span>Total expenditure</span>
              <strong>{money(expenses)}</strong>
            </div>
            <div className="total">
              <span>Surplus / deficit</span>
              <strong>{money(income - expenses)}</strong>
            </div>
          </div>
        </Card>
        <Card title="Balance sheet">
          <div className="payment-summary">
            <div>
              <span>Assets</span>
              <strong>{money(assets)}</strong>
            </div>
            <div>
              <span>Liabilities</span>
              <strong>{money(liabilities)}</strong>
            </div>
            <div>
              <span>Opening equity / funds</span>
              <strong>{money(equity)}</strong>
            </div>
            <div>
              <span>Retained surplus</span>
              <strong>{money(income - expenses)}</strong>
            </div>
            <div className="total">
              <span>Assets − liabilities − equity</span>
              <strong>
                {money(assets - liabilities - equity - income + expenses)}
              </strong>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
const catalogue: Record<
  string,
  { title: string; source: string; columns: string[] }[]
> = {
  institution: [
    {
      title: "Student register",
      source: "students",
      columns: ["name", "className", "section", "roll", "campus", "status"],
    },
    {
      title: "Admission conversion",
      source: "applications",
      columns: ["name", "className", "status"],
    },
    {
      title: "Branch comparison",
      source: "branches",
      columns: ["name", "students", "collection", "outstanding"],
    },
    {
      title: "Promotion history",
      source: "enrollments",
      columns: ["name", "session", "className", "section", "status"],
    },
  ],
  academic: [
    {
      title: "Subject marks",
      source: "marks",
      columns: ["studentId", "examId", "subject", "score", "status"],
    },
    {
      title: "Published results & merit",
      source: "results",
      columns: ["name", "total", "gpa", "rank", "outcome", "status"],
    },
    {
      title: "Attendance register",
      source: "attendance",
      columns: ["studentId", "date", "status"],
    },
    {
      title: "Syllabus coverage",
      source: "syllabus",
      columns: ["name", "className", "subject", "progress"],
    },
    {
      title: "Homework submissions",
      source: "submissions",
      columns: ["studentId", "homeworkId", "score", "status"],
    },
    {
      title: "Class routines",
      source: "routines",
      columns: ["className", "day", "start", "subject", "employeeId"],
    },
  ],
  financial: [
    {
      title: "Journal ledger",
      source: "journals",
      columns: ["name", "date", "debit", "credit", "amount"],
    },
    {
      title: "Outstanding fees",
      source: "invoices",
      columns: ["studentId", "name", "amount", "outstanding", "dueDate"],
    },
    {
      title: "Collection by method",
      source: "payments",
      columns: ["studentId", "date", "method", "amount", "refund", "status"],
    },
    {
      title: "Waivers & fines",
      source: "adjustments",
      columns: ["studentId", "kind", "amount", "date"],
    },
    {
      title: "Budget vs actual",
      source: "budget",
      columns: ["name", "budget", "actual", "variance"],
    },
  ],
  hr: [
    {
      title: "Employee directory",
      source: "employees",
      columns: ["name", "designation", "phone", "salary", "status"],
    },
    {
      title: "Staff attendance",
      source: "staffAttendance",
      columns: ["employeeId", "date", "clockIn", "clockOut", "status"],
    },
    {
      title: "Leave register",
      source: "employeeLeave",
      columns: ["employeeId", "date", "end", "status"],
    },
    {
      title: "Monthly payroll",
      source: "payroll",
      columns: [
        "employeeId",
        "month",
        "salary",
        "allowance",
        "bonus",
        "deduction",
        "amount",
        "status",
      ],
    },
  ],
  operations: [
    {
      title: "Stock balance",
      source: "items",
      columns: ["name", "stock", "cost", "price", "status"],
    },
    {
      title: "Stock movement ledger",
      source: "stockMovements",
      columns: ["itemId", "kind", "quantity", "date"],
    },
    {
      title: "Store sales & profit",
      source: "sales",
      columns: ["name", "quantity", "amount", "cost", "profit", "status"],
    },
    {
      title: "Asset valuation",
      source: "assets",
      columns: ["name", "cost", "depreciation", "bookValue"],
    },
    {
      title: "Library circulation",
      source: "bookIssues",
      columns: ["studentId", "bookId", "dueDate", "status"],
    },
    {
      title: "Transport allocations",
      source: "transportAllocations",
      columns: ["studentId", "routeId", "stop"],
    },
    {
      title: "Hostel occupancy",
      source: "hostelAllocations",
      columns: ["studentId", "roomId", "bed"],
    },
    {
      title: "Activity participation",
      source: "achievements",
      columns: ["studentId", "name", "award"],
    },
    {
      title: "Communication history",
      source: "messages",
      columns: ["name", "channel", "status", "date"],
    },
  ],
  government: [
    {
      title: "BANBEIS institution/student preview",
      source: "students",
      columns: ["name", "gender", "className", "section", "campus"],
    },
    {
      title: "EMIS institution preview",
      source: "branches",
      columns: ["name", "address", "phone"],
    },
    {
      title: "Stipend eligibility preview",
      source: "students",
      columns: ["name", "className", "guardianId", "status"],
    },
    {
      title: "Institutional attendance preview",
      source: "attendance",
      columns: ["studentId", "date", "status"],
    },
    {
      title: "MPO-oriented cash book preview",
      source: "journals",
      columns: ["name", "date", "debit", "credit", "amount"],
    },
    {
      title: "Board-format tabulation preview",
      source: "marks",
      columns: ["studentId", "examId", "subject", "score"],
    },
  ],
};
export function Reports({ category }: { category: string }) {
  const s = useSchool(),
    [index, setIndex] = useState(0),
    [className, setClass] = useState(""),
    [start, setStart] = useState(""),
    [end, setEnd] = useState("");
  const choices = catalogue[category] || catalogue.institution,
    report = choices[Math.min(index, choices.length - 1)];
  let rows: Entity[] = scoped(s, report.source);
  if (report.source === "invoices")
    rows = rows.map((i) => ({ ...i, outstanding: balance(s, i) }));
  if (report.source === "items")
    rows = rows.map((i) => ({ ...i, stock: stock(s, i.id) }));
  if (report.source === "assets")
    rows = rows.map((a) => ({
      ...a,
      depreciation: depreciation(s, a),
      bookValue: Number(a.cost) - depreciation(s, a),
    }));
  if (report.source === "sales")
    rows = rows.map((r) => ({
      ...r,
      profit: Number(r.amount) - Number(r.cost),
    }));
  if (report.source === "branches")
    rows = rows.map((b) => ({
      ...b,
      students: s.tables.students.filter((st) => st.campus === b.name).length,
      collection: s.tables.payments
        .filter((p) => p.campus === b.name && p.status === "Successful")
        .reduce((n, p) => n + Number(p.amount) - Number(p.refund || 0), 0),
      outstanding: s.tables.invoices
        .filter((i) => i.campus === b.name)
        .reduce((n, i) => n + balance(s, i), 0),
    }));
  if (report.source === "budget") {
    const actual = scoped(s, "journals")
      .filter((j) =>
        ["Operating Expense", "Salary Expense"].includes(String(j.debit)),
      )
      .reduce((n, j) => n + Number(j.amount), 0);
    rows = rows.map((r) => ({
      ...r,
      actual: money(actual),
      variance: money(Number(r.budget) - actual),
    }));
  }
  rows = rows.filter(
    (r) =>
      (!className || r.className === className) &&
      (!start || String(r.date || r.dueDate || "") >= start) &&
      (!end || String(r.date || r.dueDate || "") <= end),
  );
  return (
    <>
      <Card
        title="Report library"
        description="Select a report, apply filters, then export or print the current records."
      >
        <div className="filter-bar">
          <label>
            Report
            <Select
              value={index}
              onChange={(e) => setIndex(Number(e.target.value))}
            >
              {choices.map((r, i) => (
                <option key={r.title} value={i}>
                  {r.title}
                </option>
              ))}
            </Select>
          </label>
          <label>
            Class
            <Select
              value={className}
              onChange={(e) => setClass(e.target.value)}
            >
              <option value="">All classes</option>
              {["VI", "VII", "VIII", "IX", "X"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </label>
          <label>
            From date
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </label>
          <label>
            To date
            <input
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
          </label>
        </div>
        {category === "government" && (
          <div className="alert info">
            Review reporting formats and eligibility with the relevant
            authority. These previews use school records and are available for
            export.
          </div>
        )}
        <Badge>{rows.length} matching records</Badge>
      </Card>
      <Table
        key={report.title}
        rows={rows}
        columns={report.columns}
        exportName={report.title}
      />
      {category === "financial" && <FinancialStatements />}
    </>
  );
}
