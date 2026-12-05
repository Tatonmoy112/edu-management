"use client";
import { Select } from "@/components/select";
import { ReactNode, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Printer,
  Search,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  Command,
  Entity,
  Field,
  MONEY_FIELDS,
  ROLES,
  Value,
} from "@/types/domain";
import { command, useSchool } from "@/store/store";
import { dateLabel, enrollment, find, money, scoped } from "@/lib/selectors";
import { label } from "@/lib/modules";
import { exportCSV, openFile, readSpreadsheet, saveFile } from "@/lib/files";
import { AttachmentImage } from "./attachment-image";

export async function act(cmd: Command, message = "Changes saved") {
  try {
    await command(cmd);
    toast.success(message);
    return true;
  } catch (e) {
    toast.error(e instanceof Error ? e.message : "Something went wrong.");
    return false;
  }
}
export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
}) {
  return (
    <button type="button" className={`btn ${variant} ${className}`} {...props}>
      {children}
    </button>
  );
}
export function Badge({ children }: { children: ReactNode }) {
  const text = String(children);
  const tone =
    /active|present|paid|published|successful|approved|available|passed|returned|completed|selected|connected|evaluated/i.test(
      text,
    ) && !/inactive|unpaid/i.test(text)
      ? "green"
      : /absent|failed|overdue|rejected|offline/i.test(text)
        ? "red"
        : /pending|draft|submitted|late|unpaid|waiting|processed|review/i.test(
              text,
            )
          ? "amber"
          : "blue";
  return <span className={`badge ${tone}`}>{children || "—"}</span>;
}
export function Avatar({ name, size = "" }: { name: string; size?: string }) {
  return (
    <span
      className={`avatar ${size}`}
      style={{
        background: `hsl(${(name.charCodeAt(0) * 13) % 360} 50% 94%)`,
        color: `hsl(${(name.charCodeAt(0) * 13) % 360} 40% 36%)`,
      }}
    >
      {name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")}
    </span>
  );
}
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        <div className="breadcrumb">
          Workspace <ChevronRight size={12} />
          {eyebrow || title}
        </div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <div className="header-actions">{children}</div>
    </div>
  );
}
export function Stat({
  label: caption,
  value,
  change,
  icon,
  color = "blue",
}: {
  label: string;
  value: ReactNode;
  change?: string;
  icon?: ReactNode;
  color?: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{caption}</span>
        <span className={`stat-icon ${color}`}>{icon}</span>
      </div>
      <strong>{value}</strong>
      {change && <small>{change}</small>}
    </div>
  );
}
export function Card({
  title,
  description,
  children,
  action,
  className = "",
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <div className="card-heading">
          <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function Empty({
  title = "No records found",
  description = "Try another search or add your first record.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="empty">
      <FileText size={32} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab") {
        const elements = ref.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), select:not([aria-hidden="true"]):not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]',
        );
        if (!elements?.length) return;
        const first = elements[0],
          last = elements[elements.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`modal ${wide ? "wide" : ""}`}
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <button
            className="icon-btn"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
export function FormFields({
  fields,
  values,
  onChange,
}: {
  fields: Field[];
  values: Record<string, Value>;
  onChange: (key: string, v: Value) => void;
}) {
  const school = useSchool();
  const [uploading, setUploading] = useState<string>();
  return (
    <div className="form-grid">
      {fields.map((field) => {
        const id = `field-${field.key}`,
          options = field.key === "role" ? ROLES : field.options || [];
        let source = field.source
          ? scoped(school, field.source).filter((r) => r.status !== "Inactive")
          : undefined;
        if (
          field.source === "employees" &&
          ["Teacher", "Class Teacher"].includes(school.context.role)
        )
          source = source?.filter((e) => e.id === school.context.employeeId);
        if (field.source === "employees" && school.context.role === "Parent") {
          const en = enrollment(school, school.context.studentId);
          const teachers = new Set(
            school.tables.assignments
              .filter(
                (a) =>
                  a.className === en?.className &&
                  a.section === en?.section &&
                  a.campus === en?.campus,
              )
              .map((a) => a.employeeId),
          );
          source = school.tables.employees.filter((e) => teachers.has(e.id));
        }
        const value = values[field.key] ?? "";
        return (
          <div
            className={`field ${field.type === "textarea" || field.type === "file" ? "full" : ""}`}
            key={field.key}
          >
            <label htmlFor={id}>
              {field.label}
              {field.required && <span> *</span>}
            </label>
            {field.type === "select" ? (
              <Select
                searchable={!!field.source || undefined}
                id={id}
                required={field.required}
                value={String(value)}
                onChange={(e) => onChange(field.key, e.target.value)}
                options={[
                  { value: "", label: `Select ${field.label.toLowerCase()}` },
                  ...(source
                    ? source.map((r) => ({
                        value: r.id,
                        label: r.name,
                        description: r.id,
                      }))
                    : options.map((option) => ({
                        value: option,
                        label: option,
                      }))),
                ]}
              />
            ) : field.type === "textarea" ? (
              <textarea
                id={id}
                required={field.required}
                rows={3}
                value={String(value)}
                onChange={(e) => onChange(field.key, e.target.value)}
              />
            ) : field.type === "checkbox" ? (
              <input
                type="checkbox"
                id={id}
                checked={Boolean(value)}
                onChange={(e) => onChange(field.key, e.target.checked)}
              />
            ) : field.type === "file" ? (
              <div className="file-field">
                <input
                  id={id}
                  type="file"
                  disabled={!!uploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 10 * 1024 * 1024) {
                      toast.error("Choose a file smaller than 10 MB.");
                      return;
                    }
                    setUploading(field.key);
                    try {
                      onChange(field.key, await saveFile(file));
                    } catch {
                      toast.error(
                        "File could not be saved. Check browser storage permissions.",
                      );
                    } finally {
                      setUploading(undefined);
                    }
                  }}
                />
                {value && (
                  <span className="muted">{String(value).split("|")[1]}</span>
                )}
                {uploading === field.key && <small>Saving attachment…</small>}
              </div>
            ) : (
              <input
                id={id}
                type={field.type || "text"}
                required={field.required}
                min={field.min}
                max={field.max}
                step={field.type === "number" ? "any" : undefined}
                value={String(value)}
                onChange={(e) =>
                  onChange(
                    field.key,
                    field.type === "number"
                      ? e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                      : e.target.value,
                  )
                }
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
export function RecordForm({
  title,
  fields,
  initial,
  onClose,
  onSubmit,
}: {
  title: string;
  fields: Field[];
  initial?: Entity;
  onClose: () => void;
  onSubmit: (data: Record<string, Value>) => Promise<boolean>;
}) {
  const [values, setValues] = useState<Record<string, Value>>(() =>
    Object.fromEntries(
      Object.entries(initial || {}).map(([k, v]) => [
        k,
        MONEY_FIELDS.includes(k) ? Number(v) / 100 : v,
      ]),
    ),
  );
  const [saving, setSaving] = useState(false);
  return (
    <Modal title={title} onClose={onClose} wide>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          try {
            const data = Object.fromEntries(
              fields
                .filter((f) => values[f.key] !== undefined)
                .map((f) => [
                  f.key,
                  MONEY_FIELDS.includes(f.key)
                    ? Math.round(Number(values[f.key]) * 100)
                    : values[f.key],
                ]),
            );
            if (await onSubmit(data)) onClose();
          } finally {
            setSaving(false);
          }
        }}
      >
        <FormFields
          fields={fields}
          values={values}
          onChange={(k, v) => setValues({ ...values, [k]: v })}
        />
        <div className="form-actions">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : initial ? "Save changes" : "Create record"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
export function Confirm({
  title,
  description,
  onClose,
  onConfirm,
}: {
  title: string;
  description: string;
  onClose: () => void;
  onConfirm: () => Promise<boolean>;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={title} onClose={onClose}>
      <p>{description}</p>
      <div className="form-actions">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            if (await onConfirm()) onClose();
            setBusy(false);
          }}
        >
          Confirm
        </Button>
      </div>
    </Modal>
  );
}
const sources: Record<string, string> = {
  studentId: "students",
  employeeId: "employees",
  guardianId: "guardians",
  bookId: "books",
  itemId: "items",
  routeId: "routes",
  roomId: "rooms",
  examId: "exams",
  homeworkId: "homework",
  invoiceId: "invoices",
  vehicleId: "vehicles",
  eventId: "events",
  clubId: "clubs",
};
export function Table({
  rows,
  columns,
  actions,
  onOpen,
  selectable = false,
  selected = [],
  onSelect,
  exportName = "records",
}: {
  rows: Entity[];
  columns: string[];
  actions?: (row: Entity) => ReactNode;
  onOpen?: (row: Entity) => void;
  selectable?: boolean;
  selected?: string[];
  onSelect?: (ids: string[]) => void;
  exportName?: string;
}) {
  const [search, setSearch] = useState(""),
    [page, setPage] = useState(1),
    [perPage, setPerPage] = useState(10),
    [sort, setSort] = useState(""),
    [ascending, setAscending] = useState(true),
    [filter, setFilter] = useState("");
  const school = useSchool(),
    statuses = Array.from(new Set(rows.map((r) => String(r.status))));
  const filtered = rows
    .filter(
      (r) =>
        (!filter || r.status === filter) &&
        Object.values(r).some((v) =>
          String(v).toLowerCase().includes(search.toLowerCase()),
        ),
    )
    .sort((a, b) =>
      sort
        ? String(a[sort] ?? "").localeCompare(
            String(b[sort] ?? ""),
            undefined,
            { numeric: true },
          ) * (ascending ? 1 : -1)
        : 0,
    );
  const pages = Math.max(1, Math.ceil(filtered.length / perPage)),
    current = Math.min(page, pages),
    visible = filtered.slice((current - 1) * perPage, current * perPage);
  const render = (r: Entity, k: string) => {
    const value = r[k];
    if (k === "status") return <Badge>{value}</Badge>;
    if (
      MONEY_FIELDS.includes(k) ||
      [
        "outstanding",
        "bookValue",
        "depreciation",
        "netPay",
        "collection",
        "profit",
      ].includes(k)
    )
      return money(value);
    if (k.toLowerCase().includes("date") || k === "date")
      return dateLabel(value);
    if (sources[k])
      return find(school, sources[k], value)?.name || String(value || "—");
    if (k === "attachment" && value)
      return (
        <Button
          variant="ghost"
          onClick={() =>
            openFile(String(value)).catch((e) => toast.error(e.message))
          }
        >
          <Download size={14} />
          Download
        </Button>
      );
    return typeof value === "boolean"
      ? value
        ? "Yes"
        : "No"
      : String(value ?? "—");
  };
  return (
    <div className="table-card">
      <div className="table-toolbar">
        <div className="search-input">
          <Search size={16} />
          <input
            aria-label="Search records"
            placeholder="Search records…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="toolbar-right">
          {statuses.length > 1 && (
            <Select
              aria-label="Filter status"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </Select>
          )}
          <Button
            variant="secondary"
            onClick={() => {
              try {
                exportCSV(exportName, filtered);
                toast.success("CSV downloaded");
              } catch (e) {
                toast.error((e as Error).message);
              }
            }}
          >
            <Download size={14} />
            <span>Export</span>
          </Button>
          <Button
            variant="secondary"
            aria-label="Print records"
            onClick={() => window.print()}
          >
            <Printer size={15} />
          </Button>
        </div>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {selectable && (
                <th>
                  <input
                    type="checkbox"
                    aria-label="Select current page"
                    checked={
                      visible.length > 0 &&
                      visible.every((r) => selected.includes(r.id))
                    }
                    onChange={(e) =>
                      onSelect?.(
                        e.target.checked
                          ? Array.from(
                              new Set([
                                ...selected,
                                ...visible.map((r) => r.id),
                              ]),
                            )
                          : selected.filter(
                              (id) => !visible.some((r) => r.id === id),
                            ),
                      )
                    }
                  />
                </th>
              )}
              {columns.map((k) => (
                <th key={k}>
                  <button
                    onClick={() => {
                      setSort(k);
                      setAscending(sort === k ? !ascending : true);
                    }}
                  >
                    {label(k)}
                    {sort === k ? (
                      ascending ? (
                        <ArrowUp size={12} />
                      ) : (
                        <ArrowDown size={12} />
                      )
                    ) : null}
                  </button>
                </th>
              ))}
              {actions && <th className="text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, index) => (
              <tr
                key={r.id}
                className={
                  index >= (current - 1) * perPage && index < current * perPage
                    ? ""
                    : "print-only"
                }
              >
                {selectable && (
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select ${r.name}`}
                      checked={selected.includes(r.id)}
                      onChange={(e) =>
                        onSelect?.(
                          e.target.checked
                            ? [...selected, r.id]
                            : selected.filter((id) => id !== r.id),
                        )
                      }
                    />
                  </td>
                )}
                {columns.map((k) => (
                  <td key={k}>
                    {k === "name" ? (
                      <button
                        className="record-name"
                        onClick={() => onOpen?.(r)}
                        disabled={!onOpen}
                      >
                        <Avatar name={r.name} />
                        <span>
                          {r.name}
                          <small>{r.id}</small>
                        </span>
                      </button>
                    ) : (
                      render(r, k)
                    )}
                  </td>
                ))}
                {actions && (
                  <td>
                    <div className="row-actions">{actions(r)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && <Empty />}
      </div>
      <div className="pagination">
        <span>
          Showing {filtered.length ? (current - 1) * perPage + 1 : 0}–
          {Math.min(current * perPage, filtered.length)} of {filtered.length}{" "}
          records
        </span>
        <div>
          <Select
            aria-label="Rows per page"
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setPage(1);
            }}
          >
            {[10, 20, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </Select>
          <button
            className="icon-btn"
            aria-label="Previous page"
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
          >
            <ChevronLeft size={16} />
          </button>
          <span className="page-number">{current}</span>
          <button
            className="icon-btn"
            aria-label="Next page"
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
export function ImportDialog({
  collection,
  fields,
  onClose,
}: {
  collection: string;
  fields: Field[];
  onClose: () => void;
}) {
  const [rows, setRows] = useState<string[][]>([]),
    [mapping, setMapping] = useState<Record<string, string>>({}),
    [busy, setBusy] = useState(false);
  const school = useSchool();
  const records = rows.slice(1).map((cells) =>
    Object.fromEntries(
      fields
        .filter((f) => mapping[f.key] !== undefined && mapping[f.key] !== "")
        .map((f) => {
          let value: Value = cells[Number(mapping[f.key])] || "";
          if (f.type === "number")
            value = Number(value) * (MONEY_FIELDS.includes(f.key) ? 100 : 1);
          if (f.source)
            value =
              school.tables[f.source]?.find(
                (r) => r.id === value || r.name === value,
              )?.id || value;
          return [f.key, value];
        }),
    ),
  );
  const errors = records.flatMap((r, i) =>
    fields
      .filter((f) => f.required && (r[f.key] === undefined || r[f.key] === ""))
      .map((f) => `Row ${i + 2}: ${f.label} is required`)
      .concat(
        fields
          .filter(
            (f) =>
              f.type === "number" &&
              r[f.key] !== undefined &&
              (!Number.isFinite(r[f.key]) || Number(r[f.key]) < 0),
          )
          .map((f) => `Row ${i + 2}: invalid ${f.label}`),
      ),
  );
  return (
    <Modal title="Import records" onClose={onClose} wide>
      <p className="muted">
        Upload CSV or XLSX, map the columns, then review before importing.
        Existing IDs are never overwritten.
      </p>
      <div className="upload-zone">
        <FileText size={28} />
        <input
          aria-label="Import spreadsheet"
          type="file"
          accept=".csv,.xlsx"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const data = await readSpreadsheet(file);
              if (data.length < 2)
                throw new Error(
                  "Include a header row and at least one record.",
                );
              setRows(data);
              setMapping(
                Object.fromEntries(
                  fields
                    .map((f) => [
                      f.key,
                      String(
                        data[0].findIndex(
                          (h) => h.toLowerCase() === f.key.toLowerCase(),
                        ),
                      ),
                    ])
                    .filter(([, i]) => i !== "-1"),
                ),
              );
            } catch (e) {
              toast.error((e as Error).message);
            }
          }}
        />
        <Button
          variant="ghost"
          onClick={() =>
            exportCSV("import-template", [
              Object.fromEntries(
                fields.map((f) => [
                  f.key,
                  f.source
                    ? school.tables[f.source]?.[0]?.id || ""
                    : f.key === "name"
                      ? "New record"
                      : f.type === "number"
                        ? 0
                        : f.options?.[0] || "",
                ]),
              ),
            ])
          }
        >
          Download template
        </Button>
      </div>
      {rows.length > 0 && (
        <>
          <div className="form-grid">
            {fields.map((f) => (
              <div className="field" key={f.key}>
                <label>
                  {f.label}
                  {f.required ? " *" : ""}
                </label>
                <Select
                  aria-label={`Map ${f.label}`}
                  value={mapping[f.key] ?? ""}
                  onChange={(e) =>
                    setMapping({ ...mapping, [f.key]: e.target.value })
                  }
                >
                  <option value="">Skip column</option>
                  {rows[0].map((h, i) => (
                    <option key={i} value={i}>
                      {h}
                    </option>
                  ))}
                </Select>
              </div>
            ))}
          </div>
          <h3 className="mt">Preview · {records.length} records</h3>
          <pre className="import-preview">
            {JSON.stringify(records.slice(0, 3), null, 2)}
          </pre>
          {errors.length > 0 && (
            <div className="alert error">{errors.slice(0, 5).join(" · ")}</div>
          )}
          <div className="form-actions">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              disabled={busy || !!errors.length || !records.length}
              onClick={async () => {
                setBusy(true);
                if (
                  await act(
                    {
                      type: "import",
                      collection,
                      data: { records: JSON.stringify(records) },
                    },
                    `${records.length} records imported`,
                  )
                )
                  onClose();
                setBusy(false);
              }}
            >
              Import {records.length} records
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
export function Detail({
  record,
  onClose,
  children,
}: {
  record: Entity;
  onClose: () => void;
  children?: ReactNode;
}) {
  return (
    <Modal title={record.name} onClose={onClose} wide>
      <div className="detail-hero">
        <Avatar name={record.name} size="large" />
        <div>
          <h2>{record.name}</h2>
          <p>
            {record.id} · {record.campus} · {record.session}
          </p>
        </div>
        <Badge>{record.status}</Badge>
      </div>
      {children || (
        <dl className="detail-grid">
          {Object.entries(record)
            .filter(([k]) => !["id", "name"].includes(k))
            .map(([k, v]) => (
              <div key={k}>
                <dt>{label(k)}</dt>
                <dd>
                  {MONEY_FIELDS.includes(k) ? (
                    money(v)
                  ) : k === "attachment" && v ? (
                    <Button
                      variant="ghost"
                      onClick={() =>
                        openFile(String(v)).catch((e) => toast.error(e.message))
                      }
                    >
                      Download attachment
                    </Button>
                  ) : (
                    String(v)
                  )}
                </dd>
              </div>
            ))}
        </dl>
      )}
    </Modal>
  );
}
export function PrintDocument({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const school = useSchool();
  return (
    <Modal title="Document preview" onClose={onClose} wide>
      <div className="print-document" id="print-document">
        <div className="document-brand">
          {school.school.logo ? (
            <AttachmentImage
              value={school.school.logo}
              alt="School logo"
              className="document-logo"
            />
          ) : (
            <div className="school-mark">
              {school.school.name.trim().charAt(0).toUpperCase()}
            </div>
          )}
          <h2>{school.school.name}</h2>
          <p>{school.school.address}</p>
          <small>
            {school.school.phone} · {school.school.email}
          </small>
        </div>
        <h1>{title}</h1>
        {children}
        <div className="document-signatures">
          <span>Prepared by</span>
          <span>Authorized signature</span>
        </div>
        <p className="document-disclaimer">
          Issued on {dateLabel(school.demoDate)}
        </p>
      </div>
      <div className="form-actions">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        <Button onClick={() => window.print()}>
          <Printer size={16} />
          Print / Save as PDF
        </Button>
      </div>
    </Modal>
  );
}
