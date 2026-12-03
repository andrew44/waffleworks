/**
 * build-doc.ts — build a styled consulting .docx (scoping, proposal, SOW,
 * charter) from Markdown.
 */
const DOC = `
Build a styled consulting .docx (scoping document, proposal, SOW, charter) from Markdown.

Supported Markdown: # / ## / ### headings, paragraphs, - or * bullets (two-space
indent for level 2), 1. numbered lists (each list restarts at 1), | pipe | tables |,
> callouts, **bold**, *italic*, \`code\`, [TBC: ...] placeholders (highlighted), and
'---' page breaks.

Usage:
  npx tsx scripts/build-doc.ts src/proposal.md out/Acme_Proposal_v1.docx \\
      --title "Proposal" --client "Acme Ltd" [--subtitle ...] [--author ...] \\
      [--date "12 January 2027"] [--version v1] \\
      [--contract --client-legal "Acme Ltd" --supplier-legal "X LLP"] \\
      [--no-confidential] [--no-cover] [--accent 1F3864]

--contract  SOW mode: numbered section headings, document-control table, signature page.
`;
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import {
  AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, LevelFormat, Packer,
  PageBreak, PageNumber, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType,
} from "docx";
import { ACCENT, todayLong, usage } from "./lib/common.ts";

const { values: a, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    title: { type: "string" }, client: { type: "string" }, subtitle: { type: "string" },
    author: { type: "string" }, date: { type: "string" }, version: { type: "string", default: "v1" },
    contract: { type: "boolean", default: false }, "client-legal": { type: "string" },
    "supplier-legal": { type: "string" }, "no-confidential": { type: "boolean", default: false },
    "no-cover": { type: "boolean", default: false }, accent: { type: "string", default: ACCENT },
    help: { type: "boolean", short: "h" },
  },
});
usage(DOC, positionals, 2);
if (!a.title || !a.client) {
  console.error("--title and --client are required");
  process.exit(2);
}
const [src, out] = positionals;
const title = a.title, client = a.client, accent = a.accent!.toUpperCase();
const date = a.date ?? todayLong();
const GREY = "7F7F7F", DARK = "404040";
const cm = (n: number) => Math.round(n * 567); // twips

type RunOpts = { bold?: boolean; color?: string; size?: number };
const INLINE = /(\[TBC[^\]]*\]|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/;

/** Convert inline Markdown to TextRuns. size is in points. */
function runs(text: string, o: RunOpts = {}): TextRun[] {
  return text.split(INLINE).filter(Boolean).map((part) => {
    let t = part, bold = o.bold ?? false, italics = false, code = false, tbc = false;
    if (t.startsWith("[TBC")) tbc = true;
    else if (t.startsWith("**") && t.endsWith("**")) { t = t.slice(2, -2); bold = true; }
    else if (t.startsWith("`") && t.endsWith("`")) { t = t.slice(1, -1); code = true; }
    else if (t.startsWith("*") && t.endsWith("*") && t.length > 2) { t = t.slice(1, -1); italics = true; }
    return new TextRun({
      text: t, bold, italics, color: o.color,
      size: o.size ? Math.round(o.size * 2) : undefined,
      font: code ? "Consolas" : undefined,
      highlight: tbc ? "yellow" : undefined,
    });
  });
}

const para = (text: string, o: RunOpts & { after?: number } = {}) =>
  new Paragraph({ children: runs(text, o), spacing: o.after !== undefined ? { after: o.after } : undefined });
const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

function cell(text: string, o: RunOpts & { fill?: string; widthPct?: number } = {}) {
  return new TableCell({
    children: [new Paragraph({ children: runs(text, o), spacing: { after: 40 } })],
    shading: o.fill ? { type: ShadingType.CLEAR, color: "auto", fill: o.fill } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    width: o.widthPct ? { size: o.widthPct, type: WidthType.PERCENTAGE } : undefined,
  });
}

