/**
 * usePdfExport — generates a print-optimized PDF of an itinerary.
 * Uses html2canvas + jsPDF for client-side, pixel-perfect PDF generation.
 * Falls back to window.print() if canvas capture fails.
 */
import { useState, useCallback } from "react";
import { toast } from "sonner";

export interface PdfMeta {
  bookingId?: string;
  travelerName?: string;
  startDate?: string;
  endDate?: string;
}

export function usePdfExport() {
  const [exporting, setExporting] = useState(false);

  const exportPdf = useCallback(async (elementId: string, meta: PdfMeta = {}) => {
    setExporting(true);
    try {
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import("jspdf"),
        import("html2canvas"),
      ]);

      const element = document.getElementById(elementId);
      if (!element) {
        toast.error("Could not find itinerary content to export.");
        return;
      }

      const DISCLAIMER = `WEATHER & COAST GUARD DISCLAIMER: Andaman Fiesta acts solely as a travel facilitator. Ferry and inter-island transport services are operated by third-party providers and are subject to Coast Guard / Port Authority clearances. Andaman Fiesta bears no liability for schedule changes, cancellations, or delays caused by adverse weather, sea state conditions, or government authority decisions. By travelling, you acknowledge these terms. Emergency contacts: Port Blair HQ: +91-3192-230-500 | Havelock Coordinator: +91-9434-260-100 | Neil Island Coordinator: +91-9434-260-101 | Coast Guard Maritime Rescue: +91-3192-231-788`;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        windowWidth: 900,
      });

      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 14;
      const contentWidth = pageWidth - margin * 2;

      const addHeader = (pageNum: number, totalPages: number) => {
        pdf.setFillColor(5, 30, 52);
        pdf.rect(0, 0, pageWidth, 22, "F");
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(13);
        pdf.setFont("helvetica", "bold");
        pdf.text("🌊 Andaman Fiesta", margin, 10);
        pdf.setFontSize(8);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(160, 220, 255);
        pdf.text("Premium Island Travel · Est. 2007 · IATO & TAAI Member", margin, 16);
        if (meta.bookingId) {
          pdf.setTextColor(255, 210, 100);
          pdf.text(`Booking: ${meta.bookingId}`, pageWidth - margin - 50, 10, { align: "right" });
        }
        if (meta.travelerName) {
          pdf.setTextColor(200, 240, 255);
          pdf.text(`Traveller: ${meta.travelerName}`, pageWidth - margin - 50, 16, { align: "right" });
        }
        pdf.setTextColor(100, 120, 140);
        pdf.setFontSize(7);
        pdf.text(`Page ${pageNum} of ${totalPages}`, pageWidth - margin, pageHeight - 6, { align: "right" });
      };

      const addDisclaimerPage = () => {
        pdf.addPage();
        const lastPage = pdf.getNumberOfPages();
        addHeader(lastPage, lastPage);

        pdf.setFillColor(255, 247, 235);
        pdf.rect(margin, 26, contentWidth, pageHeight - 50, "F");
        pdf.setDrawColor(217, 119, 6);
        pdf.rect(margin, 26, contentWidth, pageHeight - 50, "S");

        pdf.setTextColor(120, 53, 15);
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "bold");
        pdf.text("⚠ Weather & Coast Guard Disclaimer", margin + 6, 38);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(60, 30, 5);
        const lines = pdf.splitTextToSize(DISCLAIMER, contentWidth - 12);
        pdf.text(lines, margin + 6, 50);

        pdf.setFontSize(9);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(30, 60, 100);
        pdf.text("Island Emergency Contacts", margin + 6, 110);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        const contacts = [
          "Port Blair HQ (Andaman Fiesta): +91-3192-230-500",
          "Havelock Island Coordinator: +91-9434-260-100",
          "Neil Island Coordinator: +91-9434-260-101",
          "Coast Guard Maritime Rescue Coordination: +91-3192-231-788",
          "Port Blair General Hospital (Emergency): +91-3192-232-102",
        ];
        contacts.forEach((c, i) => {
          pdf.text(`• ${c}`, margin + 6, 118 + i * 7);
        });
      };

      const imgData = canvas.toDataURL("image/jpeg", 0.92);
      const imgWidth = contentWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const contentAreaHeight = pageHeight - 28 - 14;
      const totalPages = Math.ceil(imgHeight / contentAreaHeight) + 1;

      let yOffset = 0;
      let pageNum = 1;

      while (yOffset < imgHeight) {
        if (pageNum > 1) pdf.addPage();
        addHeader(pageNum, totalPages);

        const sliceHeight = Math.min(contentAreaHeight, imgHeight - yOffset);
        const srcY = (yOffset / imgHeight) * canvas.height;
        const srcH = (sliceHeight / imgHeight) * canvas.height;

        const sliceCanvas = document.createElement("canvas");
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = srcH;
        const ctx = sliceCanvas.getContext("2d")!;
        ctx.drawImage(canvas, 0, -srcY);
        const sliceData = sliceCanvas.toDataURL("image/jpeg", 0.92);
        pdf.addImage(sliceData, "JPEG", margin, 26, imgWidth, sliceHeight);

        yOffset += contentAreaHeight;
        pageNum++;
      }

      addDisclaimerPage();

      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `AndamanFiesta-Itinerary-${meta.bookingId || dateStr}.pdf`;
      pdf.save(filename);
      toast.success("Itinerary PDF downloaded successfully.");
    } catch (err) {
      console.error("PDF export failed:", err);
      toast.error("PDF export failed. Opening print dialog as fallback…");
      window.print();
    } finally {
      setExporting(false);
    }
  }, []);

  return { exportPdf, exporting };
}
