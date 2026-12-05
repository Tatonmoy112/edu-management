"use client";
import { Select } from "@/components/select";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import {
  ArrowRight,
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  GraduationCap,
  Menu,
  PanelLeftClose,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { modules, getModule, getSection } from "@/lib/modules";
import { can, dateLabel, scoped } from "@/lib/selectors";
import { clearFiles } from "@/lib/files";
import { reset, store, useSchool } from "@/store/store";
import { ROLES } from "@/types/domain";
import { act, Avatar, Badge, Button, Confirm, Empty, Modal } from "./ui";
import { Dashboard } from "@/features/dashboard";
import { ModulePage } from "@/features/module-page";
import { Portal } from "@/features/portals";
import { PublicSchool } from "@/features/public-school";
import { PRODUCT_NAME } from "@/lib/branding";
import { ProductBrand } from "./product-brand";
const tour = [
  {
    title: "See the big picture",
    body: "Start with enrollment, attendance and financial summaries calculated from your school’s shared records.",
    href: "/dashboard",
    role: "School Owner",
  },
  {
    title: "Welcome a new student",
    body: "Open Adnan Rahman’s selected application and choose Enroll. This creates the student, guardian link, enrollment and fees together.",
    href: "/admissions/enrollment",
    role: "Super Admin",
  },
  {
    title: "Record a school day",
    body: "Choose Class VI / Section A. Mark attendance and save. Absence rules create a guardian update without duplicate alerts.",
    href: "/attendance/students",
    role: "Teacher",
  },
  {
    title: "Make learning visible",
    body: "Create a homework assignment, set it to Published, then view it from the student and parent portals.",
    href: "/learning/homework",
    role: "Teacher",
  },
  {
    title: "Collect a payment",
    body: "Search an outstanding invoice. Record a partial payment and open the receipt. The same balance updates in accounting and the parent portal.",
    href: "/fees/collection",
    role: "Accountant",
  },
  {
    title: "Celebrate progress",
    body: "Subject marks are ready. Process results, approve them, and publish. Families can then open the same report cards.",
    href: "/exams/publication",
    role: "Principal",
  },
  {
    title: "See it through a parent’s eyes",
    body: "Switch between the two children in the seeded family. Review attendance, homework, fees, receipts and published results.",
    href: "/parent/overview",
    role: "Parent",
  },
  {
    title: "Bring the school together",
    body: "Explore payroll, library circulation, stock, transport and hostel allocation. Finish with connected management reports.",
    href: "/reports/institution",
    role: "School Owner",
  },
];
function ModuleIcon({ name, size = 18 }: { name: string; size?: number }) {
  const Icon =
    (Icons as unknown as Record<string, React.ComponentType<{ size: number }>>)[
      name
    ] || BookOpen;
  return <Icon size={size} />;
}
export function SchoolApp() {
  const s = useSchool(),
    path = usePathname(),
    router = useRouter(),
    parts = path.split("/").filter(Boolean),
    moduleId = parts[0] || "dashboard",
    sectionId = parts[1],
    m = getModule(moduleId),
    sec = getSection(moduleId, sectionId),
    [collapsed, setCollapsed] = useState(false),
    [mobile, setMobile] = useState(false),
    [open, setOpen] = useState<string[]>([]),
    [search, setSearch] = useState(""),
    [searchOpen, setSearchOpen] = useState(false),
    [notifications, setNotifications] = useState(false),
    [resetting, setResetting] = useState(false),
    [guided, setGuided] = useState(false),
    [step, setStep] = useState(0);
  useEffect(() => {
    if (/^#[0-9a-f]{6}$/i.test(s.school.primary))
      document.documentElement.style.setProperty("--primary", s.school.primary);
  }, [s.school.primary]);
  if (moduleId === "school")
    return (
      <PublicSchool key={sectionId || "home"} page={sectionId || "home"} />
    );
  if (moduleId === "login") return <Login />;
  const portal = ["teacher", "student", "parent"].includes(moduleId),
    visible = modules.filter(
      (mod) =>
        can(s, mod.id) &&
        (!s.disabledModules.includes(mod.id) || mod.id === "administration"),
    ),
    unread = s.tables.notifications.filter(
      (n) =>
        n.status === "Unread" &&
        (!["Parent", "Student"].includes(s.context.role) ||
          n.guardianId === s.context.guardianId ||
          n.studentId === s.context.studentId),
    );
  const switchRole = async (role: string) => {
    const destination =
      role === "Parent"
        ? "/parent/overview"
        : role === "Student"
          ? "/student/overview"
          : ["Teacher", "Class Teacher"].includes(role)
            ? "/teacher"
            : role === "Website Administrator"
              ? "/website/pages"
              : role === "Librarian"
                ? "/library/books"
                : role === "Store Manager"
                  ? "/inventory/items"
                  : role === "Transport Manager"
                    ? "/transport/vehicles"
                    : role === "Hostel Manager"
                      ? "/hostel/rooms"
                      : role === "Cashier"
                        ? "/fees/collection"
                        : "/dashboard";
    await act({ type: "context", data: { role } }, `Current role ${role}`);
    router.push(destination);
  };
  const searchResults = [
    ...visible.flatMap((mod) =>
      mod.sections.length
        ? mod.sections.map((section) => ({
            title: section.title,
            subtitle: mod.title,
            href: `/${mod.id}/${section.id}`,
          }))
        : [{ title: mod.title, subtitle: mod.group, href: `/${mod.id}` }],
    ),
    ...(can(s, "students")
      ? scoped(s, "students").map((st) => ({
          title: st.name,
          subtitle: st.id,
          href: "/students/directory",
        }))
      : []),
  ]
    .filter((r) =>
      `${r.title} ${r.subtitle}`.toLowerCase().includes(search.toLowerCase()),
    )
    .slice(0, 10);
  return (
    <div
      className={`app-shell ${collapsed ? "collapsed" : ""} ${portal ? "portal-shell" : ""}`}
    >
      {mobile && (
        <div className="sidebar-backdrop" onClick={() => setMobile(false)} />
      )}
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <Link
          href="/dashboard"
          className="brand sidebar-brand"
          aria-label={PRODUCT_NAME}
          title={collapsed ? PRODUCT_NAME : undefined}
        >
          <ProductBrand compact={collapsed} />
        </Link>
        {!collapsed && (
          <div className="campus-card">
            <span className="campus-icon">
              <Icons.School size={19} />
            </span>
            <div>
              <strong>{s.school.name}</strong>
              <small>School workspace</small>
            </div>
            <ShieldCheck size={15} />
          </div>
        )}
        <nav className="sidebar-nav" aria-label="Main navigation">
          {Array.from(new Set(visible.map((mod) => mod.group))).map((group) => (
            <div key={group}>
              {!collapsed && <div className="nav-group-label">{group}</div>}
              {visible
                .filter((mod) => mod.group === group)
                .map((mod) => {
                  const active = mod.id === moduleId,
                    isOpen = open.includes(mod.id) || active;
                  return (
                    <div key={mod.id} className="nav-module">
                      {mod.sections.length ? (
                        <button
                          className={`nav-parent ${active ? "active" : ""}`}
                          title={collapsed ? mod.title : undefined}
                          onClick={() => {
                            if (collapsed)
                              router.push(`/${mod.id}/${mod.sections[0].id}`);
                            else
                              setOpen(
                                isOpen
                                  ? open.filter((id) => id !== mod.id)
                                  : [...open, mod.id],
                              );
                          }}
                        >
                          <span className="nav-icon">
                            <ModuleIcon name={mod.icon} />
                          </span>
                          {!collapsed && (
                            <>
                              <span>{mod.title}</span>
                              <ChevronDown
                                size={13}
                                className={isOpen ? "rotated" : ""}
                              />
                            </>
                          )}
                        </button>
                      ) : (
                        <Link
                          className={`nav-parent ${active ? "active" : ""}`}
                          href={`/${mod.id}`}
                          onClick={() => setMobile(false)}
                          title={collapsed ? mod.title : undefined}
                        >
                          <span className="nav-icon">
                            <ModuleIcon name={mod.icon} />
                          </span>
                          {!collapsed && <span>{mod.title}</span>}
                        </Link>
                      )}
                      {mod.sections.length > 0 && !collapsed && isOpen && (
                        <div className="nav-children">
                          {mod.sections.map((section) => (
                            <Link
                              key={section.id}
                              className={
                                active && sec?.id === section.id ? "active" : ""
                              }
                              href={`/${mod.id}/${section.id}`}
                              onClick={() => setMobile(false)}
                            >
                              <i />
                              {section.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          ))}
        </nav>
        {!collapsed && (
          <div className="sidebar-help">
            <span>
              <CircleHelp size={18} />
            </span>
            <h4>A little help getting started?</h4>
            <p>Take a guided tour of your school’s connected workflows.</p>
            <Button variant="secondary" onClick={() => setGuided(true)}>
              Product tour <ArrowRight size={13} />
            </Button>
          </div>
        )}
        <div className="sidebar-footer">
          <span className="demo-dot" />
          {!collapsed && (
            <>
              WORKSPACE <small>v1.0</small>
            </>
          )}
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button
            className="icon-btn sidebar-toggle"
            aria-label="Toggle sidebar"
            onClick={() => {
              if (window.innerWidth < 1000) setMobile(!mobile);
              else setCollapsed(!collapsed);
            }}
          >
            {collapsed ? <Menu size={20} /> : <PanelLeftClose size={20} />}
          </button>
          <div className="topbar-location">
            <span>Workspace</span>
            <ChevronRight size={12} />
            <strong>{m?.title || "Page"}</strong>
          </div>
          <div className="topbar-right">
            <div className="global-search">
              <Search size={16} />
              <input
                aria-label="Search workspace"
                placeholder="Search your workspace…"
                value={search}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchOpen(false);
                }}
              />
              <kbd>⌘ K</kbd>
              {searchOpen && (
                <>
                  <div
                    className="search-dismiss"
                    onClick={() => setSearchOpen(false)}
                  />
                  <div className="search-results">
                    <small>QUICK NAVIGATION</small>
                    {searchResults.map((r, i) => (
                      <Link
                        key={`${r.href}${i}`}
                        href={r.href}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearch("");
                        }}
                      >
                        <Search size={14} />
                        <span>
                          {r.title}
                          <small>{r.subtitle}</small>
                        </span>
                        <ArrowRight size={13} />
                      </Link>
                    ))}
                    {!searchResults.length && (
                      <p>No matching screens or students.</p>
                    )}
                  </div>
                </>
              )}
            </div>
            <Select
              className="context-select"
              variant="compact"
              aria-label="Select campus"
              value={s.context.campus}
              onChange={(e) =>
                act(
                  { type: "context", data: { campus: e.target.value } },
                  "Campus changed",
                )
              }
            >
              <option>All campuses</option>
              {s.tables.branches.map((b) => (
                <option key={b.id}>{b.name}</option>
              ))}
            </Select>
            <Select
              className="session-select"
              variant="compact"
              aria-label="Academic session"
              value={s.context.session}
              onChange={(e) =>
                act(
                  { type: "context", data: { session: e.target.value } },
                  "Academic session changed",
                )
              }
            >
              {Array.from(
                new Set([
                  "2026",
                  "2027",
                  "2028",
                  ...s.tables.sessions.map((r) => r.name),
                ]),
              )
                .sort()
                .map((year) => (
                  <option key={year}>{year}</option>
                ))}
            </Select>
            <button
              className="notification-button icon-btn"
              aria-label="Open notifications"
              onClick={() => setNotifications(true)}
            >
              <Bell size={19} />
              {unread.length > 0 && <i />}
            </button>
            <div className="identity">
              <Avatar name={s.context.role} />
              <label>
                <span>Current role</span>
                <Select
                  aria-label="Current role"
                  value={s.context.role}
                  onChange={(e) => switchRole(e.target.value)}
                >
                  {ROLES.map((role) => (
                    <option key={role}>{role}</option>
                  ))}
                </Select>
              </label>
            </div>
          </div>
        </header>
        <div className="workspace-meta">
          <span>Workspace date: {dateLabel(s.demoDate)}</span>
          <div>
            <button onClick={() => setGuided(true)}>
              <Play size={12} /> Product tour
            </button>
            <Link href="/school" target="_blank">
              School website <ArrowRight size={12} />
            </Link>
          </div>
        </div>
        <main
          className="workspace-content"
          key={`${moduleId}-${sectionId || ""}`}
        >
          {moduleId === "administration" &&
            can(s, "administration", "edit") && (
              <div className="workspace-admin-actions">
                <Button variant="secondary" onClick={() => setResetting(true)}>
                  <RotateCcw size={14} /> Restore initial data
                </Button>
              </div>
            )}
          {!m ? (
            <Empty
              title="Page not found"
              description="Choose a workspace from the navigation."
            />
          ) : !can(s, moduleId) ? (
            <div className="access-denied">
              <ShieldCheck size={42} />
              <h1>This workspace is outside your current role.</h1>
              <p>Use the role selector to explore another team’s experience.</p>
              <Link className="btn primary" href="/login">
                Choose a role
              </Link>
            </div>
          ) : moduleId === "dashboard" ? (
            <Dashboard />
          ) : portal ? (
            <Portal
              kind={moduleId as "teacher" | "student" | "parent"}
              tab={sectionId}
            />
          ) : sec ? (
            <ModulePage module={m} section={sec} />
          ) : (
            <Empty />
          )}
        </main>
        <footer className="app-footer">
          <span>
            © 2027 {PRODUCT_NAME} <span>· School management, connected.</span>
          </span>
          <span>
            Built for better school days{" "}
            <span className="footer-flower">✦</span>
          </span>
        </footer>
      </div>
      {notifications && (
        <Modal
          title="Your school updates"
          onClose={() => setNotifications(false)}
        >
          <div className="notification-list">
            {unread.slice(0, 30).map((n) => (
              <div key={n.id}>
                <span className="notice-dot" />
                <span>
                  <strong>{n.name}</strong>
                  <p>{String(n.body)}</p>
                  <small>{dateLabel(n.date)}</small>
                </span>
              </div>
            ))}
            {!unread.length && (
              <Empty
                title="You’re all caught up"
                description="New school activity will appear here."
              />
            )}
          </div>
          <div className="form-actions">
            <Button
              onClick={() =>
                act(
                  { type: "readNotifications" },
                  "Notifications marked as read",
                )
              }
            >
              Mark as read
            </Button>
          </div>
        </Modal>
      )}
      {guided && (
        <Modal
          title="A connected school, in eight steps"
          onClose={() => setGuided(false)}
        >
          <div className="tour-progress">
            {tour.map((t, i) => (
              <button
                key={t.title}
                className={i === step ? "active" : ""}
                onClick={() => setStep(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <Badge>
            STEP {step + 1} OF {tour.length}
          </Badge>
          <h2 className="mt">{tour[step].title}</h2>
          <p className="tour-body">{tour[step].body}</p>
          <div className="form-actions">
            <Button
              variant="secondary"
              disabled={!step}
              onClick={() => setStep(step - 1)}
            >
              Previous
            </Button>
            <Button
              onClick={async () => {
                await act(
                  {
                    type: "context",
                    data: {
                      role: tour[step].role,
                      campus: "Main Campus",
                      session: "2027",
                      studentId: "ST-27001",
                      guardianId: "G1",
                      employeeId: "EMP-1",
                    },
                  },
                  `Current role: ${tour[step].role}`,
                );
                router.push(tour[step].href);
                setGuided(false);
                if (step < tour.length - 1) setStep(step + 1);
              }}
            >
              Open this workspace <ArrowRight size={15} />
            </Button>
          </div>
        </Modal>
      )}
      {resetting && (
        <Confirm
          title="Restore initial data?"
          description="This clears this browser’s records, attachments, exam drafts and preferences, then restores the initial school data."
          onClose={() => setResetting(false)}
          onConfirm={async () => {
            try {
              await clearFiles();
              for (let i = localStorage.length - 1; i >= 0; i--) {
                const key = localStorage.key(i);
                if (key?.startsWith("shapla-")) localStorage.removeItem(key);
              }
              store.dispatch(reset());
              router.push("/dashboard");
              setStep(0);
              toast.success("Initial school data restored");
              return true;
            } catch (e) {
              toast.error((e as Error).message);
              return false;
            }
          }}
        />
      )}
    </div>
  );
}
function Login() {
  const s = useSchool(),
    router = useRouter();
  return (
    <div className="login-page">
      <div className="login-story">
        <Link href="/school" className="brand" aria-label={PRODUCT_NAME}>
          <ProductBrand />
        </Link>
        <div>
          <span className="eyebrow light">ONE SCHOOL. EVERY POSSIBILITY.</span>
          <h1>
            Great school days
            <br />
            start together.
          </h1>
          <p>
            A connected workspace for your classrooms, your team, and your
            school community.
          </p>
          <div className="login-decoration">
            <GraduationCap size={100} />
          </div>
        </div>
        <small>Your school community, connected.</small>
      </div>
      <main>
        <Badge>SCHOOL WORKSPACE</Badge>
        <h1>Welcome to your school.</h1>
        <p>
          Choose a role to open {s.school.name} in {PRODUCT_NAME}.
        </p>
        <div className="login-identities">
          {[
            {
              role: "School Owner",
              body: "The big picture, with every detail connected.",
              icon: "ChartNoAxesCombined",
            },
            {
              role: "Super Admin",
              body: "Manage your entire school, from one workspace.",
              icon: "ShieldCheck",
            },
            {
              role: "Teacher",
              body: "Your classes, daily teaching and student progress.",
              icon: "Presentation",
            },
            {
              role: "Accountant",
              body: "Clear fees, reliable accounts and timely payroll.",
              icon: "Wallet",
            },
            {
              role: "Parent",
              body: "Stay connected to your children’s school days.",
              icon: "HeartHandshake",
            },
            {
              role: "Student",
              body: "Learning, assignments and achievements.",
              icon: "Backpack",
            },
          ].map((item) => (
            <button
              key={item.role}
              onClick={async () => {
                await act(
                  { type: "context", data: { role: item.role } },
                  `Welcome, ${item.role}`,
                );
                router.push(
                  item.role === "Parent"
                    ? "/parent/overview"
                    : item.role === "Student"
                      ? "/student/overview"
                      : item.role === "Teacher"
                        ? "/teacher"
                        : "/dashboard",
                );
              }}
            >
              <span className="stat-icon blue">
                <ModuleIcon name={item.icon} size={23} />
              </span>
              <span>
                <strong>{item.role}</strong>
                <small>{item.body}</small>
              </span>
              <ArrowRight size={18} />
            </button>
          ))}
        </div>
        <Link href="/school" className="text-link">
          Visit the school website <ArrowRight size={15} />
        </Link>
      </main>
    </div>
  );
}
