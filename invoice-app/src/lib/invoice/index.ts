import type { Invoice, InvoiceStatus, PaymentMethod } from "@/types";

export interface LineItemInput {
  quantity: number;
  unitPrice: number;
}

export interface CalculatedTotals {
  subtotal: number;
  tax: number;
  total: number;
}

/**
 * Calculate line total identically to the legacy app: quantity * unitPrice
 */
export function calculateLineTotal(quantity: number, unitPrice: number): number {
  const qty = Number(quantity) || 0;
  const price = Number(unitPrice) || 0;
  return qty * price;
}

/**
 * Calculate invoice totals identically to public/invoice-new.html:
 * subtotal = Σ(quantity * unitPrice)
 * tax = subtotal * (taxPercent / 100)
 * total = subtotal + tax
 */
export function calculateTotals(
  items: LineItemInput[],
  taxPercent: number = 0
): CalculatedTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + calculateLineTotal(item.quantity, item.unitPrice),
    0
  );
  const taxPct = Number(taxPercent) || 0;
  const tax = subtotal * (taxPct / 100);
  const total = subtotal + tax;
  return { subtotal, tax, total };
}

/**
 * Format numeric/string amount as USD currency (matches legacy fmtCurrency)
 */
export function formatCurrency(val: number | string | null | undefined): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(val) || 0);
}

/**
 * Format date string identically to legacy fmtDate
 */
export function formatDate(
  d: string | Date | null | undefined,
  monthStyle: "short" | "long" = "short"
): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: monthStyle,
    day: "numeric",
  });
}

/**
 * Format YYYY-MM-DD local date for API payloads (matches legacy toISOString().split("T")[0])
 */
export function toISODateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseISODateString(value: string | null | undefined): Date | undefined {
  if (!value) return undefined;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

/**
 * Invoice number display fallback (matches legacy `inv.invoiceNumber || "INV-" + inv.id`)
 */
export function formatInvoiceNumber(
  invoice: Pick<Invoice, "id" | "invoiceNumber">
): string {
  return invoice.invoiceNumber || `INV-${invoice.id}`;
}

export const INVOICE_STATUSES: InvoiceStatus[] = [
  "draft",
  "pending",
  "paid",
  "overdue",
  "cancelled",
];

/**
 * Neobrutalism badge colors (Paid = green, Pending = yellow, Overdue = red)
 */
export const STATUS_BADGE_STYLES: Record<string, { label: string; className: string }> = {
  paid: {
    label: "Paid",
    className: "bg-[#4ADE80] text-black border-border",
  },
  pending: {
    label: "Pending",
    className: "bg-[#FFDC58] text-black border-border",
  },
  overdue: {
    label: "Overdue",
    className: "bg-[#FF6B6B] text-black border-border",
  },
  draft: {
    label: "Draft",
    className: "bg-[#E4E4E7] text-black border-border",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-[#FCA5A5] text-black border-border",
  },
};

export function getStatusMeta(status?: string | null) {
  const key = (status || "draft").toLowerCase();
  return STATUS_BADGE_STYLES[key] || STATUS_BADGE_STYLES.draft;
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  bank_transfer: "Bank Transfer",
  credit_card: "Credit Card",
  cheque: "Cheque",
  other: "Other",
};

export function formatPaymentMethod(method?: string | null): string {
  if (!method) return "—";
  return PAYMENT_METHOD_LABELS[method as PaymentMethod] || method;
}
