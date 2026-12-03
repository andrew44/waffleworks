// Shared helpers for the consultant builders.
import { readFileSync } from "node:fs";

export const ACCENT = "1F3864";

/** Print usage and exit when -h/--help is passed or required positionals are missing. */
export function usage(doc: string, positionals: string[], needed: number): void {
  const help = process.argv.includes("-h") || process.argv.includes("--help");
  if (help || positionals.length < needed) {
    console.log(doc.trim());
    process.exit(help ? 0 : 2);
  }
}

export function readJson<T = any>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

export function fail(msg: string): never {
  console.error(msg);
  process.exit(1);
}

/** Parse an ISO date (YYYY-MM-DD) to a UTC Date; return other values unchanged. */
export function isoDate(v: unknown): Date | string | null {
  if (v === undefined || v === null || v === "") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : String(v);
}

export function todayLong(): string {
  return new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

/** Excel column letter for a 1-based index. */
export function col(n: number): string {
  let s = "";
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}
