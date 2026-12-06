"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  Download,
  Pencil,
  Printer,
  Trash2,
  Loader2,
  AlertCircle,
  CreditCard,
  Eye,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { API } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatInvoiceNumber,
  formatPaymentMethod,
  toISODateString,
} from "@/lib/invoice";
import { downloadInvoicePdf } from "@/lib/invoice/pdf";
import type { Invoice, Letterhead, Payment } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog";
import { DatePickerField } from "@/components/shared/DatePickerField";
import { InvoicePrintPreview } from "@/components/invoice/InvoicePrintPreview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const paymentSchema = z.object({
  amount: z.coerce.number().positive("Enter a valid positive amount."),
  method: z.enum(["cash", "bank_transfer", "credit_card", "cheque", "other"]),
  reference: z.string().optional(),
  paymentDate: z.string().min(1, "Select a payment date."),
});

type PaymentFormInput = z.input<typeof paymentSchema>;
type PaymentFormValues = z.output<typeof paymentSchema>;

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const invoiceId = params?.id;

  const [invoice, setInvoice] = React.useState<Invoice | null>(null);
  const [letterhead, setLetterhead] = React.useState<Letterhead | null>(null);
  const [payments, setPayments] = React.useState<Payment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const [statusValue, setStatusValue] = React.useState("draft");
  const [updatingStatus, setUpdatingStatus] = React.useState(false);
  const [downloadingPdf, setDownloadingPdf] = React.useState(false);

  const [deletePaymentTarget, setDeletePaymentTarget] =
    React.useState<Payment | null>(null);
  const [deletingPayment, setDeletingPayment] = React.useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormInput, unknown, PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: "",
      method: "cash",
      reference: "",
      paymentDate: toISODateString(new Date()),
    },
  });

  const loadPayments = React.useCallback(async () => {
    if (!invoiceId) return;
    try {
      const all = await API.getPayments();
      const filtered = (Array.isArray(all) ? all : []).filter(
        (p) => String(p.invoiceId) === String(invoiceId)
      );
      setPayments(filtered);
    } catch {
      // non-fatal
    }
  }, [invoiceId]);

  React.useEffect(() => {
    if (!invoiceId) return;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const inv = await API.getInvoice(invoiceId);
        setInvoice(inv);
        setStatusValue((inv.status || "draft").toLowerCase());
        const [lh] = await Promise.all([
          inv.companyId
            ? API.getLetterheadByCompany(inv.companyId).catch(() => null)
            : Promise.resolve(null),
          loadPayments(),
        ]);
        setLetterhead(lh);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to load invoice.";
        setLoadError(msg);
        toast.error("Failed to load invoice: " + msg);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [invoiceId, loadPayments]);

  const handleUpdateStatus = async () => {
    if (!invoice) return;
    setUpdatingStatus(true);
    try {
      await API.updateInvoice(invoice.id, {
        customerId: invoice.customerId,
        companyId: invoice.companyId,
        invoiceNumber: invoice.invoiceNumber,
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
        status: statusValue,
        subtotal: invoice.subtotal,
        tax: invoice.tax,
        total: invoice.total,
      });
      setInvoice((prev) => (prev ? { ...prev, status: statusValue } : prev));
      toast.success(`Status updated to ${statusValue}`);
    } catch (err) {
      toast.error(
        "Failed: " + (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleRecordPayment = async (values: PaymentFormValues) => {
    if (!invoice) return;
    try {
      await API.createPayment({
        invoiceId: invoice.id,
        userId: parseInt(API.getUserId() || "1", 10),
        amount: values.amount.toFixed(2),
        method: values.method,
        reference: values.reference?.trim() || "",
        paymentDate: values.paymentDate,
      });
      toast.success("Payment recorded!");
      reset({
        amount: "",
        method: values.method,
        reference: "",
        paymentDate: toISODateString(new Date()),
      });
      await loadPayments();
    } catch (err) {
      toast.error(
        "Failed: " + (err instanceof Error ? err.message : "Unknown error")
      );
    }
  };

  const handleDeletePayment = async () => {
    if (!deletePaymentTarget) return;
    setDeletingPayment(true);
    try {
      await API.deletePayment(deletePaymentTarget.id);
      toast.success("Payment deleted.");
      setDeletePaymentTarget(null);
      await loadPayments();
    } catch (err) {
      toast.error(
        "Delete failed: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setDeletingPayment(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!invoice) return;
    setDownloadingPdf(true);
    try {
      await downloadInvoicePdf(invoice, letterhead);
      toast.success("PDF downloaded successfully!");
    } catch (err) {
      toast.error(
        "Failed to generate PDF: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  const title = invoice ? formatInvoiceNumber(invoice) : "Invoice";
  const subtitle = invoice
    ? `Customer: ${invoice.Customer?.name || "—"}`
    : loading
      ? "Loading…"
      : "Not found";

  return (
    <AppShell
      title={title}
      subtitle={subtitle}
      actions={
        <div className="flex items-center gap-2">
          {invoice && (
            <>
              <Button
                variant="neutral"
                size="sm"
                render={<Link href={`/invoices/${invoice.id}/edit`} />}
                nativeButton={false}
              >
                <Pencil className="size-4" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
              <Button
                type="button"
                variant="neutral"
                size="sm"
                className="hidden sm:inline-flex"
                onClick={() => window.print()}
              >
                <Printer className="size-4" />
                Print
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
              >
                {downloadingPdf ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Download className="size-4" />
                )}
                <span className="hidden sm:inline">
                  {downloadingPdf ? "Generating…" : "Download PDF"}
                </span>
              </Button>
            </>
          )}
          <Button
            variant="neutral"
            size="sm"
            render={<Link href="/invoices" />}
            nativeButton={false}
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Back</span>
          </Button>
        </div>
      }
    >
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      ) : loadError || !invoice ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Unable to load invoice</AlertTitle>
          <AlertDescription>{loadError || "Invoice not found."}</AlertDescription>
        </Alert>
      ) : (
        <>
          {/* Print-only clean client-facing invoice */}
          <div className="hidden print:block">
            <InvoicePrintPreview invoice={invoice} letterhead={letterhead} />
          </div>

          {/* Interactive Screen UI */}
          <div className="no-print">
            <Tabs defaultValue="manage">
              <TabsList className="mb-5">
                <TabsTrigger value="manage">
                  <FileText className="size-4" />
                  Manage Invoice
                </TabsTrigger>
                <TabsTrigger value="preview">
                  <Eye className="size-4" />
                  Client Print Preview
                </TabsTrigger>
              </TabsList>

              <TabsContent value="preview" className="mt-0">
                <InvoicePrintPreview invoice={invoice} letterhead={letterhead} />
              </TabsContent>

              <TabsContent value="manage" className="mt-0 space-y-6">
                {/* Summary Header Card */}
                <Card>
                  <CardContent className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-2xl font-heading">
                          {formatInvoiceNumber(invoice)}
                        </h2>
                        <StatusBadge status={invoice.status} />
                      </div>
                      <div className="space-y-1 text-sm text-foreground/75">
                        <p>
                          Issue Date:{" "}
                          <span className="font-heading text-foreground">
                            {formatDate(invoice.issueDate)}
                          </span>
                        </p>
                        <p>
                          Due Date:{" "}
                          <span className="font-heading text-foreground">
                            {formatDate(invoice.dueDate)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="rounded-base border-2 border-border bg-main px-5 py-3 text-left sm:text-right">
                      <p className="text-xs font-heading uppercase tracking-wider text-main-foreground/80">
                        Total Amount
                      </p>
                      <p className="mt-0.5 font-mono text-3xl font-bold text-main-foreground">
                        {formatCurrency(invoice.total)}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Parties */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Card>
                    <CardHeader className="border-b-2 border-border pb-3">
                      <CardTitle className="text-xs uppercase tracking-wider text-foreground/70">
                        From (Company)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1 text-sm">
                      <p className="text-base font-heading">
                        {invoice.Company?.name || "—"}
                      </p>
                      {invoice.Company?.address && (
                        <p>{invoice.Company.address}</p>
                      )}
                      {invoice.Company?.email && <p>{invoice.Company.email}</p>}
                      {invoice.Company?.phone && <p>{invoice.Company.phone}</p>}
                      {invoice.Company?.taxNumber && (
                        <p className="text-xs text-foreground/70">
                          Tax: {invoice.Company.taxNumber}
                        </p>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="border-b-2 border-border pb-3">
                      <CardTitle className="text-xs uppercase tracking-wider text-foreground/70">
                        Bill To (Customer)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1 text-sm">
                      <p className="text-base font-heading">
                        {invoice.Customer?.name || "—"}
                      </p>
                      {invoice.Customer?.address && (
                        <p>{invoice.Customer.address}</p>
                      )}
                      {invoice.Customer?.email && (
                        <p>{invoice.Customer.email}</p>
                      )}
                      {invoice.Customer?.phone && (
                        <p>{invoice.Customer.phone}</p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Line Items + Totals */}
                <Card>
                  <CardHeader className="border-b-2 border-border pb-4">
                    <CardTitle className="text-lg">Line Items</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Table>
                      <TableHeader className="bg-main/30">
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead className="text-center">Qty</TableHead>
                          <TableHead className="text-right">
                            Unit Price
                          </TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {!invoice.InvoiceItems?.length ? (
                          <TableRow>
                            <TableCell
                              colSpan={5}
                              className="py-8 text-center text-foreground/70"
                            >
                              No line items.
                            </TableCell>
                          </TableRow>
                        ) : (
                          invoice.InvoiceItems.map((item, idx) => (
                            <TableRow key={item.id ?? idx}>
                              <TableCell className="font-heading">
                                {item.name || "—"}
                              </TableCell>
                              <TableCell className="text-foreground/75">
                                {item.description || "—"}
                              </TableCell>
                              <TableCell className="text-center font-mono">
                                {item.quantity}
                              </TableCell>
                              <TableCell className="text-right font-mono">
                                {formatCurrency(item.unitPrice)}
                              </TableCell>
                              <TableCell className="text-right font-mono font-bold">
                                {formatCurrency(item.total)}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>

                    <div className="flex justify-end pt-2">
                      <div className="w-full max-w-xs space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-foreground/75">Subtotal</span>
                          <span className="font-mono font-bold">
                            {formatCurrency(invoice.subtotal)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-foreground/75">Tax</span>
                          <span className="font-mono font-bold">
                            {formatCurrency(invoice.tax)}
                          </span>
                        </div>
                        <Separator />
                        <div className="flex justify-between pt-1 text-base">
                          <span className="font-heading">Total</span>
                          <span className="font-mono text-xl font-bold">
                            {formatCurrency(invoice.total)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Status Update & Record Payment */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <Card>
                    <CardHeader className="border-b-2 border-border pb-4">
                      <CardTitle className="text-lg">Update Status</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="status-select">Invoice Status</Label>
                        <div className="flex gap-3">
                          <Select
                            value={statusValue}
                            onValueChange={(val) =>
                              setStatusValue(String(val ?? "draft"))
                            }
                          >
                            <SelectTrigger
                              id="status-select"
                              className="bg-secondary-background"
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="draft">Draft</SelectItem>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="paid">Paid</SelectItem>
                              <SelectItem value="overdue">Overdue</SelectItem>
                              <SelectItem value="cancelled">
                                Cancelled
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            type="button"
                            onClick={handleUpdateStatus}
                            disabled={updatingStatus}
                          >
                            {updatingStatus && (
                              <Loader2 className="size-4 animate-spin" />
                            )}
                            Update
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="border-b-2 border-border pb-4">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <CreditCard className="size-4" />
                        Record Payment
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form
                        onSubmit={handleSubmit(handleRecordPayment)}
                        noValidate
                        className="space-y-3"
                      >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="space-y-1">
                            <Label htmlFor="pay-amount">Amount ($) *</Label>
                            <Input
                              id="pay-amount"
                              type="number"
                              min={0}
                              step="0.01"
                              placeholder="0.00"
                              className={cn(errors.amount && "field-error")}
                              {...register("amount")}
                            />
                            {errors.amount && (
                              <p className="text-xs font-heading text-red-600">
                                {errors.amount.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1">
                            <Label htmlFor="pay-method">Method</Label>
                            <Controller
                              control={control}
                              name="method"
                              render={({ field }) => (
                                <Select
                                  value={field.value}
                                  onValueChange={(val) =>
                                    field.onChange(val ?? "cash")
                                  }
                                >
                                  <SelectTrigger
                                    id="pay-method"
                                    className="bg-secondary-background"
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="cash">Cash</SelectItem>
                                    <SelectItem value="bank_transfer">
                                      Bank Transfer
                                    </SelectItem>
                                    <SelectItem value="credit_card">
                                      Credit Card
                                    </SelectItem>
                                    <SelectItem value="cheque">
                                      Cheque
                                    </SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <Label htmlFor="pay-ref">Reference (optional)</Label>
                          <Input
                            id="pay-ref"
                            type="text"
                            placeholder="Transaction ID / cheque no."
                            {...register("reference")}
                          />
                        </div>

                        <div className="space-y-1">
                          <Label htmlFor="pay-date">Payment Date *</Label>
                          <Controller
                            control={control}
                            name="paymentDate"
                            render={({ field }) => (
                              <DatePickerField
                                id="pay-date"
                                value={field.value}
                                onChange={field.onChange}
                                error={!!errors.paymentDate}
                              />
                            )}
                          />
                          {errors.paymentDate && (
                            <p className="text-xs font-heading text-red-600">
                              {errors.paymentDate.message}
                            </p>
                          )}
                        </div>

                        <Button
                          type="submit"
                          className="w-full bg-[#4ADE80] text-black hover:bg-[#3ad070]"
                          disabled={isSubmitting}
                        >
                          {isSubmitting && (
                            <Loader2 className="size-4 animate-spin" />
                          )}
                          Record Payment
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </div>

                {/* Payment History */}
                <Card>
                  <CardHeader className="border-b-2 border-border pb-4">
                    <CardTitle className="text-lg">Payment History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {payments.length === 0 ? (
                      <div className="rounded-base border-2 border-dashed border-border bg-secondary-background py-8 text-center text-sm text-foreground/75">
                        No payments recorded yet.
                      </div>
                    ) : (
                      <Table>
                        <TableHeader className="bg-main/30">
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead>Reference</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {payments.map((p) => (
                            <TableRow key={p.id}>
                              <TableCell>{formatDate(p.paymentDate)}</TableCell>
                              <TableCell className="font-mono font-bold text-emerald-700">
                                {formatCurrency(p.amount)}
                              </TableCell>
                              <TableCell>
                                {formatPaymentMethod(p.method)}
                              </TableCell>
                              <TableCell className="text-foreground/75">
                                {p.reference || "—"}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  type="button"
                                  variant="neutral"
                                  size="icon-xs"
                                  className="bg-[#FCA5A5]"
                                  onClick={() => setDeletePaymentTarget(p)}
                                  aria-label="Delete payment"
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </>
      )}

      <ConfirmDeleteDialog
        open={!!deletePaymentTarget}
        onOpenChange={(open) => !open && setDeletePaymentTarget(null)}
        description="Delete this payment record? This action cannot be undone."
        onConfirm={handleDeletePayment}
        loading={deletingPayment}
      />
    </AppShell>
  );
}
