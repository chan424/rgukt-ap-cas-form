import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Block } from "./document";

type Doc = jsPDF & { lastAutoTable?: { finalY: number } };

const MAROON: [number, number, number] = [142, 28, 43];
const INK: [number, number, number] = [28, 22, 20];
const MUTED: [number, number, number] = [110, 100, 92];

function paintChrome(doc: jsPDF) {
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setFillColor(...MAROON);
    doc.rect(0, 0, 210, 14, "F");
    doc.setFont("times", "bold");
    doc.setFontSize(9);
    doc.setTextColor(255, 247, 244);
    doc.text("RAJIV GANDHI UNIVERSITY OF KNOWLEDGE TECHNOLOGIES, ANDHRA PRADESH", 105, 6, { align: "center" });
    doc.setFont("times", "normal");
    doc.setFontSize(8);
    doc.text("Career Advancement Scheme - preparation copy under UGC Regulations", 105, 11, { align: "center" });
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(`Verify against office records. Not a University acknowledgement.  ${page} / ${pages}`, 105, 291, { align: "center" });
  }
}

export function buildPdf(blocks: Block[]): Blob {
  const doc = new jsPDF({ unit: "mm", format: "a4" }) as Doc;
  let y = 20;

  const need = (height: number) => {
    if (y + height > 280) {
      doc.addPage();
      y = 20;
    }
  };

  const write = (text: string, size: number, style: "normal" | "bold" | "italic", color: [number, number, number], gap: number) => {
    doc.setFont("times", style === "italic" ? "italic" : style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, 180) as string[];
    need(lines.length * (size * 0.45) + gap);
    doc.text(lines, 15, y);
    y += lines.length * (size * 0.42) + gap;
  };

  blocks.forEach((block) => {
    if (block.kind === "break") {
      doc.addPage();
      y = 20;
    } else if (block.kind === "h1") {
      y += 2;
      write(block.text, 13, "bold", MAROON, 3);
    } else if (block.kind === "h2") {
      y += 1;
      write(block.text, 11.5, "bold", MAROON, 2);
    } else if (block.kind === "p") {
      write(block.text, 10, "normal", INK, 2);
    } else if (block.kind === "note") {
      write(block.text, 9, "italic", MUTED, 2);
    } else if (block.kind === "kv") {
      autoTable(doc, {
        startY: y,
        margin: { top: 18, left: 15, right: 15, bottom: 16 },
        head: [["Particular", "Entry"]],
        body: block.rows,
        theme: "grid",
        styles: { font: "times", fontSize: 8.5, textColor: INK, cellPadding: 1.4, overflow: "linebreak" },
        headStyles: { fillColor: MAROON, textColor: [255, 247, 244], fontStyle: "bold" },
        columnStyles: { 0: { cellWidth: 68, fontStyle: "bold" }, 1: { cellWidth: 112 } },
      });
      y = (doc.lastAutoTable?.finalY ?? y) + 4;
    } else {
      autoTable(doc, {
        startY: y,
        margin: { top: 18, left: 12, right: 12, bottom: 16 },
        head: [block.headers],
        body: block.rows,
        theme: "grid",
        styles: { font: "times", fontSize: 7.5, textColor: INK, cellPadding: 1.2, overflow: "linebreak" },
        headStyles: { fillColor: MAROON, textColor: [255, 247, 244], fontStyle: "bold", fontSize: 7.5 },
      });
      y = (doc.lastAutoTable?.finalY ?? y) + 4;
    }
  });

  paintChrome(doc);
  return doc.output("blob");
}
