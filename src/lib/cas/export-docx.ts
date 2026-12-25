import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  PageBreak,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { Block } from "./document";

const MAROON = "8E1C2B";
const INK = "1C1614";
const PAPER = "F7F1E8";
const RULE = "D9CBBA";

const border = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: RULE,
};

const borders = { top: border, bottom: border, left: border, right: border };

function run(text: string, opts?: { bold?: boolean; color?: string; size?: number; italics?: boolean }): TextRun {
  return new TextRun({
    text: text || " ",
    bold: opts?.bold,
    italics: opts?.italics,
    color: opts?.color ?? INK,
    size: opts?.size ?? 21,
    font: "Calibri",
  });
}

function para(text: string, opts?: { bold?: boolean; after?: number; center?: boolean; size?: number; color?: string; italics?: boolean }): Paragraph {
  return new Paragraph({
    alignment: opts?.center ? AlignmentType.CENTER : AlignmentType.LEFT,
    spacing: { after: opts?.after ?? 120, before: 40 },
    children: [run(text, opts)],
  });
}

function cell(text: string, width: number, header = false): TableCell {
  return new TableCell({
    width: { size: width, type: WidthType.PERCENTAGE },
    borders,
    shading: header ? { type: ShadingType.CLEAR, fill: MAROON } : undefined,
    margins: { top: 40, bottom: 40, left: 60, right: 60 },
    children: [
      new Paragraph({
        children: [run(text, { bold: header, color: header ? "FFF7F4" : INK, size: header ? 16 : 18 })],
      }),
    ],
  });
}

function makeTable(headers: string[], rows: string[][]): Table {
  const width = Math.floor(100 / Math.max(headers.length, 1));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: headers.map((header) => cell(header, width, true)),
      }),
      ...rows.map(
        (row) =>
          new TableRow({
            cantSplit: true,
            children: headers.map((_, index) => cell(row[index] ?? "", width)),
          }),
      ),
    ],
  });
}

export async function buildDocx(blocks: Block[]): Promise<Blob> {
  const children: (Paragraph | Table)[] = [];
  blocks.forEach((block) => {
    if (block.kind === "break") {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    } else if (block.kind === "h1") {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 280, after: 80 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: MAROON, space: 1 } },
          children: [run(block.text, { bold: true, size: 28, color: MAROON })],
        }),
      );
    } else if (block.kind === "h2") {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 220, after: 60 },
          children: [run(block.text, { bold: true, size: 24, color: MAROON })],
        }),
      );
    } else if (block.kind === "p") {
      children.push(para(block.text));
    } else if (block.kind === "note") {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 120 },
          shading: { type: ShadingType.CLEAR, fill: PAPER },
          children: [run(block.text, { italics: true, size: 18 })],
        }),
      );
    } else if (block.kind === "kv") {
      children.push(
        makeTable(
          ["Particular", "Entry"],
          block.rows.map(([label, value]) => [label, value]),
        ),
      );
      children.push(para(""));
    } else {
      children.push(makeTable(block.headers, block.rows));
      children.push(para(""));
    }
  });

  const doc = new Document({
    creator: "RGUKT AP CAS Form",
    title: "RGUKT AP CAS application",
    description: "Career Advancement Scheme preparation copy",
    sections: [
      {
        properties: {
          page: { margin: { top: 900, bottom: 800, left: 720, right: 720 } },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run("RGUKT ANDHRA PRADESH - CAS PROMOTION PROFORMA", { bold: true, size: 16, color: MAROON })],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  run("Preparation copy. Check every claim against your certificates. Page ", { size: 16, color: "6E645C" }),
                  new TextRun({ children: [PageNumber.CURRENT], font: "Calibri", size: 16, color: "6E645C" }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}
