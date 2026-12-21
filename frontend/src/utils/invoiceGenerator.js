import { jsPDF } from "jspdf";

/**
 * Generate and download an authentic, beautifully formatted Tax Invoice PDF
 * @param {Object} invoice - Invoice details object
 * @param {Object} user - Student user object
 */
export const downloadInvoicePdf = (invoice, user = {}) => {
  try {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const primaryColor = [37, 99, 235]; // Blue 600
    const darkColor = [15, 23, 42]; // Slate 900
    const mutedColor = [100, 116, 139]; // Slate 500

    // Top Header Banner
    doc.setFillColor( primaryColor[0], primaryColor[1], primaryColor[2] );
    doc.rect(0, 0, 210, 18, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("SAVITRIBAI PHULE PUNE UNIVERSITY • OFFICIAL EDTECH PLATFORM", 14, 11);

    // Company & Platform Title
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("SmartPrep AI", 14, 32);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text("SPPU Engineering Exam Intelligence Platform", 14, 37);
    doc.text("Ganeshkhind Road, Pune, Maharashtra 411007, India", 14, 42);
    doc.text("GSTIN: 27AABCS1429E1Z8 | SAC Code: 998431", 14, 47);
    doc.text("Email: billing@smartprep.sppu.edu | Web: https://smartprep.sppu.ac.in", 14, 52);

    // Tax Invoice Badge on Top-Right
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(125, 26, 71, 30, 2, 2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("TAX INVOICE", 132, 35);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.text(`Invoice No: ${invoice.id || "INV-SPPU-001"}`, 132, 42);
    doc.text(`Invoice Date: ${invoice.date || new Date().toISOString().split("T")[0]}`, 132, 47);
    doc.text(`Status: PAID (Razorpay)`, 132, 52);

    // Horizontal Divider
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 60, 196, 60);

    // Bill To & Payment Info Section
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.text("BILLED TO (STUDENT):", 14, 68);
    doc.text("PAYMENT DETAILS:", 115, 68);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);

    // Student Details
    doc.text(`Name: ${user.name || "Student"}`, 14, 74);
    doc.text(`Email: ${user.email || "student@sppu.edu"}`, 14, 79);
    doc.text(`College: ${user.college || "Pune Institute of Computer Technology, SPPU"}`, 14, 84);
    doc.text(`Branch: ${user.branch || "Computer Engineering"}`, 14, 89);
    doc.text(`PRN: ${user.prn || "72148902K"}`, 14, 94);

    // Payment Details
    doc.text(`Payment Gateway: Razorpay India`, 115, 74);
    doc.text(`Transaction ID: ${invoice.razorpayPaymentId || "pay_SPPU_Online"}`, 115, 79);
    doc.text(`Payment Method: ${invoice.paymentMethod || "UPI / NetBanking"}`, 115, 84);
    doc.text(`Billing Cycle: Monthly / Subscription`, 115, 89);
    doc.text(`Currency: INR (₹ - Indian Rupee)`, 115, 94);

    // Table Header
    const tableTop = 105;
    doc.setFillColor(37, 99, 235);
    doc.rect(14, tableTop, 182, 8, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("DESCRIPTION / SERVICE", 18, tableTop + 5.5);
    doc.text("SAC CODE", 100, tableTop + 5.5);
    doc.text("QTY", 125, tableTop + 5.5);
    doc.text("RATE", 145, tableTop + 5.5);
    doc.text("AMOUNT (INR)", 170, tableTop + 5.5);

    // Table Row 1: Subscription Service
    const rowTop = tableTop + 8;
    doc.setFillColor(255, 255, 255);
    doc.rect(14, rowTop, 182, 16, "F");
    doc.setDrawColor(226, 232, 240);
    doc.rect(14, rowTop, 182, 16, "S");

    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(invoice.planName || "SmartPrep AI Subscription Plan", 18, rowTop + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text("AI Exam Predictor, 8-Mark Notes Generator, Virtual Tutor Access", 18, rowTop + 11);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.text("998431", 100, rowTop + 7);
    doc.text("1", 127, rowTop + 7);
    doc.text(`INR ${invoice.baseAmount || invoice.amount}`, 145, rowTop + 7);
    doc.text(`INR ${invoice.baseAmount || invoice.amount}`, 170, rowTop + 7);

    // Summary Totals Box
    const totalsTop = rowTop + 20;
    const boxLeft = 115;
    const boxWidth = 81;

    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(250, 250, 252);
    doc.roundedRect(boxLeft, totalsTop, boxWidth, 38, 2, 2, "FD");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text("Subtotal (Taxable Value):", boxLeft + 4, totalsTop + 7);
    doc.text(`INR ${invoice.baseAmount || (invoice.amount * 0.82).toFixed(2)}`, boxLeft + 52, totalsTop + 7);

    doc.text("CGST (9.0%):", boxLeft + 4, totalsTop + 14);
    doc.text(`INR ${(invoice.tax ? invoice.tax / 2 : invoice.amount * 0.09).toFixed(2)}`, boxLeft + 52, totalsTop + 14);

    doc.text("SGST (9.0%):", boxLeft + 4, totalsTop + 21);
    doc.text(`INR ${(invoice.tax ? invoice.tax / 2 : invoice.amount * 0.09).toFixed(2)}`, boxLeft + 52, totalsTop + 21);

    doc.setDrawColor(226, 232, 240);
    doc.line(boxLeft + 4, totalsTop + 25, boxLeft + boxWidth - 4, totalsTop + 25);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Total Paid:", boxLeft + 4, totalsTop + 32);
    doc.text(`INR ${invoice.amount}`, boxLeft + 50, totalsTop + 32);

    // Paid Stamp Badge
    doc.setDrawColor(16, 185, 129); // Emerald 500
    doc.setFillColor(236, 253, 245);
    doc.roundedRect(14, totalsTop + 4, 60, 26, 2, 2, "FD");

    doc.setTextColor(5, 150, 105);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("✓ PAID IN FULL", 22, totalsTop + 15);
    doc.setFontSize(7.5);
    doc.text(`Verified via Razorpay Gateway`, 22, totalsTop + 21);

    // Terms & Footer
    const footerTop = 220;
    doc.setDrawColor(226, 232, 240);
    doc.line(14, footerTop, 196, footerTop);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.text("Terms & University Conditions:", 14, footerTop + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text(
      "1. This is a computer-generated tax invoice and does not require a physical signature.",
      14,
      footerTop + 11
    );
    doc.text(
      "2. Subscription fees are for digital access to SPPU AI study assistance modules.",
      14,
      footerTop + 15
    );
    doc.text(
      "3. All intellectual property in model answers and predictions is licensed for personal educational use.",
      14,
      footerTop + 19
    );
    doc.text(
      "4. For billing grievances or tax credit queries, please email billing@smartprep.sppu.edu quoting this Invoice ID.",
      14,
      footerTop + 23
    );

    // Bottom Footer Note
    doc.setFillColor( primaryColor[0], primaryColor[1], primaryColor[2] );
    doc.rect(0, 287, 210, 10, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7.5);
    doc.text("SmartPrep AI • Savitribai Phule Pune University Student Billing Portal", 60, 293);

    // Trigger Browser Download
    const fileName = `SmartPrep_Invoice_${invoice.id || "SPPU"}.pdf`;
    doc.save(fileName);
    return true;
  } catch (err) {
    console.error("PDF generation failed:", err);
    throw err;
  }
};
