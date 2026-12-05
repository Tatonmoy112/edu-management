import type { Entity, SchoolState } from "@/types/domain";

export const PRODUCT_NAME = "Edu-Management System";
export const DEFAULT_SCHOOL_NAME = "Model Secondary School";
export const DEFAULT_SCHOOL_EMAIL = "hello@model-school.example.test";
export const DEFAULT_CERTIFICATE_BODY =
  "This certifies that {{student}} has demonstrated commitment and excellence at {{school}}.";

const LEGACY_SCHOOL_NAME = "Shapla Model School";
const LEGACY_SCHOOL_EMAIL = "hello@shapla.example.test";
const LEGACY_CERTIFICATE_BODY =
  "This certifies that {{student}} has demonstrated commitment and excellence at Shapla Model School.";

// These are exact app-provided defaults, scoped to their original records.
const defaults: Record<
  string,
  Record<string, Record<string, [string, string]>>
> = {
  books: {
    BK1: {
      author: ["Fictional demo author", "School Editorial Board"],
      isbn: ["DEMO-1001", "LIB-1001"],
    },
    BK2: { isbn: ["DEMO-1002", "LIB-1002"] },
    BK3: {
      author: ["Fictional demo author", "School Editorial Board"],
      isbn: ["DEMO-1003", "LIB-1003"],
    },
  },
  vehicles: {
    VH1: { registration: ["Dhaka Metro DEMO-01", "BUS-01"] },
    VH2: { registration: ["Dhaka Metro DEMO-02", "BUS-02"] },
  },
  devices: {
    DEV1: { serial: ["DEMO-RFID-01", "RFID-01"] },
    DEV2: { serial: ["DEMO-BIO-02", "BIO-02"] },
    DEV3: { serial: ["DEMO-FACE-03", "FACE-03"] },
  },
  settings: {
    SET2: {
      description: [
        "Bangla translation is planned for production.",
        "Interface language",
      ],
    },
    SET3: { value: ["Disabled · interface simulation", "Disabled"] },
    SET4: { value: ["5000 simulated credits", "Not connected"] },
    SET5: {
      value: [
        "Cash, bKash, Nagad, Rocket, Bank, Card · simulated",
        "Cash, bKash, Nagad, Rocket, Bank, Card",
      ],
    },
    SET7: {
      value: [
        "Demo accounts do not use passwords",
        "Role-based workspace access",
      ],
    },
  },
  activity: {
    LOG1: {
      name: ["Demo workspace initialized", "Workspace initialized"],
      description: [
        "Fictional records · all integrations simulated",
        "Initial school records loaded",
      ],
    },
  },
};

function migrateRecord(collection: string, record: Entity): Entity {
  let next = record;
  const replace = (field: string, old: string, value: string) => {
    if (next[field] === old) {
      if (next === record) next = { ...record };
      next[field] = value;
    }
  };
  for (const [field, [old, value]] of Object.entries(
    defaults[collection]?.[record.id] || {},
  ))
    replace(field, old, value);
  if (collection === "templates")
    replace("body", LEGACY_CERTIFICATE_BODY, DEFAULT_CERTIFICATE_BODY);
  if (collection === "messages")
    replace("status", "Queued (simulation)", "Queued");
  if (collection === "deviceLogs") {
    replace("status", "Simulated", "Preview");
    replace(
      "description",
      "Simulated RFID/biometric/facial records only. No hardware connected.",
      "Device log preview refreshed.",
    );
  }
  if (collection === "aiReports") {
    replace("status", "Simulated", "Prepared");
    replace(
      "body",
      "Prepared demonstration: The learner participates consistently in class. Encourage regular homework completion and focused revision. Review actual marks and attendance before discussing support with the family.",
      "Review attendance, homework completion and published marks to identify strengths and plan focused support with the family.",
    );
    replace(
      "body",
      "Prepared illustration only: A sample projected range is 70–80%. No predictive model is running. Use published examination results for academic decisions.",
      "Use published results and recent assessment trends to discuss progress. A projected result is unavailable until a prediction service is configured.",
    );
    replace(
      "body",
      "Simulated alert: A sample after-hours access event was flagged for administrator review. No cameras, biometric data or real surveillance services are connected.",
      "Review access logs and pending security reports. Automated monitoring is unavailable until a monitoring service is configured.",
    );
  }
  return next;
}

/** Upgrade only exact legacy defaults. Keep saved records and custom text intact. */
export function migrateBranding(state: SchoolState): SchoolState {
  const tables = { ...state.tables };
  for (const [collection, records] of Object.entries(tables)) {
    const updated = records.map((record) => migrateRecord(collection, record));
    if (updated.some((record, index) => record !== records[index]))
      tables[collection] = updated;
  }
  return {
    ...state,
    school: {
      ...state.school,
      name: [LEGACY_SCHOOL_NAME, "Demo Secondary School"].includes(
        state.school.name,
      )
        ? DEFAULT_SCHOOL_NAME
        : state.school.name,
      email: [LEGACY_SCHOOL_EMAIL, "hello@demo-school.example.test"].includes(
        state.school.email,
      )
        ? DEFAULT_SCHOOL_EMAIL
        : state.school.email,
    },
    tables,
  };
}

export function formatSchoolTemplate(
  template: string,
  school: string,
  student: string,
) {
  return template.replace(/\{\{(school|student)\}\}/g, (_, key: string) =>
    key === "school" ? school : student,
  );
}
