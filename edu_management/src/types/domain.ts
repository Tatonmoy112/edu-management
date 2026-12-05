export type Value = string | number | boolean;
export interface Entity {
  id: string;
  name: string;
  campus: string;
  session: string;
  status: string;
  [key: string]: Value;
}
export interface Student extends Entity {
  guardianId: string;
  gender: string;
  phone: string;
}
export interface Enrollment extends Entity {
  studentId: string;
  className: string;
  section: string;
  roll: number;
}
export interface Attendance extends Entity {
  studentId: string;
  date: string;
}
export interface Invoice extends Entity {
  studentId: string;
  amount: number;
  waiver: number;
  fine: number;
}
export interface Payment extends Entity {
  studentId: string;
  invoiceId: string;
  amount: number;
  method: string;
}
export interface Journal extends Entity {
  debit: string;
  credit: string;
  amount: number;
  sourceId: string;
}
export interface Field {
  key: string;
  label: string;
  type?:
    | "text"
    | "number"
    | "date"
    | "time"
    | "select"
    | "textarea"
    | "file"
    | "checkbox"
    | "email";
  options?: string[];
  source?: string;
  required?: boolean;
  min?: number;
  max?: number;
}
export interface Section {
  id: string;
  title: string;
  collection: string;
  fields: Field[];
  columns?: string[];
  description?: string;
}
export interface Module {
  id: string;
  number: number;
  title: string;
  icon: string;
  group: string;
  description: string;
  sections: Section[];
}
export interface DemoContext {
  role: string;
  campus: string;
  session: string;
  studentId: string;
  employeeId: string;
  guardianId: string;
}
export interface SchoolState {
  version: number;
  tables: Record<string, Entity[]>;
  context: DemoContext;
  school: {
    name: string;
    address: string;
    phone: string;
    email: string;
    primary: string;
    logo: string;
  };
  disabledModules: string[];
  demoDate: string;
  lastError: string;
}
export type Command = {
  type: string;
  collection?: string;
  id?: string;
  data?: Record<string, Value>;
  ids?: string[];
};
export const ROLES = [
  "Super Admin",
  "School Owner",
  "Principal",
  "Academic Coordinator",
  "Admission Officer",
  "School Administrator",
  "Teacher",
  "Class Teacher",
  "Accountant",
  "Cashier",
  "HR Manager",
  "Librarian",
  "Store Manager",
  "Transport Manager",
  "Hostel Manager",
  "Reception",
  "Student",
  "Parent",
  "Website Administrator",
];
export const CLASSES = ["VI", "VII", "VIII", "IX", "X"];
export const CAMPUSES = ["Main Campus", "North Campus"];
export const MONEY_FIELDS = [
  "amount",
  "salary",
  "allowance",
  "bonus",
  "deduction",
  "price",
  "cost",
  "waiver",
  "fine",
  "paid",
  "refund",
  "salvage",
  "budget",
];
