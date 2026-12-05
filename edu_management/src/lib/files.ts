const DB = "shapla-demo-files";
export async function attachmentBlob(value: string): Promise<Blob> {
  const db = await database();
  try {
    return await new Promise<Blob>((resolve, reject) => {
      const req = db
        .transaction("files")
        .objectStore("files")
        .get(value.split("|")[0]);
      req.onsuccess = () =>
        req.result
          ? resolve(req.result)
          : reject(new Error("Attachment is unavailable in this browser."));
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}
async function database() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function saveFile(file: File) {
  const db = await database();
  const id = `file-${crypto.randomUUID()}`;
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction("files", "readwrite");
    tx.objectStore("files").put(file, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  return `${id}|${file.name}`;
}
export async function openFile(value: string) {
  const db = await database();
  const blob = await new Promise<Blob>((resolve, reject) => {
    const req = db
      .transaction("files")
      .objectStore("files")
      .get(value.split("|")[0]);
    req.onsuccess = () =>
      req.result
        ? resolve(req.result)
        : reject(new Error("Attachment is unavailable in this browser."));
    req.onerror = () => reject(req.error);
  });
  db.close();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = value.split("|")[1] || "attachment";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function clearFiles() {
  return new Promise<void>((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    req.onblocked = () =>
      reject(new Error("Close other application tabs to clear attachments."));
  });
}
export function download(name: string, body: BlobPart, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (ch === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  if (quoted) throw new Error("Unclosed quote in CSV.");
  return rows;
}
export async function readSpreadsheet(file: File) {
  if (file.name.toLowerCase().endsWith(".csv"))
    return parseCSV(await file.text());
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());
  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error("This workbook has no worksheets.");
  const rows: string[][] = [];
  sheet.eachRow((row) => {
    const cells: string[] = [];
    for (let c = 1; c <= sheet.columnCount; c++)
      cells.push(row.getCell(c).text);
    rows.push(cells);
  });
  return rows;
}
export function exportCSV(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) throw new Error("No records to export.");
  const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const escape = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  download(
    `${name}.csv`,
    [
      keys.map(escape).join(","),
      ...rows.map((r) => keys.map((k) => escape(r[k])).join(",")),
    ].join("\r\n"),
  );
}
