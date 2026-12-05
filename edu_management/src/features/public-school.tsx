"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Heart,
  Leaf,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useSchool } from "@/store/store";
import { dateLabel } from "@/lib/selectors";
import { getModule } from "@/lib/modules";
import {
  act,
  Avatar,
  Badge,
  Button,
  Card,
  Empty,
  FormFields,
} from "@/components/ui";
import { Value } from "@/types/domain";
import { VerifyDocument } from "./module-page";
import { AttachmentImage } from "@/components/attachment-image";
export function PublicSchool({ page = "home" }: { page?: string }) {
  const s = useSchool(),
    [values, setValues] = useState<Record<string, Value>>({
      className: "VI",
      section: "A",
      version: "Bangla",
    }),
    [submitted, setSubmitted] = useState(false),
    [busy, setBusy] = useState(false),
    [mobile, setMobile] = useState(false);
  const nav = [...s.tables.menus]
    .sort((a, b) => Number(a.order) - Number(b.order))
    .filter((menu) => String(menu.url).startsWith("/school/"))
    .map((menu) => [menu.name, String(menu.url).slice("/school/".length)]);
  const published = s.tables.pages.find(
    (p) =>
      p.id === page ||
      p.name.toLowerCase() === page ||
      (page === "home" && p.id === "PG1"),
  );
  const body = published?.publishedBody;
  const applicationFields = getModule("admissions")!
    .sections.find((sec) => sec.id === "applications")!
    .fields.filter((f) => f.key !== "status");
  return (
    <div className="public-site">
      <div className="public-top">
        <span>Learning today. Leading tomorrow.</span>
        <span>
          <Phone size={12} />
          {s.school.phone}
          <span className="public-demo-label">
            Learning. Community. Opportunity.
          </span>
        </span>
      </div>
      <header className="public-header">
        <Link href="/school" className="brand">
          <span className="school-mark">
            <GraduationCap size={23} />
          </span>
          <span>
            <strong>{s.school.name}</strong>
            <small>KNOWLEDGE · CHARACTER · COMMUNITY</small>
          </span>
        </Link>
        <button
          className="btn secondary public-menu"
          onClick={() => setMobile(!mobile)}
        >
          Menu
        </button>
        <nav className={mobile ? "open" : ""}>
          {nav.map(([name, id]) => (
            <Link
              className={page === id ? "active" : ""}
              key={id}
              href={`/school/${id}`}
              onClick={() => setMobile(false)}
            >
              {name}
            </Link>
          ))}
          <Link className="btn primary" href="/login">
            Portal login <ArrowRight size={14} />
          </Link>
        </nav>
      </header>
      {page === "home" ? (
        <>
          <section className="public-hero">
            <div>
              <span className="eyebrow">
                <Leaf size={14} /> A SCHOOL WHERE EVERY CHILD BELONGS
              </span>
              <h1>{String(body || "A place to learn. A future to build.")}</h1>
              <p>
                Curious minds. Caring hearts. Confident futures. We help every
                student discover what they can become.
              </p>
              <div className="public-hero-actions">
                <Link className="btn primary" href="/school/admission">
                  Apply for admission <ArrowRight size={16} />
                </Link>
                <Link className="btn secondary" href="/school/about">
                  Discover our school
                </Link>
              </div>
              <div className="hero-trust">
                <span>
                  <ShieldCheck size={16} />A caring learning community
                </span>
                <span>
                  <Users size={16} />
                  Classes VI–X
                </span>
              </div>
            </div>
            <div
              className="school-illustration"
              aria-label={`Illustration of ${s.school.name} campus`}
            >
              <div className="illustration-sun" />
              <div className="illustration-cloud c1" />
              <div className="illustration-cloud c2" />
              <div className="illustration-building">
                <div className="school-roof">
                  <GraduationCap size={32} />
                </div>
                <div className="building-title">{s.school.name}</div>
                <div className="building-windows">
                  {Array.from({ length: 10 }, (_, i) => (
                    <i key={i} />
                  ))}
                </div>
                <div className="building-door" />
              </div>
              <div className="illustration-tree t1" />
              <div className="illustration-tree t2" />
              <div className="illustration-ground" />
              <div className="illustration-note">
                <Sparkles size={19} />
                <span>
                  A brighter future
                  <br />
                  <strong>starts here.</strong>
                </span>
              </div>
            </div>
          </section>
          <div className="public-stats">
            <div>
              <strong>{s.tables.students.length}</strong>
              <span>Growing learners</span>
            </div>
            <div>
              <strong>
                {
                  s.tables.employees.filter((e) => e.designation === "Teacher")
                    .length
                }
              </strong>
              <span>Dedicated teachers</span>
            </div>
            <div>
              <strong>2</strong>
              <span>Connected campuses</span>
            </div>
            <div>
              <strong>VI–X</strong>
              <span>Classes offered</span>
            </div>
          </div>
          <section className="public-section">
            <span className="eyebrow">MORE THAN A CLASSROOM</span>
            <h2>Space to discover. Support to grow.</h2>
            <div className="public-values">
              {[
                {
                  icon: <BookOpen size={25} />,
                  title: "Learning with purpose",
                  text: "Strong academic foundations, thoughtful teaching and space for every question.",
                },
                {
                  icon: <Heart size={25} />,
                  title: "A community that cares",
                  text: "Teachers and families working together to help each child feel seen and supported.",
                },
                {
                  icon: <Leaf size={25} />,
                  title: "Room for every talent",
                  text: "Science, sport, culture and clubs that help students find their strengths.",
                },
              ].map((v) => (
                <Card key={v.title}>
                  <span className="public-value-icon">{v.icon}</span>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </Card>
              ))}
            </div>
          </section>
          {s.tables.blocks
            .filter((b) => b.pageId === "PG1" && b.publishedBody)
            .sort((a, b) => Number(a.publishedOrder) - Number(b.publishedOrder))
            .map((b) => (
              <section
                className="public-section public-content-block"
                key={b.id}
              >
                <h2>{String(b.publishedName || b.name)}</h2>
                <p>{String(b.publishedBody)}</p>
              </section>
            ))}
          <section className="public-section">
            <div className="section-header">
              <div>
                <span className="eyebrow">FROM OUR SCHOOL</span>
                <h2>News & upcoming moments</h2>
              </div>
              <Link className="text-link" href="/school/notices">
                All notices <ArrowRight size={15} />
              </Link>
            </div>
            <div className="public-values">
              {s.tables.notices
                .filter(
                  (n) =>
                    n.status === "Published" &&
                    ["All", "Public"].includes(String(n.audience)),
                )
                .map((n) => (
                  <Card key={n.id}>
                    <small>{dateLabel(n.date)}</small>
                    <h3>{n.name}</h3>
                    <p>{String(n.description)}</p>
                  </Card>
                ))}
            </div>
          </section>
          <section className="admission-cta">
            <div>
              <span className="eyebrow light">YOUR NEXT CHAPTER</span>
              <h2>A warm welcome is waiting.</h2>
              <p>Explore admissions for the next academic session.</p>
            </div>
            <Link className="btn white" href="/school/admission">
              Start an application <ArrowRight size={16} />
            </Link>
          </section>
        </>
      ) : (
        <main className="public-inner">
          <div className="public-page-heading">
            <span className="eyebrow">{s.school.name}</span>
            <h1>
              {(
                {
                  about: "A school with heart.",
                  academics: "Learning, thoughtfully designed.",
                  teachers: "Meet our educators.",
                  admission: "A new beginning starts here.",
                  notices: "School notice board.",
                  contact: "We’d love to meet you.",
                  calendar: "Our academic calendar.",
                  results: "Published examination information.",
                  gallery: "Moments from our community.",
                  verify: "Verify a school document.",
                  "admission-results": "Admission announcements.",
                  "exam-routine": "Examination routine.",
                } as Record<string, string>
              )[page] ||
                String(
                  published?.publishedName ||
                    published?.name ||
                    "School information",
                )}
            </h1>
          </div>
          {page === "admission" ? (
            submitted ? (
              <Card title="Your application has been received">
                <div className="alert success">
                  Thank you. Your application is now available to the school
                  admission team for review.
                </div>
                <p>Keep your application reference for admission follow-up.</p>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSubmitted(false);
                    setValues({ className: "VI", section: "A" });
                  }}
                >
                  Submit another application
                </Button>
              </Card>
            ) : (
              <Card
                title="Online admission application"
                description="Complete the required details to submit your application."
              >
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setBusy(true);
                    if (
                      await act(
                        {
                          type: "publicApply",
                          collection: "applications",
                          data: { ...values, status: "Submitted" },
                        },
                        "Application submitted",
                      )
                    )
                      setSubmitted(true);
                    setBusy(false);
                  }}
                >
                  <FormFields
                    fields={applicationFields}
                    values={values}
                    onChange={(k, v) => setValues({ ...values, [k]: v })}
                  />
                  <div className="form-actions">
                    <span className="muted">
                      Please review your details before submitting.
                    </span>
                    <Button type="submit" disabled={busy}>
                      {busy ? "Submitting…" : "Submit application"}
                    </Button>
                  </div>
                </form>
              </Card>
            )
          ) : page === "about" ? (
            <div className="public-about">
              <h2>Rooted in values. Open to possibilities.</h2>
              <p>
                {String(
                  s.tables.pages.find((p) => p.id === "PG2")?.publishedBody,
                )}
              </p>
              <div className="public-values">
                <Card title="Our mission">
                  <p>
                    Help every child learn deeply, act kindly, and grow
                    confidently.
                  </p>
                </Card>
                <Card title="Our approach">
                  <p>
                    Clear academic goals, engaged teachers, meaningful
                    activities, and strong family partnerships.
                  </p>
                </Card>
              </div>
            </div>
          ) : page === "academics" ? (
            <div className="public-values">
              {["VI", "VII", "VIII", "IX", "X"].map((c) => (
                <Card
                  key={c}
                  title={`Class ${c}`}
                  description="Bangla & English versions"
                >
                  <p>
                    Bangla, English, Mathematics, Science and ICT, with
                    activities that bring learning to life.
                  </p>
                </Card>
              ))}
            </div>
          ) : page === "teachers" ? (
            <div className="public-values">
              {s.tables.employees
                .filter((e) => e.designation === "Teacher")
                .slice(0, 12)
                .map((e) => (
                  <Card key={e.id}>
                    <Avatar name={e.name} size="large" />
                    <h3>{e.name}</h3>
                    <Badge>{e.subject}</Badge>
                    <p>{String(e.qualification)}</p>
                  </Card>
                ))}
            </div>
          ) : page === "notices" ? (
            <div className="public-values">
              {s.tables.notices
                .filter(
                  (n) =>
                    n.status === "Published" &&
                    ["Public", "All"].includes(String(n.audience)),
                )
                .map((n) => (
                  <Card
                    title={n.name}
                    description={dateLabel(n.date)}
                    key={n.id}
                  >
                    <p>{String(n.description)}</p>
                  </Card>
                ))}
            </div>
          ) : page === "contact" ? (
            <div className="split-grid">
              <Card title="Visit our school">
                <p>
                  <MapPin size={17} /> {s.school.address}
                </p>
                <p>
                  <Phone size={17} /> {s.school.phone}
                </p>
                <p>{s.school.email}</p>
                <h3 className="mt">Campuses</h3>
                {s.tables.branches.map((b) => (
                  <p key={b.id}>
                    <strong>{b.name}</strong>
                    <br />
                    {String(b.address)}
                  </p>
                ))}
              </Card>
              <Card title="Admission inquiries">
                <p>
                  Interested in joining our school? Leave an inquiry for the
                  admission team.
                </p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (
                      await act(
                        {
                          type: "publicInquiry",
                          data: { ...values, status: "New", source: "Website" },
                        },
                        "Inquiry added to the admission team’s follow-up list",
                      )
                    )
                      setValues({});
                  }}
                >
                  <FormFields
                    fields={[
                      { key: "name", label: "Student name", required: true },
                      {
                        key: "guardian",
                        label: "Guardian name",
                        required: true,
                      },
                      { key: "phone", label: "Phone", required: true },
                      {
                        key: "className",
                        label: "Applying class",
                        type: "select",
                        options: ["VI", "VII", "VIII", "IX", "X"],
                        required: true,
                      },
                    ]}
                    values={values}
                    onChange={(k, v) => setValues({ ...values, [k]: v })}
                  />
                  <Button type="submit" className="mt">
                    Send inquiry
                  </Button>
                </form>
              </Card>
            </div>
          ) : page === "verify" ? (
            <VerifyDocument />
          ) : page === "calendar" ? (
            <div className="public-values">
              {s.tables.calendar.map((c) => (
                <Card key={c.id} title={c.name} description={dateLabel(c.date)}>
                  <Badge>{c.status}</Badge>
                </Card>
              ))}
            </div>
          ) : page === "exam-routine" ? (
            <div className="public-values">
              {s.tables.examSchedule.map((e) => (
                <Card key={e.id} title={e.name} description={dateLabel(e.date)}>
                  <p>
                    {String(e.subject)} · {String(e.start)} · {String(e.room)}
                  </p>
                </Card>
              ))}
              {!s.tables.examSchedule.length && (
                <Empty title="No public examination routine yet" />
              )}
            </div>
          ) : page === "results" ? (
            <Card title="Examination publication status">
              <p>
                Individual results are available through the student and parent
                portals.
              </p>
              {s.tables.exams.map((e) => (
                <p key={e.id}>
                  {e.name}{" "}
                  <Badge>
                    {s.tables.results.some(
                      (r) => r.examId === e.id && r.status === "Published",
                    )
                      ? "Published"
                      : "Not published"}
                  </Badge>
                </p>
              ))}
              <Link className="btn primary" href="/login">
                Open your portal
              </Link>
            </Card>
          ) : page === "admission-results" ? (
            <Card title="Admission review">
              <p>
                Applications are reviewed by the admission team. Contact the
                school using your application reference for selection
                information.
              </p>
              <p>
                Private applicant details are not displayed on this public page.
              </p>
            </Card>
          ) : page === "gallery" ? (
            <div className="public-values">
              {s.tables.gallery.map((g) => (
                <Card key={g.id} title={g.name}>
                  {g.attachment && (
                    <AttachmentImage
                      value={String(g.attachment)}
                      alt={g.name}
                    />
                  )}
                  <p>{String(g.description || "School gallery item")}</p>
                </Card>
              ))}
              {!s.tables.gallery.length && (
                <Empty
                  title="Our gallery is getting ready"
                  description="School administrators can add photographs through Website management."
                />
              )}
            </div>
          ) : published?.publishedBody ? (
            <Card title={String(published.publishedName || published.name)}>
              <p>{String(published.publishedBody)}</p>
              {s.tables.blocks
                .filter((b) => b.pageId === published.id && b.publishedBody)
                .sort(
                  (a, b) => Number(a.publishedOrder) - Number(b.publishedOrder),
                )
                .map((b) => (
                  <section key={b.id}>
                    <h3>{String(b.publishedName || b.name)}</h3>
                    <p>{String(b.publishedBody)}</p>
                  </section>
                ))}
            </Card>
          ) : (
            <Empty title="This page has not been published" />
          )}
        </main>
      )}
      <footer className="public-footer">
        <div>
          <Link href="/school" className="brand">
            <span className="school-mark">
              <GraduationCap size={24} />
            </span>
            <strong>{s.school.name}</strong>
          </Link>
          <p>
            Growing knowledge. Building character.
            <br />
            Creating possibilities, together.
          </p>
          <small>Learning together. Growing together.</small>
        </div>
        <div>
          <h3>Discover</h3>
          {[
            ["About our school", "about"],
            ["Academic calendar", "calendar"],
            ["Teachers", "teachers"],
            ["School gallery", "gallery"],
          ].map(([t, p]) => (
            <Link key={p} href={`/school/${p}`}>
              {t}
            </Link>
          ))}
        </div>
        <div>
          <h3>Useful links</h3>
          {[
            ["Admission results", "admission-results"],
            ["Exam routine", "exam-routine"],
            ["Results", "results"],
            ["Verify document", "verify"],
          ].map(([t, p]) => (
            <Link key={p} href={`/school/${p}`}>
              {t}
            </Link>
          ))}
        </div>
        <div>
          <h3>Find us</h3>
          <p>{s.school.address}</p>
          <p>{s.school.phone}</p>
          <Link href="/login">
            School management portal <ArrowRight size={14} />
          </Link>
        </div>
      </footer>
    </div>
  );
}
