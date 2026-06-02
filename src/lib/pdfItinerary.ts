import { jsPDF } from "jspdf";
import { SiteConfig } from "@/config/siteConfig";

export type ItineraryPdfInput = {
  packageTitle: string;
  subtitle?: string;
  duration: string;
  priceDisplay: string;
  description?: string;
  highlights?: string[];
  inclusions?: string[];
  exclusions?: string[];
  itinerary: string[];
  guestName?: string;
  personalNote?: string;
};

// Theme — pulled from the Andaman Fiesta design system (ocean teal + gold).
const COLORS = {
  ink: [18, 32, 47] as [number, number, number],
  muted: [110, 124, 140] as [number, number, number],
  teal: [22, 138, 156] as [number, number, number],
  gold: [201, 168, 76] as [number, number, number],
  panel: [244, 247, 250] as [number, number, number],
  hairline: [220, 226, 232] as [number, number, number],
};

function rgb(doc: jsPDF, c: [number, number, number]) {
  doc.setTextColor(c[0], c[1], c[2]);
}
function fillRgb(doc: jsPDF, c: [number, number, number]) {
  doc.setFillColor(c[0], c[1], c[2]);
}
function drawRgb(doc: jsPDF, c: [number, number, number]) {
  doc.setDrawColor(c[0], c[1], c[2]);
}

