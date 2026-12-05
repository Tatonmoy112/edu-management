"use client";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from "recharts";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Plus,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { useSchool } from "@/store/store";
import { balance, can, dateLabel, money, scoped } from "@/lib/selectors";
import { Avatar, Badge, Card, PageHeader, Stat } from "@/components/ui";
import { PRODUCT_NAME } from "@/lib/branding";
export function Dashboard() {
  const s = useSchool(),
    students = scoped(s, "students"),
    attendance = scoped(s, "attendance").filter((a) => a.date === s.demoDate),
    invoices = scoped(s, "invoices"),
    payments = scoped(s, "payments").filter((p) => p.status === "Successful"),
    journals = scoped(s, "journals");
  const present = attendance.filter(
      (a) => a.status === "Present" || a.status === "Late",
    ).length,
    rate = attendance.length
      ? Math.round((present / attendance.length) * 1000) / 10
      : 0,
    collection = payments.reduce(
      (n, p) => n + Number(p.amount) - Number(p.refund || 0),
      0,
    ),
    outstanding = invoices.reduce((n, i) => n + balance(s, i), 0);
  const trend = Array.from({ length: 5 }, (_, i) => {
    const date = `2027-12-0${i + 1}`;
    return {
      day: `Dec ${i + 1}`,
      income: journals
        .filter(
          (j) =>
            j.date === date &&
            ["Fee Income", "Store Income"].includes(String(j.credit)),
        )
        .reduce((n, j) => n + Number(j.amount) / 100, 0),
      expense: journals
        .filter(
          (j) =>
            j.date === date &&
            ["Operating Expense", "Salary Expense"].includes(String(j.debit)),
        )
        .reduce((n, j) => n + Number(j.amount) / 100, 0),
    };
  });
  const classData = ["VI", "VII", "VIII", "IX", "X"].map((className) => ({
    class: `Class ${className}`,
    students: students.filter((st) => st.className === className).length,
  }));
  const applications = scoped(s, "applications").filter((a) =>
      ["Submitted", "Under Review"].includes(a.status),
    ),
    leaves = scoped(s, "employeeLeave").filter((l) => l.status === "Pending");
  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="A good day starts with a clear picture."
        description={`${dateLabel(s.demoDate)} · Here’s what’s happening at your school.`}
      >
        <Link className="btn secondary" href="/reports/institution">
          <CalendarDays size={15} />
          View reports
        </Link>
        {can(s, "admissions") && (
          <Link className="btn primary" href="/admissions/applications">
            <Plus size={16} />
            New admission
          </Link>
        )}
      </PageHeader>
      <div className="welcome-banner">
        <div>
          <span className="eyebrow light">{PRODUCT_NAME}</span>
          <h2>Connected school. Brighter futures.</h2>
          <p>
            Every classroom, every family, every school day — working together.
          </p>
          <Link href="/academics/calendar">
            Explore academic calendar <ArrowRight size={15} />
          </Link>
        </div>
        <div className="banner-art" aria-hidden="true">
          <div className="orbit one" />
          <div className="orbit two" />
          <div className="art-school">
            <GraduationCap size={62} />
            <span>LEARN · GROW · THRIVE</span>
          </div>
          <span className="art-spark s1">✦</span>
          <span className="art-spark s2">✧</span>
          <span className="art-dot" />
        </div>
      </div>
      <div className="stats-grid">
        <Stat
          label="Total students"
          value={students.length}
          change="Across the selected campus & session"
          icon={<Users size={19} />}
        />
        <Stat
          label="Attendance today"
          value={`${rate}%`}
          change={`${present} present / ${attendance.length} marked`}
          icon={<ClipboardCheck size={19} />}
          color="green"
        />
        <Stat
          label="Fees collected"
          value={money(collection)}
          change="Successful payments, less refunds"
          icon={<Wallet size={19} />}
          color="purple"
        />
        <Stat
          label="Outstanding fees"
          value={money(outstanding)}
          change={`${invoices.filter((i) => balance(s, i) > 0).length} invoices need attention`}
          icon={<Banknote size={19} />}
          color="orange"
        />
      </div>
      <div className="dashboard-main">
        <Card
          title="Income & expenses"
          description="December 2027 · recorded transactions"
          action={
            <span className="chart-legend">
              <i />
              Income <i className="orange" />
              Expenses
            </span>
          }
        >
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trend}
                margin={{ left: 0, right: 16, top: 20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#486ab8" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#486ab8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#edf0f5" />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#8691a6" }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#8691a6" }}
                  tickFormatter={(v) => `${Number(v) / 1000}k`}
                />
                <Tooltip
                  formatter={(v) => `৳${Number(v).toLocaleString()}`}
                  contentStyle={{ borderRadius: 12, fontSize: 12 }}
                />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="income"
                  stroke="#486ab8"
                  strokeWidth={3}
                  fill="url(#incomeFill)"
                />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="expense"
                  stroke="#eeac67"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footer">
            <span>
              <ArrowDownLeft size={16} /> Income{" "}
              <b>
                {money(
                  journals
                    .filter((j) =>
                      ["Fee Income", "Store Income"].includes(String(j.credit)),
                    )
                    .reduce((n, j) => n + Number(j.amount), 0),
                )}
              </b>
            </span>
            <span>
              <ArrowUpRight size={16} /> Expenses{" "}
              <b>
                {money(
                  journals
                    .filter((j) =>
                      ["Operating Expense", "Salary Expense"].includes(
                        String(j.debit),
                      ),
                    )
                    .reduce((n, j) => n + Number(j.amount), 0),
                )}
              </b>
            </span>
          </div>
        </Card>
        <Card
          title="Attention required"
          description="A little follow-up goes a long way"
          action={
            <span className="small-count">
              {applications.length +
                leaves.length +
                invoices.filter((i) => balance(s, i) > 0).length}
            </span>
          }
        >
          <div className="attention-list">
            {[
              {
                icon: <UserPlus size={19} />,
                title: "Admission applications",
                description: "Ready for your review",
                count: applications.length,
                href: "/admissions/applications",
                color: "blue",
              },
              {
                icon: <Wallet size={19} />,
                title: "Outstanding invoices",
                description: "Follow up with guardians",
                count: invoices.filter((i) => balance(s, i) > 0).length,
                href: "/fees/dues",
                color: "orange",
              },
              {
                icon: <Users size={19} />,
                title: "Leave applications",
                description: "Awaiting an approval",
                count: leaves.length,
                href: "/hr/leave",
                color: "purple",
              },
              {
                icon: <BookOpen size={19} />,
                title: "Examination results",
                description: "Review marks & publish results",
                count: scoped(s, "results").filter(
                  (r) => r.status !== "Published",
                ).length,
                href: "/exams/marks",
                color: "green",
              },
            ].map((item) => (
              <Link
                href={item.href}
                key={item.title}
                className="attention-item"
              >
                <span className={`stat-icon ${item.color}`}>{item.icon}</span>
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </div>
                <span className="attention-count">{item.count}</span>
                <ChevronRight size={14} />
              </Link>
            ))}
          </div>
          <div className="card-bottom-note">
            Summaries from your school records
          </div>
        </Card>
      </div>
      <div className="dashboard-bottom">
        <Card
          title="Students by class"
          description="An overview of your learning community"
        >
          <div className="chart-container short">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classData} barSize={26}>
                <CartesianGrid vertical={false} stroke="#edf0f5" />
                <XAxis
                  dataKey="class"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10 }}
                />
                <Tooltip cursor={{ fill: "#f5f7fc" }} />
                <Bar
                  isAnimationActive={false}
                  dataKey="students"
                  fill="#7d96cc"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card
          title="Upcoming events"
          description="Dates to keep on your radar"
          action={
            <Link href="/academics/calendar" className="text-link">
              View all <ArrowRight size={13} />
            </Link>
          }
        >
          <div className="event-list">
            {scoped(s, "calendar").map((e) => (
              <div className="event" key={e.id}>
                <span className="event-date">
                  <b>{String(e.date).slice(-2)}</b>DEC
                </span>
                <div>
                  <strong>{e.name}</strong>
                  <p>{dateLabel(e.date)}</p>
                  <Badge>{e.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card
          title="School updates"
          description="The latest from your workspace"
        >
          <div className="notice-list">
            {scoped(s, "notices")
              .filter((n) => n.status === "Published")
              .slice(0, 3)
              .map((n) => (
                <Link href="/communication/notices" key={n.id}>
                  <span className="notice-dot" />
                  <div>
                    <strong>{n.name}</strong>
                    <p>{String(n.description)}</p>
                    <small>{dateLabel(n.date)}</small>
                  </div>
                </Link>
              ))}
          </div>
          <Link href="/communication/notices" className="card-footer-link">
            Open notice board <ArrowRight size={14} />
          </Link>
        </Card>
      </div>
      <Card
        title="Recent activity"
        description="A connected view of changes across your school"
      >
        <div className="activity-list">
          {s.tables.activity.slice(0, 5).map((a) => (
            <div key={a.id}>
              <Avatar name={String(a.actor || "Admin")} />
              <span>
                <strong>{a.name}</strong>
                <small>{String(a.description)}</small>
              </span>
              <Badge>{a.actor}</Badge>
              <span className="muted">{dateLabel(a.date)}</span>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
