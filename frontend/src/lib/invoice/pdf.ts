import type { Invoice, Letterhead } from "@/types";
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
 * Resolve the exact loaded Space Grotesk & JetBrains Mono font-family stacks
 * from the live DOM, converting double quotes to single quotes so they are safe
 * inside HTML style="..." attributes.
 */
function resolveLoadedFonts(): { sansFont: string; monoFont: string } {
  const fallbackSans = "'Space Grotesk', system-ui, -apple-system, sans-serif";
  const fallbackMono = "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace";

  if (typeof window === "undefined" || typeof document === "undefined") {
    return { sansFont: fallbackSans, monoFont: fallbackMono };
  }

  const probeSans = document.createElement("span");
  probeSans.className = "font-sans";
  probeSans.style.position = "fixed";
  probeSans.style.visibility = "hidden";

  const probeMono = document.createElement("span");
  probeMono.className = "font-mono";
  probeMono.style.position = "fixed";
  probeMono.style.visibility = "hidden";

  document.body.appendChild(probeSans);
  document.body.appendChild(probeMono);

  const rawSans = getComputedStyle(probeSans).fontFamily || fallbackSans;
  const rawMono = getComputedStyle(probeMono).fontFamily || fallbackMono;

  probeSans.remove();
  probeMono.remove();

  return {
    sansFont: rawSans.replace(/"/g, "'"),
    monoFont: rawMono.replace(/"/g, "'"),
  };
}

/**
 * Clean, minimal A4 PDF export matching InvoicePrintPreview (Image 2) identically:
 * same Space Grotesk + JetBrains Mono typography, crisp borders, and centered badges/cells.
 */
export async function downloadInvoicePdf(
  invoice: Invoice,
  letterhead?: Letterhead | null
): Promise<void> {
  const html2pdfModule = await import("html2pdf.js");
  const html2pdf = html2pdfModule.default;

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const { sansFont, monoFont } = resolveLoadedFonts();

  const co = invoice.Company || {};
  const cust = invoice.Customer || {};
  const items = invoice.InvoiceItems || [];

  const statusMeta: Record<
    string,
    { bg: string; text: string; border: string }
  > = {
    paid: { bg: "#ECFDF5", text: "#047857", border: "#A7F3D0" },
    pending: { bg: "#FFFBEB", text: "#B45309", border: "#FDE68A" },
    overdue: { bg: "#FEF2F2", text: "#B91C1C", border: "#FECACA" },
    draft: { bg: "#F4F4F5", text: "#3F3F46", border: "#E4E4E7" },
    cancelled: { bg: "#FEF2F2", text: "#B91C1C", border: "#FECACA" },
  };

  const stKey = (invoice.status || "draft").toLowerCase();
  const st = statusMeta[stKey] || statusMeta.draft;
  const invNum = formatInvoiceNumber(invoice);

  const showTax = letterhead ? letterhead.showTaxNumber !== false : true;
  const hasBankInfo = Boolean(
    letterhead?.showBankDetails &&
      (letterhead.bankName ||
        letterhead.bankAccountName ||
        letterhead.bankAccountNumber ||
        letterhead.bankIBAN ||
        letterhead.bankSWIFT)
  );

  const itemRows = items.length
    ? items
        .map(
          (item, i) => `
          <tr style="background:${i % 2 === 0 ? "#FAFAFA" : "#FFFFFF"};">
            <td style="padding:12px 14px;border-top:1px solid #E4E4E7;color:#18181B;font-family:${sansFont};font-size:13px;font-weight:600;vertical-align:middle;line-height:1.4;">${escapeHtml(item.name || "—")}</td>
            <td style="padding:12px 14px;border-top:1px solid #E4E4E7;color:#52525B;font-family:${sansFont};font-size:13px;vertical-align:middle;line-height:1.4;">${escapeHtml(item.description || "—")}</td>
            <td style="padding:12px 14px;border-top:1px solid #E4E4E7;color:#18181B;font-family:${sansFont};font-size:13px;text-align:center;font-weight:600;vertical-align:middle;line-height:1.4;">${escapeHtml(item.quantity)}</td>
            <td style="padding:12px 14px;border-top:1px solid #E4E4E7;color:#27272A;font-family:${monoFont};font-size:13px;text-align:right;vertical-align:middle;line-height:1.4;">${formatCurrency(item.unitPrice)}</td>
            <td style="padding:12px 14px;border-top:1px solid #E4E4E7;color:#18181B;font-family:${monoFont};font-size:13px;text-align:right;font-weight:600;vertical-align:middle;line-height:1.4;">${formatCurrency(item.total)}</td>
          </tr>`
        )
        .join("")
    : `<tr><td colspan="5" style="padding:20px;text-align:center;color:#A1A1AA;font-family:${sansFont};font-size:12px;border-top:1px solid #E4E4E7;">No line items.</td></tr>`;

  const bankSectionHtml = hasBankInfo
    ? `
    <div style="margin-top:24px;background:#FAFAFA;border-left:2px solid #A1A1AA;padding:16px 18px;">
      <div style="font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:#71717A;margin-bottom:6px;line-height:1.3;">Bank Details</div>
      <table style="width:100%;border-collapse:collapse;font-family:${sansFont};font-size:12px;color:#3F3F46;line-height:1.5;">
        <tr>
          ${letterhead?.bankName ? `<td style="padding:2px 12px 2px 0;width:50%;"><span style="color:#71717A;">Bank:</span> <strong style="color:#18181B;">${escapeHtml(letterhead.bankName)}</strong></td>` : ""}
          ${letterhead?.bankAccountName ? `<td style="padding:2px 0;width:50%;"><span style="color:#71717A;">Account Name:</span> <strong style="color:#18181B;">${escapeHtml(letterhead.bankAccountName)}</strong></td>` : ""}
        </tr>
        <tr>
          ${letterhead?.bankAccountNumber ? `<td style="padding:2px 12px 2px 0;"><span style="color:#71717A;">Account No:</span> <span style="font-family:${monoFont};font-weight:500;color:#18181B;">${escapeHtml(letterhead.bankAccountNumber)}</span></td>` : ""}
          ${letterhead?.bankIBAN ? `<td style="padding:2px 0;"><span style="color:#71717A;">IBAN:</span> <span style="font-family:${monoFont};font-weight:500;color:#18181B;">${escapeHtml(letterhead.bankIBAN)}</span></td>` : ""}
        </tr>
        ${letterhead?.bankSWIFT ? `<tr><td colspan="2" style="padding:2px 0;"><span style="color:#71717A;">SWIFT / BIC:</span> <span style="font-family:${monoFont};font-weight:500;color:#18181B;">${escapeHtml(letterhead.bankSWIFT)}</span></td></tr>` : ""}
      </table>
    </div>`
    : "";

  const termsSectionHtml = letterhead?.termsText
    ? `
    <div style="margin-top:16px;">
      <div style="font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:#71717A;margin-bottom:4px;line-height:1.3;">Terms &amp; Conditions</div>
      <div style="font-family:${sansFont};font-size:12px;color:#52525B;line-height:1.5;white-space:pre-line;">${escapeHtml(letterhead.termsText)}</div>
    </div>`
    : "";

  const htmlContent = `
<div style="width:794px;padding:48px 52px;background:#FFFFFF;color:#18181B;font-family:${sansFont};font-size:13px;line-height:1.5;box-sizing:border-box;">
  <!-- Header -->
  <table style="width:100%;border-collapse:collapse;">
    <tr>
      <td style="vertical-align:top;width:55%;">
        <div style="font-family:${sansFont};font-size:18px;font-weight:700;color:#18181B;letter-spacing:-0.02em;line-height:1.3;">${escapeHtml(co.name || "InvoiceFlow")}</div>
        <div style="margin-top:8px;font-family:${sansFont};font-size:30px;font-weight:700;color:#18181B;letter-spacing:-0.03em;line-height:1.15;">${escapeHtml(invNum)}</div>
        <div style="margin-top:12px;">
          <div style="display:inline-block;background:${st.bg};color:${st.text};border:1px solid ${st.border};border-radius:9999px;padding:0px 12px 9px 12px;font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;line-height:13px;">${escapeHtml(invoice.status || "draft")}</div>
        </div>
      </td>
      <td style="vertical-align:top;text-align:right;width:45%;">
        <div style="font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:#71717A;line-height:1.3;">Total Due</div>
        <div style="margin-top:4px;font-family:${monoFont};font-size:30px;font-weight:700;color:#18181B;letter-spacing:-0.02em;line-height:1.15;">${formatCurrency(invoice.total)}</div>
        <div style="margin-top:10px;font-family:${sansFont};font-size:12px;color:#52525B;line-height:1.6;">
          <div>Issued: <strong style="color:#18181B;font-weight:600;">${formatDate(invoice.issueDate, "long")}</strong></div>
          <div>Due: <strong style="color:#18181B;font-weight:600;">${formatDate(invoice.dueDate, "long")}</strong></div>
        </div>
      </td>
    </tr>
  </table>

  <!-- Header Divider -->
  <div style="margin:26px 0 28px 0;border-top:2px solid #18181B;"></div>

  <!-- From / Bill To -->
  <table style="width:100%;border-collapse:separate;border-spacing:0;margin-bottom:30px;">
    <tr>
      <td style="width:48%;vertical-align:top;background:#FAFAFA;border-left:2px solid #18181B;border-radius:0 4px 4px 0;padding:16px 18px;box-sizing:border-box;">
        <div style="font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:#71717A;margin-bottom:6px;line-height:1.3;">From</div>
        <div style="font-family:${sansFont};font-size:14px;font-weight:700;color:#18181B;margin-bottom:3px;line-height:1.35;">${escapeHtml(co.name || "—")}</div>
        ${co.address ? `<div style="font-family:${sansFont};font-size:12px;color:#52525B;line-height:1.55;">${escapeHtml(co.address)}</div>` : ""}
        ${co.email ? `<div style="font-family:${sansFont};font-size:12px;color:#52525B;line-height:1.55;">${escapeHtml(co.email)}</div>` : ""}
        ${co.phone ? `<div style="font-family:${sansFont};font-size:12px;color:#52525B;line-height:1.55;">${escapeHtml(co.phone)}</div>` : ""}
        ${showTax && co.taxNumber ? `<div style="font-family:${sansFont};font-size:11px;color:#71717A;margin-top:5px;line-height:1.4;">Tax No: ${escapeHtml(co.taxNumber)}</div>` : ""}
      </td>
      <td style="width:4%;"></td>
      <td style="width:48%;vertical-align:top;background:#FAFAFA;border-left:2px solid #A1A1AA;border-radius:0 4px 4px 0;padding:16px 18px;box-sizing:border-box;">
        <div style="font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:#71717A;margin-bottom:6px;line-height:1.3;">Bill To</div>
        <div style="font-family:${sansFont};font-size:14px;font-weight:700;color:#18181B;margin-bottom:3px;line-height:1.35;">${escapeHtml(cust.name || "—")}</div>
        ${cust.address ? `<div style="font-family:${sansFont};font-size:12px;color:#52525B;line-height:1.55;">${escapeHtml(cust.address)}</div>` : ""}
        ${cust.email ? `<div style="font-family:${sansFont};font-size:12px;color:#52525B;line-height:1.55;">${escapeHtml(cust.email)}</div>` : ""}
        ${cust.phone ? `<div style="font-family:${sansFont};font-size:12px;color:#52525B;line-height:1.55;">${escapeHtml(cust.phone)}</div>` : ""}
      </td>
    </tr>
  </table>

  <!-- Line Items -->
  <div style="font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:#71717A;margin-bottom:8px;line-height:1.3;">Line Items</div>
  <div style="border:1px solid #E4E4E7;border-radius:4px;overflow:hidden;">
    <table style="width:100%;border-collapse:collapse;">
      <thead>
        <tr style="background:#18181B;">
          <th style="padding:11px 14px;text-align:left;color:#FFFFFF;font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.7px;vertical-align:middle;line-height:1.3;">Item</th>
          <th style="padding:11px 14px;text-align:left;color:#FFFFFF;font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.7px;vertical-align:middle;line-height:1.3;">Description</th>
          <th style="padding:11px 14px;text-align:center;color:#FFFFFF;font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.7px;vertical-align:middle;line-height:1.3;">Qty</th>
          <th style="padding:11px 14px;text-align:right;color:#FFFFFF;font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.7px;vertical-align:middle;line-height:1.3;">Unit Price</th>
          <th style="padding:11px 14px;text-align:right;color:#FFFFFF;font-family:${sansFont};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.7px;vertical-align:middle;line-height:1.3;">Total</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>
  </div>

  <!-- Totals -->
  <table style="width:100%;border-collapse:collapse;margin-top:22px;">
    <tr>
      <td style="width:58%;"></td>
      <td style="width:42%;">
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <tr>
            <td style="padding:8px 0;color:#71717A;font-family:${sansFont};border-bottom:1px solid #E4E4E7;vertical-align:middle;line-height:1.4;">Subtotal</td>
            <td style="padding:8px 0;text-align:right;color:#18181B;font-family:${monoFont};font-weight:500;border-bottom:1px solid #E4E4E7;vertical-align:middle;line-height:1.4;">${formatCurrency(invoice.subtotal)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#71717A;font-family:${sansFont};border-bottom:1px solid #E4E4E7;vertical-align:middle;line-height:1.4;">Tax</td>
            <td style="padding:8px 0;text-align:right;color:#18181B;font-family:${monoFont};font-weight:500;border-bottom:1px solid #E4E4E7;vertical-align:middle;line-height:1.4;">${formatCurrency(invoice.tax)}</td>
          </tr>
          <tr>
            <td style="padding:13px 0 4px 0;color:#18181B;font-family:${sansFont};font-size:15px;font-weight:700;border-top:2px solid #18181B;vertical-align:middle;line-height:1.3;">Total</td>
            <td style="padding:13px 0 4px 0;text-align:right;color:#18181B;font-family:${monoFont};font-size:18px;font-weight:700;border-top:2px solid #18181B;vertical-align:middle;line-height:1.3;">${formatCurrency(invoice.total)}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

  ${bankSectionHtml}
  ${termsSectionHtml}

  <!-- Footer -->
  <table style="width:100%;border-collapse:collapse;margin-top:42px;border-top:1px solid #E4E4E7;">
    <tr>
      <td style="padding-top:14px;font-family:${sansFont};font-size:11.5px;color:#71717A;vertical-align:middle;line-height:1.4;">
        Generated by <strong style="color:#18181B;">InvoiceFlow</strong>
      </td>
      <td style="padding-top:14px;font-family:${sansFont};font-size:11.5px;color:#71717A;text-align:right;vertical-align:middle;line-height:1.4;">
        ${escapeHtml(letterhead?.footerText || "Thank you for your business!")}
      </td>
    </tr>
  </table>
</div>`;

  await html2pdf()
    .set({
      margin: 0,
      filename: `Invoice_${invNum}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        scrollX: 0,
        scrollY: 0,
        windowWidth: 794,
      },
      jsPDF: { unit: "pt", format: "a4", orientation: "portrait" },
    })
    .from(htmlContent)
    .save();
}
