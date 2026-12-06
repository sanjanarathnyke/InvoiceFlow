import type { Invoice } from "@/types";
import { formatCurrency, formatDate, formatInvoiceNumber } from "./index";

function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Clean, professional A4 HTML-to-PDF export (matches legacy invoice-detail.html output).
 * Deliberately excludes heavy neobrutalism styles per migration Step 6.
 */
export async function downloadInvoicePdf(invoice: Invoice): Promise<void> {
  const html2pdfModule = await import("html2pdf.js");
  const html2pdf = html2pdfModule.default;

  const co = invoice.Company || {};
  const cust = invoice.Customer || {};
  const items = invoice.InvoiceItems || [];

  const statusColors: Record<string, string> = {
    paid: "#059669",
    pending: "#d97706",
    overdue: "#dc2626",
    draft: "#71717a",
    cancelled: "#dc2626",
  };
  const statusBg: Record<string, string> = {
    paid: "#d1fae5",
    pending: "#fef3c7",
    overdue: "#fee2e2",
    draft: "#f4f4f5",
    cancelled: "#fee2e2",
  };
  const st = (invoice.status || "draft").toLowerCase();
  const stC = statusColors[st] || "#71717a";
  const stB = statusBg[st] || "#f4f4f5";

  const invNum = formatInvoiceNumber(invoice);
  const generatedDate = formatDate(new Date(), "long");

  const itemRows = items.length
    ? items
        .map(
          (item, i) => `
          <tr style="background:${i % 2 === 0 ? "#fafafa" : "#ffffff"}">
            <td style="padding:10px 14px;color:#09090b;font-weight:600;border-bottom:1px solid #e4e4e7">${escapeHtml(item.name || "—")}</td>
            <td style="padding:10px 14px;color:#52525b;border-bottom:1px solid #e4e4e7">${escapeHtml(item.description || "—")}</td>
            <td style="padding:10px 14px;color:#09090b;text-align:center;border-bottom:1px solid #e4e4e7">${escapeHtml(item.quantity)}</td>
            <td style="padding:10px 14px;color:#09090b;text-align:right;border-bottom:1px solid #e4e4e7">${formatCurrency(item.unitPrice)}</td>
            <td style="padding:10px 14px;color:#09090b;font-weight:700;text-align:right;border-bottom:1px solid #e4e4e7">${formatCurrency(item.total)}</td>
          </tr>`
        )
        .join("")
    : `<tr><td colspan="5" style="padding:20px;text-align:center;color:#a1a1aa">No line items.</td></tr>`;

  const coBlock = `
    <p style="font-size:15px;font-weight:700;color:#09090b;margin:0 0 4px">${escapeHtml(co.name || "—")}</p>
    ${co.address ? `<p style="color:#52525b;font-size:12px;margin:2px 0;">${escapeHtml(co.address)}</p>` : ""}
    ${co.email ? `<p style="color:#52525b;font-size:12px;margin:2px 0;">${escapeHtml(co.email)}</p>` : ""}
    ${co.phone ? `<p style="color:#52525b;font-size:12px;margin:2px 0;">${escapeHtml(co.phone)}</p>` : ""}
    ${co.taxNumber ? `<p style="color:#71717a;font-size:11px;margin:4px 0 0">Tax No: ${escapeHtml(co.taxNumber)}</p>` : ""}`;

  const custBlock = `
    <p style="font-size:15px;font-weight:700;color:#09090b;margin:0 0 4px">${escapeHtml(cust.name || "—")}</p>
    ${cust.address ? `<p style="color:#52525b;font-size:12px;margin:2px 0;">${escapeHtml(cust.address)}</p>` : ""}
    ${cust.email ? `<p style="color:#52525b;font-size:12px;margin:2px 0;">${escapeHtml(cust.email)}</p>` : ""}
    ${cust.phone ? `<p style="color:#52525b;font-size:12px;margin:2px 0;">${escapeHtml(cust.phone)}</p>` : ""}`;

  const htmlContent = `
<div style="width:794px;padding:52px 60px;background:#ffffff;color:#09090b;font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;font-size:13px;line-height:1.6;box-sizing:border-box;">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:40px;padding-bottom:28px;border-bottom:2px solid #09090b">
    <div>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
        <div style="width:36px;height:36px;border-radius:8px;background:#09090b;display:flex;align-items:center;justify-content:center">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="white" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
        </div>
        <span style="font-size:18px;font-weight:800;color:#09090b;letter-spacing:-0.4px">InvoiceFlow</span>
      </div>
      <h1 style="font-size:28px;font-weight:800;color:#09090b;letter-spacing:-0.5px;margin:0">${escapeHtml(invNum)}</h1>
      <span style="display:inline-block;margin-top:8px;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;background:${stB};color:${stC}">${escapeHtml(invoice.status || "draft")}</span>
    </div>
    <div style="text-align:right">
      <p style="color:#71717a;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin:0 0 6px">Total Due</p>
      <p style="font-size:36px;font-weight:800;color:#09090b;letter-spacing:-0.5px;margin:0">${formatCurrency(invoice.total)}</p>
      <div style="margin-top:10px;font-size:12px;color:#71717a;line-height:1.8">
        <p style="margin:0">Issued: <span style="color:#09090b;font-weight:600">${formatDate(invoice.issueDate, "long")}</span></p>
        <p style="margin:0">Due: <span style="color:#09090b;font-weight:600">${formatDate(invoice.dueDate, "long")}</span></p>
      </div>
    </div>
  </div>

  <div style="display:flex;justify-content:space-between;margin-bottom:36px">
    <div style="width:48%;padding:20px;background:#fafafa;border-radius:8px;border-left:3px solid #09090b;box-sizing:border-box;">
      <p style="font-size:10px;font-weight:700;color:#71717a;letter-spacing:1.5px;text-transform:uppercase;margin:0 0 10px">From</p>
      ${coBlock}
    </div>
    <div style="width:48%;padding:20px;background:#fafafa;border-radius:8px;border-left:3px solid #71717a;box-sizing:border-box;">
      <p style="font-size:10px;font-weight:700;color:#71717a;letter-spacing:1.5px;text-transform:uppercase;margin:0 0 10px">Bill To</p>
      ${custBlock}
    </div>
  </div>

  <p style="font-size:10px;font-weight:700;color:#71717a;letter-spacing:1.5px;text-transform:uppercase;margin:0 0 12px">Line Items</p>
  <table style="width:100%;border-collapse:collapse;border:1px solid #e4e4e7;border-radius:8px;overflow:hidden;">
    <thead>
      <tr style="background:#09090b;">
        <th style="padding:12px 14px;text-align:left;color:white;font-size:11px;font-weight:600;letter-spacing:0.5px">ITEM</th>
        <th style="padding:12px 14px;text-align:left;color:white;font-size:11px;font-weight:600;letter-spacing:0.5px">DESCRIPTION</th>
        <th style="padding:12px 14px;text-align:center;color:white;font-size:11px;font-weight:600;letter-spacing:0.5px">QTY</th>
        <th style="padding:12px 14px;text-align:right;color:white;font-size:11px;font-weight:600;letter-spacing:0.5px">UNIT PRICE</th>
        <th style="padding:12px 14px;text-align:right;color:white;font-size:11px;font-weight:600;letter-spacing:0.5px">TOTAL</th>
      </tr>
    </thead>
    <tbody>${itemRows}</tbody>
  </table>

  <div style="display:flex;justify-content:flex-end;margin-top:24px">
    <div style="width:260px">
      <div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #e4e4e7">
        <span style="color:#71717a;font-size:13px">Subtotal</span>
        <span style="color:#09090b;font-weight:600">${formatCurrency(invoice.subtotal)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #e4e4e7">
        <span style="color:#71717a;font-size:13px">Tax</span>
        <span style="color:#09090b;font-weight:600">${formatCurrency(invoice.tax)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:14px 0;margin-top:4px;border-top:2px solid #09090b">
        <span style="color:#09090b;font-size:16px;font-weight:800">Total</span>
        <span style="color:#09090b;font-size:20px;font-weight:800">${formatCurrency(invoice.total)}</span>
      </div>
    </div>
  </div>

  <div style="margin-top:52px;padding-top:20px;border-top:1px solid #e4e4e7;display:flex;justify-content:space-between;align-items:center">
    <p style="color:#a1a1aa;font-size:11px;margin:0">Generated by <strong style="color:#09090b">InvoiceFlow</strong> &middot; ${generatedDate}</p>
    <p style="color:#a1a1aa;font-size:11px;margin:0">Thank you for choosing us!</p>
  </div>
</div>`;

  await html2pdf()
    .set({
      margin: 0,
      filename: `Invoice_${invNum}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: "pt", format: "a4", orientation: "portrait" },
    })
    .from(htmlContent)
    .save();
}
