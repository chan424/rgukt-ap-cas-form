export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 20_000);
}

export async function shareFiles(files: File[], text: string): Promise<"shared" | "unsupported" | "dismissed"> {
  const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
  if (!nav.share || !nav.canShare?.({ files })) return "unsupported";
  try {
    await nav.share({ files, title: "RGUKT AP CAS application", text });
    return "shared";
  } catch {
    return "dismissed";
  }
}

export async function emailFiles(gmail: string, pdf: Blob, docx: Blob, pdfName: string, docxName: string, summary: string): Promise<{ status: "sent" | "confirm" | "failed"; detail: string }> {
  try {
    const body = new FormData();
    body.append("_subject", `RGUKT AP CAS application - ${pdfName.replace(/\.pdf$/i, "")}`);
    body.append("_captcha", "false");
    body.append("_template", "box");
    body.append("message", summary);
    body.append("attachment", pdf, pdfName);
    body.append("attachment", docx, docxName);
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(gmail)}`, {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
      signal: AbortSignal.timeout(15000),
    });
    const text = await res.text();
    const lower = text.toLowerCase();
    if (!res.ok) return { status: "failed", detail: "The mail service did not accept the files. Use the downloaded copies, or share them to Gmail from the buttons below." };
    if (lower.includes("confirm") || lower.includes("activat") || lower.includes("verify")) {
      return { status: "confirm", detail: "A confirmation note was sent to that inbox. Open it once, then press Send again so the Word file and the PDF are delivered." };
    }
    return { status: "sent", detail: "The Word file and the PDF were handed to the mail service for that inbox. Check the inbox, and the spam folder." };
  } catch {
    return { status: "failed", detail: "Mail could not be sent from this browser. The files are still downloaded on this device." };
  }
}