function table(rows: string[][]): (Table | Paragraph)[] {
  const [head, ...body] = rows;
  const n = head.length;
  const trs = [
    new TableRow({ tableHeader: true, cantSplit: true,
      children: head.map((h) => cell(h, { bold: true, color: "FFFFFF", size: 9.5, fill: accent })) }),
    ...body.map((r, ri) => {
      const totalRow = r.some(Boolean) && r.filter(Boolean).every((x) => x.startsWith("**"));
      const fill = totalRow ? "DCE6F1" : ri % 2 === 1 ? "F2F2F2" : undefined;
      return new TableRow({ cantSplit: true,
        children: Array.from({ length: n }, (_, j) => cell(r[j] ?? "", { size: 9.5, fill })) });
    }),
  ];
  return [new Table({ rows: trs, width: { size: 100, type: WidthType.PERCENTAGE } }), new Paragraph({})];
}

function parseRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|")) s = s.slice(0, -1);
  return s.split("|").map((c) => c.trim());
}

const LIST = /^(\s*)([-*]|\d+[.)])\s+(.*)$/;

function render(md: string): (Paragraph | Table)[] {
  const out: (Paragraph | Table)[] = [];
  const lines = md.split(/\r?\n/);
  const h = [0, 0, 0];
  let listInstance = 0, inNumbered = false;
  let i = 0;
  while (i < lines.length) {
    const line = lines[i], s = line.trim();
    if (!s) { i++; continue; }
    if (!LIST.test(line)) inNumbered = false;
    if (s === "---") { out.push(pageBreak()); i++; continue; }

    const hm = /^(#{1,3})\s+(.*)$/.exec(s);
    if (hm) {
      const lvl = hm[1].length;
      let text = hm[2];
      if (a.contract && lvl <= 2) {
        h[lvl - 1]++;
        for (let j = lvl; j < 3; j++) h[j] = 0;
        text = `${h.slice(0, lvl).join(".")}  ${text}`;
      }
      const heading = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3][lvl - 1];
      out.push(new Paragraph({ heading, children: runs(text) }));
      i++; continue;
    }

    if (s.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const r = parseRow(lines[i]);
        if (!r.filter(Boolean).every((c) => /^:?-{2,}:?$/.test(c))) rows.push(r);
        i++;
      }
      if (rows.length) out.push(...table(rows));
      continue;
    }

    if (s.startsWith(">")) {
      out.push(new Paragraph({
        children: runs(s.replace(/^>\s*/, ""), { color: DARK }),
        indent: { left: cm(0.6) },
        border: { left: { style: BorderStyle.SINGLE, size: 18, space: 8, color: accent } },
      }));
      i++; continue;
    }

    const lm = LIST.exec(line);
    if (lm) {
      const level = lm[1].replace(/\t/g, "  ").length >= 2 ? 1 : 0;
      const numbered = /^\d/.test(lm[2]);
      if (numbered && !inNumbered) { listInstance++; inNumbered = true; }
      out.push(new Paragraph({
        children: runs(lm[3]),
        numbering: numbered ? { reference: "numbers", level, instance: listInstance } : { reference: "bullets", level },
        spacing: { after: 40 },
      }));
      i++; continue;
    }

    // paragraph: join consecutive plain lines
    const buf = [s];
    i++;
    while (i < lines.length && lines[i].trim() && !/^(#|\||>|---$|([-*]|\d+[.)])\s)/.test(lines[i].trim())) {
      buf.push(lines[i].trim());
      i++;
    }
    out.push(para(buf.join(" ")));
  }
  return out;
}