export function generateItineraryPdf(input: ItineraryPdfInput): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  let y = 0;

  // ---------- Hero band ----------
  fillRgb(doc, COLORS.ink);
  doc.rect(0, 0, pageW, 140, "F");
  fillRgb(doc, COLORS.teal);
  doc.rect(0, 138, pageW, 2, "F");

  rgb(doc, COLORS.gold);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(SiteConfig.companyName.toUpperCase(), margin, 50, { charSpace: 2 });

  rgb(doc, [255, 255, 255]);
  doc.setFontSize(22);
  doc.text(input.packageTitle, margin, 82, { maxWidth: pageW - margin * 2 });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  rgb(doc, [200, 215, 225]);
  const sub = [input.subtitle, input.duration, input.priceDisplay].filter(Boolean).join("  •  ");
  doc.text(sub, margin, 110, { maxWidth: pageW - margin * 2 });

  y = 170;

  // ---------- Optional personalisation ----------
  if (input.guestName || input.personalNote) {
    fillRgb(doc, COLORS.panel);
    doc.roundedRect(margin, y, pageW - margin * 2, 56, 8, 8, "F");
    rgb(doc, COLORS.teal);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("CRAFTED FOR", margin + 16, y + 20, { charSpace: 2 });
    rgb(doc, COLORS.ink);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(input.guestName ?? "Our valued guest", margin + 16, y + 38);
    if (input.personalNote) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      rgb(doc, COLORS.muted);
      doc.text(input.personalNote, margin + 160, y + 38, { maxWidth: pageW - margin * 2 - 180 });
    }
    y += 80;
  }

  // ---------- Description ----------
  if (input.description) {
    rgb(doc, COLORS.muted);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(input.description, pageW - margin * 2);
    doc.text(lines, margin, y);
    y += lines.length * 13 + 12;
  }

  // ---------- Helper: section title ----------
  const sectionTitle = (label: string) => {
    ensureSpace(40);
    rgb(doc, COLORS.teal);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(label.toUpperCase(), margin, y, { charSpace: 2 });
    drawRgb(doc, COLORS.gold);
    doc.setLineWidth(1);
    doc.line(margin, y + 6, margin + 36, y + 6);
    y += 22;
    rgb(doc, COLORS.ink);
    doc.setFontSize(11);
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - 60) {
      addFooter();
      doc.addPage();
      y = margin;
    }
  };

  // ---------- Highlights ----------
  if (input.highlights?.length) {
    sectionTitle("Trip highlights");
    doc.setFont("helvetica", "normal");
    input.highlights.forEach((h) => {
      ensureSpace(18);
      fillRgb(doc, COLORS.gold);
      doc.circle(margin + 3, y - 3, 2, "F");
      rgb(doc, COLORS.ink);
      doc.text(h, margin + 14, y, { maxWidth: pageW - margin * 2 - 14 });
      y += 16;
    });
    y += 6;
  }

  // ---------- Itinerary ----------
  sectionTitle("Day by day");
  input.itinerary.forEach((day, i) => {
    const lines = doc.splitTextToSize(day, pageW - margin * 2 - 40);
    const needed = Math.max(30, lines.length * 13 + 12);
    ensureSpace(needed);
    // Day badge
    fillRgb(doc, COLORS.teal);
    doc.roundedRect(margin, y - 12, 28, 22, 4, 4, "F");
    rgb(doc, [255, 255, 255]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(String(i + 1), margin + 14, y + 3, { align: "center" });
    // Body
    rgb(doc, COLORS.ink);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(lines, margin + 40, y);
    y += lines.length * 13 + 10;
    // Divider
    drawRgb(doc, COLORS.hairline);
    doc.setLineWidth(0.5);
    doc.line(margin + 40, y, pageW - margin, y);
    y += 8;
  });

  // ---------- Inclusions / Exclusions ----------
  if (input.inclusions?.length || input.exclusions?.length) {
    ensureSpace(50);
    sectionTitle("What's included");
    const colW = (pageW - margin * 2 - 20) / 2;
    const startY = y;
    let leftY = startY;
    let rightY = startY;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    (input.inclusions ?? []).forEach((item) => {
      const lines = doc.splitTextToSize(item, colW - 14);
      rgb(doc, COLORS.teal);
      doc.text("✓", margin, leftY);
      rgb(doc, COLORS.ink);
      doc.text(lines, margin + 12, leftY, { maxWidth: colW - 14 });
      leftY += lines.length * 13 + 4;
    });
    (input.exclusions ?? []).forEach((item) => {
      const lines = doc.splitTextToSize(item, colW - 14);
      rgb(doc, COLORS.muted);
      doc.text("×", margin + colW + 20, rightY);
      doc.text(lines, margin + colW + 32, rightY, { maxWidth: colW - 14 });
      rightY += lines.length * 13 + 4;
    });
    y = Math.max(leftY, rightY) + 8;
  }

  // ---------- Emergency + contact panel ----------
  ensureSpace(90);
  fillRgb(doc, COLORS.panel);
  doc.roundedRect(margin, y, pageW - margin * 2, 78, 8, 8, "F");
  rgb(doc, COLORS.teal);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("YOUR CONCIERGE", margin + 16, y + 20, { charSpace: 2 });
  rgb(doc, COLORS.ink);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`WhatsApp / Call: ${SiteConfig.contact.phoneDisplay}`, margin + 16, y + 38);
  doc.text(`Email: ${SiteConfig.contact.email}`, margin + 16, y + 52);
  doc.text(`24/7 emergency: ${SiteConfig.contact.emergency}`, margin + 16, y + 66);
  y += 100;

  addFooter();
  return doc;

  function addFooter() {
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      rgb(doc, COLORS.muted);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(
        `${SiteConfig.companyName} · ${SiteConfig.contact.email} · ${SiteConfig.domain}`,
        margin,
        pageH - 28,
      );
      doc.text(`Page ${i} of ${totalPages}`, pageW - margin, pageH - 28, { align: "right" });
      drawRgb(doc, COLORS.hairline);
      doc.setLineWidth(0.5);
      doc.line(margin, pageH - 38, pageW - margin, pageH - 38);
    }
  }
}

export function downloadItineraryPdf(input: ItineraryPdfInput) {
  const doc = generateItineraryPdf(input);
  const safe = input.packageTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  doc.save(`${SiteConfig.companyName.replace(/\s+/g, "-")}-${safe || "itinerary"}.pdf`);
}