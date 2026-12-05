"use client";
import { Select } from "@/components/select";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  GripVertical,
  Plus,
  Sparkles,
} from "lucide-react";
import { useSchool } from "@/store/store";
import { can, balance, money, scoped } from "@/lib/selectors";
import { modules } from "@/lib/modules";
import { ROLES, Entity, Value } from "@/types/domain";
import {
  act,
  Badge,
  Button,
  Card,
  Empty,
  FormFields,
  Modal,
  RecordForm,
  Table,
} from "@/components/ui";
export function InstitutionSettings() {
  const s = useSchool(),
    [values, setValues] = useState<Record<string, Value>>({ ...s.school });
  return (
    <Card
      title="Your school identity"
      description="Branding changes are reflected across the workspace, public website and documents."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void act({ type: "school", data: values }, "School profile updated");
        }}
      >
        <FormFields
          fields={[
            { key: "name", label: "School name", required: true },
            { key: "phone", label: "Phone", required: true },
            { key: "email", label: "Email", type: "email", required: true },
            { key: "primary", label: "Primary color (#hex)", required: true },
            {
              key: "address",
              label: "Address",
              type: "textarea",
              required: true,
            },
            { key: "logo", label: "Logo attachment", type: "file" },
          ]}
          values={values}
          onChange={(k, v) => setValues({ ...values, [k]: v })}
        />
        <div className="form-actions">
          <Button type="submit">Save school profile</Button>
        </div>
      </form>
    </Card>
  );
}
export function Permissions() {
  const s = useSchool(),
    [role, setRole] = useState("Teacher");
  return (
    <Card
      title="Role permissions"
      description="Configure module visibility and permitted actions for each role."
    >
      <div className="filter-bar">
        <label>
          Role
          <Select value={role} onChange={(e) => setRole(e.target.value)}>
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
        </label>
        <Badge>19 operational roles</Badge>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Module</th>
              {["view", "create", "edit", "approve"].map((a) => (
                <th key={a}>{a}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {modules.map((m) => (
              <tr key={m.id}>
                <td>{m.title}</td>
                {["view", "create", "edit", "approve"].map((action) => (
                  <td key={action}>
                    <input
                      type="checkbox"
                      aria-label={`${role} ${action} ${m.title}`}
                      checked={can(
                        { ...s, context: { ...s.context, role } },
                        m.id,
                        action,
                      )}
                      onChange={(e) =>
                        act(
                          {
                            type: "permission",
                            data: {
                              role,
                              module: m.id,
                              action,
                              allowed: e.target.checked,
                            },
                          },
                          "Permission updated",
                        )
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
export function ModuleSettings() {
  const s = useSchool();
  return (
    <div className="module-toggle-grid">
      {modules
        .filter((m) => !["dashboard", "administration"].includes(m.id))
        .map((m) => (
          <Card key={m.id}>
            <div className="module-toggle">
              <div>
                <small>MODULE {String(m.number).padStart(2, "0")}</small>
                <h3>{m.title}</h3>
                <p>{m.description}</p>
              </div>
              <input
                type="checkbox"
                role="switch"
                aria-label={`Enable ${m.title}`}
                checked={!s.disabledModules.includes(m.id)}
                onChange={() =>
                  act(
                    { type: "toggleModule", id: m.id },
                    "Module configuration updated",
                  )
                }
              />
            </div>
          </Card>
        ))}
    </div>
  );
}
export function PageBuilder() {
  const s = useSchool(),
    [pageId, setPage] = useState(s.tables.pages[0]?.id || ""),
    [edit, setEdit] = useState<Entity>(),
    [drag, setDrag] = useState("");
  const blocks = s.tables.blocks
    .filter((b) => b.pageId === pageId)
    .sort((a, b) => Number(a.order) - Number(b.order));
  const reorder = async (from: string, to: string) => {
    const ordered = [...blocks];
    const a = ordered.findIndex((b) => b.id === from),
      b = ordered.findIndex((b) => b.id === to);
    if (a < 0 || b < 0) return;
    const [moved] = ordered.splice(a, 1);
    ordered.splice(b, 0, moved);
    await act(
      {
        type: "reorderBlocks",
        id: pageId,
        data: { ids: JSON.stringify(ordered.map((r) => r.id)) },
      },
      "Draft block order updated",
    );
  };
  return (
    <Card
      title="School website page builder"
      description="Arrange editable blocks. Changes remain drafts until you publish."
      action={
        <Link href="/school" className="btn secondary" target="_blank">
          <ExternalLink size={15} />
          Public preview
        </Link>
      }
    >
      <div className="filter-bar">
        <label>
          Page
          <Select value={pageId} onChange={(e) => setPage(e.target.value)}>
            {s.tables.pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </label>
        <div className="filter-actions">
          <Button
            variant="secondary"
            onClick={() =>
              act(
                {
                  type: "block",
                  data: {
                    name: "New content section",
                    body: "Add your school story here.",
                    pageId,
                    kind: "Text",
                    order: blocks.length,
                  },
                },
                "Draft block added",
              )
            }
          >
            <Plus size={15} />
            Add text block
          </Button>
          <Button
            onClick={() =>
              act(
                { type: "publishPage", id: pageId },
                "Page and blocks published",
              )
            }
          >
            Publish page
          </Button>
        </div>
      </div>
      <div className="builder-canvas">
        {blocks.map((b, i) => (
          <div
            key={b.id}
            className="builder-block"
            draggable
            onDragStart={() => setDrag(b.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void reorder(drag, b.id);
            }}
          >
            <GripVertical size={18} />
            <div>
              <h3>{b.name}</h3>
              <p>{String(b.body)}</p>
              <Badge>{b.status}</Badge>
            </div>
            <div className="builder-actions">
              <Button variant="ghost" onClick={() => setEdit(b)}>
                Edit
              </Button>
              <button
                className="icon-btn"
                aria-label="Move block up"
                disabled={i === 0}
                onClick={() => reorder(b.id, blocks[i - 1].id)}
              >
                <ArrowUp size={15} />
              </button>
              <button
                className="icon-btn"
                aria-label="Move block down"
                disabled={i === blocks.length - 1}
                onClick={() => reorder(b.id, blocks[i + 1].id)}
              >
                <ArrowDown size={15} />
              </button>
            </div>
          </div>
        ))}
        {!blocks.length && (
          <Empty
            title="Start with a content block"
            description="Add and arrange sections for this school page."
          />
        )}
      </div>
      {edit && (
        <RecordForm
          title="Edit content block"
          initial={edit}
          fields={[
            { key: "name", label: "Heading", required: true },
            { key: "body", label: "Content", type: "textarea", required: true },
          ]}
          onClose={() => setEdit(undefined)}
          onSubmit={(data) =>
            act(
              {
                type: "block",
                id: edit.id,
                data: { ...data, status: "Draft" },
              },
              "Draft block saved",
            )
          }
        />
      )}
    </Card>
  );
}
export function AIWorkspace() {
  const s = useSchool(),
    [kind, setKind] = useState("Principal daily summary"),
    [prompt, setPrompt] = useState(
      "Summarize school performance and suggest follow-up actions.",
    ),
    [output, setOutput] = useState("");
  const generate = async () => {
    const students = scoped(s, "students"),
      invoices = scoped(s, "invoices"),
      attendance = scoped(s, "attendance").filter((a) => a.date === s.demoDate),
      dues = invoices.reduce((n, i) => n + balance(s, i), 0);
    const samples: Record<string, string> = {
      "Principal daily summary": `${students.length} students are enrolled in the selected campus. ${attendance.length} attendance records have been marked today. Outstanding fees total ${money(dues)}. Review pending applications, complete any unmarked registers, and follow up on outstanding invoices.`,
      "Student progress summary":
        "Review attendance, homework completion and published marks to identify strengths and plan focused support with the family.",
      "At-risk indicators": `${students.filter((st) => invoices.some((i) => i.studentId === st.id && balance(s, i) > 0)).length} students have an outstanding invoice. This is an administrative follow-up signal, not a prediction about academic ability. Review absence and marks reports before taking action.`,
      "Result prediction":
        "Use published results and recent assessment trends to discuss progress. A projected result is unavailable until a prediction service is configured.",
      "Parent message":
        "Dear guardian, thank you for supporting your child’s learning. Please review the latest homework, attendance and school notices in your parent portal. Contact the class teacher if you need assistance.",
      "Admissions marketing": `Discover a caring community where curiosity becomes confidence. Admissions are open at ${s.school.name}. Visit our campus or submit an online application to learn more.`,
      "Security monitoring":
        "Review access logs and pending security reports. Automated monitoring is unavailable until a monitoring service is configured.",
    };
    const text = samples[kind];
    setOutput(text);
    await act(
      {
        type: "save",
        collection: "aiReports",
        data: { name: kind, prompt, body: text, status: "Prepared" },
      },
      "Report prepared",
    );
  };
  return (
    <Card
      title="AI-assisted workspace"
      description="Prepare summaries and suggested messages from school records."
    >
      <div className="alert info">
        <Sparkles size={17} />
        Review prepared reports and suggested messages before sharing.
      </div>
      <div className="field">
        <label htmlFor="aiKind">Task</label>
        <Select
          id="aiKind"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          {[
            "Principal daily summary",
            "Student progress summary",
            "At-risk indicators",
            "Result prediction",
            "Parent message",
            "Admissions marketing",
            "Security monitoring",
          ].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </Select>
      </div>
      <div className="field mt">
        <label htmlFor="prompt">Question or context</label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
        />
      </div>
      <Button className="mt" onClick={generate}>
        <Sparkles size={16} />
        Prepare report
      </Button>
      {output && (
        <div className="ai-output">
          <Badge>Prepared report</Badge>
          <h3>{kind}</h3>
          <p>{output}</p>
          <small>Request context: {prompt}</small>
        </div>
      )}
    </Card>
  );
}
export function FormBuilder() {
  const s = useSchool(),
    [edit, setEdit] = useState<Entity>(),
    [preview, setPreview] = useState<Entity>(),
    [values, setValues] = useState<Record<string, Value>>({});
  return (
    <Card
      title="No-code forms"
      description="Define labeled fields, preview a form, and collect form responses."
      action={
        <Button
          onClick={() =>
            setEdit({
              id: "",
              name: "",
              campus: s.context.campus,
              session: s.context.session,
              status: "Draft",
            })
          }
        >
          <Plus size={15} />
          Create form
        </Button>
      }
    >
      <Table
        rows={s.tables.customForms}
        columns={["name", "fields", "status"]}
        actions={(r) => (
          <>
            <Button variant="ghost" onClick={() => setEdit(r)}>
              Edit
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setValues({});
                setPreview(r);
              }}
            >
              Preview
            </Button>
          </>
        )}
      />
      {edit && (
        <RecordForm
          title="Form definition"
          initial={edit}
          fields={[
            { key: "name", label: "Form title", required: true },
            {
              key: "fields",
              label: "Field labels, separated by commas",
              type: "textarea",
              required: true,
            },
            {
              key: "status",
              label: "Status",
              type: "select",
              options: ["Draft", "Published"],
            },
          ]}
          onClose={() => setEdit(undefined)}
          onSubmit={(data) =>
            act(
              {
                type: "save",
                collection: "customForms",
                id: edit.id || undefined,
                data,
              },
              "Form saved",
            )
          }
        />
      )}{" "}
      {preview && (
        <Modal title={preview.name} onClose={() => setPreview(undefined)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await act(
                  {
                    type: "save",
                    collection: "customResponses",
                    data: {
                      name: `Response · ${preview.name}`,
                      formId: preview.id,
                      answers: JSON.stringify(values),
                      status: "Submitted",
                    },
                  },
                  "Local response saved",
                )
              )
                setPreview(undefined);
            }}
          >
            <FormFields
              fields={String(preview.fields)
                .split(",")
                .filter((x) => x.trim())
                .map((caption, i) => ({
                  key: `f${i}`,
                  label: caption.trim(),
                  required: true,
                }))}
              values={values}
              onChange={(k, v) => setValues({ ...values, [k]: v })}
            />
            <div className="form-actions">
              <Button type="submit">Submit local response</Button>
            </div>
          </form>
        </Modal>
      )}
      <h3 className="mt">Collected responses</h3>
      <Table
        rows={s.tables.customResponses || []}
        columns={["name", "answers", "date"]}
      />
    </Card>
  );
}