function cover(): (Paragraph | Table)[] {
  const c: (Paragraph | Table)[] = [];
  for (let k = 0; k < 6; k++) c.push(new Paragraph({}));
  c.push(para(title, { bold: true, color: accent, size: 28 }));
  if (a.subtitle) c.push(para(a.subtitle, { color: DARK, size: 14 }));
  c.push(para(`Prepared for ${client}`, { color: DARK, size: 12 }), new Paragraph({}));
  for (const [k, v] of [["Prepared by", a.author], ["Date", date], ["Version", a.version]] as const) {
    if (v) c.push(para(`**${k}:** ${v}`, { color: DARK, size: 10 }));
  }
  if (a.contract) {
    c.push(new Paragraph({}), para("Document control", { bold: true, color: accent, size: 11 }));
    const hdr = ["Version", "Date", "Author", "Change"];
    const row = [a.version ?? "v1", date, a.author ?? "", "Initial issue"];
    c.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({ children: hdr.map((x) => cell(x, { bold: true, color: "FFFFFF", size: 9, fill: accent })) }),
        new TableRow({ children: row.map((x) => cell(x, { size: 9 })) }),
      ],
    }));
  }
  c.push(pageBreak());
  return c;
}

function signatures(): (Paragraph | Table)[] {
  const parties = [a["client-legal"] ?? client, a["supplier-legal"] ?? a.author ?? "Supplier"];
  const labels = ["Signature", "Name", "Title", "Date"];
  return [
    pageBreak(),
    new Paragraph({ heading: HeadingLevel.HEADING_1, children: runs("Signatures") }),
    para("By signing below, the parties align on and agree to the terms of this Statement of Work, unlocking mobilisation at pace."),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({ children: parties.map((p) =>
          cell(`For and on behalf of ${p}`, { bold: true, color: "FFFFFF", fill: accent, widthPct: 50 })) }),
        ...labels.map((lab) => new TableRow({
          children: parties.map(() => new TableCell({
            children: [new Paragraph({ children: runs(`${lab}:`, { color: DARK }),
              spacing: { after: lab === "Signature" ? 560 : 60 } })],
            margins: { top: 60, bottom: 60, left: 100, right: 100 },
          })),
        })),
      ],
    }),
  ];
}

const small = { color: GREY, size: 8 };
const footerRuns = [
  ...(a["no-confidential"] ? [] : runs(`Confidential — prepared for ${client}    `, small)),
  new TextRun({ text: "Page ", color: GREY, size: 16 }),
  new TextRun({ children: [PageNumber.CURRENT], color: GREY, size: 16 }),
];

const heading = (id: string, name: string, pt: number, before: number) => ({
  id, name, basedOn: "Normal", next: "Normal", quickFormat: true,
  run: { font: "Calibri", size: pt * 2, bold: true, color: accent },
  paragraph: { spacing: { before: before * 20, after: 80 }, keepNext: true, outlineLevel: +id.slice(-1) - 1 },
});
const levels = (format: (typeof LevelFormat)[keyof typeof LevelFormat], texts: string[]) =>
  texts.map((text, level) => ({
    level, format, text, alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: cm(0.75 + 0.75 * level), hanging: cm(0.6) } } },
  }));

const md = readFileSync(src, "utf8");
const doc = new Document({
  title, subject: client, creator: a.author ?? "",
  styles: {
    default: { document: { run: { font: "Calibri", size: 21 }, paragraph: { spacing: { after: 120, line: 276 } } } },
    paragraphStyles: [heading("Heading1", "Heading 1", 16, 18), heading("Heading2", "Heading 2", 13, 12),
      heading("Heading3", "Heading 3", 11, 10)],
  },
  numbering: {
    config: [
      { reference: "bullets", levels: levels(LevelFormat.BULLET, ["•", "–"]) },
      { reference: "numbers", levels: levels(LevelFormat.DECIMAL, ["%1.", "%2."]) },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 },
      margin: { top: cm(2), bottom: cm(2), left: cm(2.2), right: cm(2.2) } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT,
      children: runs(`${client}  |  ${title}`, small) })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: footerRuns })] }) },
    children: [...(a["no-cover"] ? [] : cover()), ...render(md), ...(a.contract ? signatures() : [])],
  }],
});

writeFileSync(out, await Packer.toBuffer(doc));
const tbc = (md.match(/\[TBC/g) ?? []).length;
console.log(`Wrote ${out}` + (tbc ? `  (${tbc} [TBC] placeholders highlighted)` : ""));
