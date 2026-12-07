"use client";

import type { Invoice, Letterhead } from "@/types";
import { formatCurrency, formatDate, formatInvoiceNumber } from "@/lib/invoice";

/**
 * Clean, minimal client-facing invoice preview & print template (Image 1 design).
 */
export function InvoicePrintPreview({
  invoice,
  letterhead,
}: {
  invoice: Invoice;
  letterhead?: Letterhead | null;
}) {
  const co = invoice.Company || {};
  const cust = invoice.Customer || {};
  const items = invoice.InvoiceItems || [];
  const invNum = formatInvoiceNumber(invoice);

  const statusStyles: Record<string, string> = {
    paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    overdue: "bg-red-50 text-red-700 border-red-200",
    draft: "bg-zinc-100 text-zinc-700 border-zinc-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
  };
  const statusCls =
    statusStyles[(invoice.status || "draft").toLowerCase()] ||
    statusStyles.draft;

  const showTax = letterhead ? letterhead.showTaxNumber !== false : true;
  const hasBankInfo = Boolean(
    letterhead?.showBankDetails &&
      (letterhead.bankName ||
        letterhead.bankAccountName ||
        letterhead.bankAccountNumber ||
        letterhead.bankIBAN ||
        letterhead.bankSWIFT)
  );

  return (
    <div className="mx-auto max-w-[794px] rounded-md border border-zinc-200 bg-white p-8 text-zinc-900 shadow-sm sm:p-12 print:max-w-none print:rounded-none print:border-0 print:p-6 print:shadow-none">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-zinc-900 pb-6">
        <div>
          <p className="text-lg font-bold tracking-tight text-zinc-900">
            {co.name || "InvoiceFlow"}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">
            {invNum}
          </h1>
          <span
            className={`mt-2 inline-block rounded-full border px-3 py-0.5 text-xs font-semibold uppercase tracking-wider ${statusCls}`}
          >
            {invoice.status || "draft"}
          </span>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Total Due
          </p>
          <p className="mt-1 font-mono text-3xl font-bold text-zinc-900">
            {formatCurrency(invoice.total)}
          </p>
          <div className="mt-2 space-y-0.5 text-xs text-zinc-600">
            <p>
              Issued:{" "}
              <span className="font-semibold text-zinc-900">
                {formatDate(invoice.issueDate, "long")}
              </span>
            </p>
            <p>
              Due:{" "}
              <span className="font-semibold text-zinc-900">
                {formatDate(invoice.dueDate, "long")}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Parties */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded bg-zinc-50 p-4 border-l-2 border-zinc-900">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            From
          </p>
          <p className="mt-1.5 text-sm font-bold text-zinc-900">
            {co.name || "—"}
          </p>
          {co.address && (
            <p className="mt-0.5 text-xs text-zinc-600">{co.address}</p>
          )}
          {co.email && (
            <p className="mt-0.5 text-xs text-zinc-600">{co.email}</p>
          )}
          {co.phone && (
            <p className="mt-0.5 text-xs text-zinc-600">{co.phone}</p>
          )}
          {showTax && co.taxNumber && (
            <p className="mt-1 text-[11px] text-zinc-500">
              Tax No: {co.taxNumber}
            </p>
          )}
        </div>

        <div className="rounded bg-zinc-50 p-4 border-l-2 border-zinc-400">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Bill To
          </p>
          <p className="mt-1.5 text-sm font-bold text-zinc-900">
            {cust.name || "—"}
          </p>
          {cust.address && (
            <p className="mt-0.5 text-xs text-zinc-600">{cust.address}</p>
          )}
          {cust.email && (
            <p className="mt-0.5 text-xs text-zinc-600">{cust.email}</p>
          )}
          {cust.phone && (
            <p className="mt-0.5 text-xs text-zinc-600">{cust.phone}</p>
          )}
        </div>
      </div>

      {/* Line Items */}
      <div className="mt-8">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Line Items
        </p>
        <div className="overflow-x-auto rounded border border-zinc-200">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-zinc-900 text-white">
                <th className="px-3.5 py-2.5 text-left text-xs font-semibold uppercase tracking-wider">
                  Item
                </th>
                <th className="px-3.5 py-2.5 text-left text-xs font-semibold uppercase tracking-wider">
                  Description
                </th>
                <th className="px-3.5 py-2.5 text-center text-xs font-semibold uppercase tracking-wider">
                  Qty
                </th>
                <th className="px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wider">
                  Unit Price
                </th>
                <th className="px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wider">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-xs text-zinc-400"
                  >
                    No line items.
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr
                    key={item.id ?? idx}
                    className={idx % 2 === 0 ? "bg-zinc-50/60" : "bg-white"}
                  >
                    <td className="border-t border-zinc-200 px-3.5 py-2.5 font-semibold text-zinc-900">
                      {item.name || "—"}
                    </td>
                    <td className="border-t border-zinc-200 px-3.5 py-2.5 text-zinc-600">
                      {item.description || "—"}
                    </td>
                    <td className="border-t border-zinc-200 px-3.5 py-2.5 text-center text-zinc-900">
                      {item.quantity}
                    </td>
                    <td className="border-t border-zinc-200 px-3.5 py-2.5 text-right font-mono text-zinc-800">
                      {formatCurrency(item.unitPrice)}
                    </td>
                    <td className="border-t border-zinc-200 px-3.5 py-2.5 text-right font-mono font-semibold text-zinc-900">
                      {formatCurrency(item.total)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Totals */}
      <div className="mt-6 flex justify-end">
        <div className="w-full max-w-[260px] space-y-2 text-sm">
          <div className="flex justify-between border-b border-zinc-200 py-1.5">
            <span className="text-zinc-500">Subtotal</span>
            <span className="font-mono font-medium text-zinc-900">
              {formatCurrency(invoice.subtotal)}
            </span>
          </div>
          <div className="flex justify-between border-b border-zinc-200 py-1.5">
            <span className="text-zinc-500">Tax</span>
            <span className="font-mono font-medium text-zinc-900">
              {formatCurrency(invoice.tax)}
            </span>
          </div>
          <div className="flex justify-between border-t-2 border-zinc-900 pt-3">
            <span className="text-base font-bold text-zinc-900">Total</span>
            <span className="font-mono text-lg font-bold text-zinc-900">
              {formatCurrency(invoice.total)}
            </span>
          </div>
        </div>
      </div>

      {/* Optional Bank Details from Letterhead */}
      {hasBankInfo && letterhead && (
        <div className="mt-6 rounded bg-zinc-50 p-4 border-l-2 border-zinc-400">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Bank Details
          </p>
          <div className="mt-1.5 grid grid-cols-1 gap-1 text-xs text-zinc-700 sm:grid-cols-2">
            {letterhead.bankName && (
              <p>
                <span className="text-zinc-500">Bank:</span>{" "}
                <strong className="text-zinc-900">{letterhead.bankName}</strong>
              </p>
            )}
            {letterhead.bankAccountName && (
              <p>
                <span className="text-zinc-500">Account Name:</span>{" "}
                <strong className="text-zinc-900">
                  {letterhead.bankAccountName}
                </strong>
              </p>
            )}
            {letterhead.bankAccountNumber && (
              <p>
                <span className="text-zinc-500">Account No:</span>{" "}
                <span className="font-mono font-medium text-zinc-900">
                  {letterhead.bankAccountNumber}
                </span>
              </p>
            )}
            {letterhead.bankIBAN && (
              <p>
                <span className="text-zinc-500">IBAN:</span>{" "}
                <span className="font-mono font-medium text-zinc-900">
                  {letterhead.bankIBAN}
                </span>
              </p>
            )}
            {letterhead.bankSWIFT && (
              <p>
                <span className="text-zinc-500">SWIFT / BIC:</span>{" "}
                <span className="font-mono font-medium text-zinc-900">
                  {letterhead.bankSWIFT}
                </span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Optional Terms from Letterhead */}
      {letterhead?.termsText && (
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Terms &amp; Conditions
          </p>
          <p className="mt-1 whitespace-pre-line text-xs text-zinc-600">
            {letterhead.termsText}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-4 text-xs text-zinc-500">
        <span>
          Generated by <strong className="text-zinc-900">InvoiceFlow</strong>
        </span>
        <span>
          {letterhead?.footerText || "Thank you for your business!"}
        </span>
      </div>
    </div>
  );
}
