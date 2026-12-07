"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { API } from "@/lib/api";
import {
  calculateLineTotal,
  calculateTotals,
  formatCurrency,
  formatInvoiceNumber,
  toISODateString,
} from "@/lib/invoice";
import type { Company, Customer, Product } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { DatePickerField } from "@/components/shared/DatePickerField";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const lineItemSchema = z.object({
  productId: z.string().optional(),
  name: z.string().trim().min(1, "Item name is required."),
  description: z.string().optional(),
  quantity: z.coerce.number().int().min(1, "Min 1"),
  unitPrice: z.coerce.number().min(0, "Must be ≥ 0"),
});

const editInvoiceSchema = z.object({
  invoiceNumber: z.string().trim().min(1, "Invoice number is required."),
  status: z.enum(["draft", "pending", "paid", "overdue", "cancelled"]),
  issueDate: z.string().min(1, "Issue date is required."),
  dueDate: z.string().min(1, "Due date is required."),
  customerId: z.string().min(1, "Please select a customer."),
  companyId: z.string().min(1, "Please select a company."),
  taxPercent: z.coerce
    .number()
    .min(0, "Tax cannot be negative.")
    .max(100, "Tax cannot exceed 100%."),
  items: z.array(lineItemSchema).min(1, "Add at least one line item."),
});

type EditInvoiceFormInput = z.input<typeof editInvoiceSchema>;
type EditInvoiceFormValues = z.output<typeof editInvoiceSchema>;

export default function EditInvoicePage() {
  const params = useParams<{ id: string }>();
  const invoiceId = params?.id;
  const router = useRouter();

  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [companies, setCompanies] = React.useState<Company[]>([]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [displayNumber, setDisplayNumber] = React.useState<string>("");

  const today = React.useMemo(() => toISODateString(new Date()), []);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditInvoiceFormInput, unknown, EditInvoiceFormValues>({
    resolver: zodResolver(editInvoiceSchema),
    defaultValues: {
      invoiceNumber: "",
      status: "draft",
      issueDate: today,
      dueDate: today,
      customerId: "",
      companyId: "",
      taxPercent: 0,
      items: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  React.useEffect(() => {
    if (!invoiceId) return;
    let active = true;

    async function loadData() {
      try {
        const [inv, custData, compData, prodData] = await Promise.all([
          API.getInvoice(invoiceId),
          API.getCustomers(),
          API.getCompanies(),
          API.getProducts(),
        ]);
        if (!active) return;

        setCustomers(Array.isArray(custData) ? custData : []);
        setCompanies(Array.isArray(compData) ? compData : []);
        setProducts(Array.isArray(prodData) ? prodData : []);
        setDisplayNumber(formatInvoiceNumber(inv));

        const sub = parseFloat(String(inv.subtotal)) || 0;
        const taxAmt = parseFloat(String(inv.tax)) || 0;
        const derivedTaxPct =
          sub > 0 ? Number(((taxAmt / sub) * 100).toFixed(2)) : 0;

        const normalizedStatus = (inv.status || "draft").toLowerCase();
        const validStatus =
          normalizedStatus === "pending" ||
          normalizedStatus === "paid" ||
          normalizedStatus === "overdue" ||
          normalizedStatus === "cancelled"
            ? normalizedStatus
            : "draft";

        const mappedItems = (inv.InvoiceItems || []).map((it) => ({
          productId: it.productId ? String(it.productId) : "",
          name: it.name || "",
          description: it.description || "",
          quantity: Number(it.quantity) || 1,
          unitPrice: parseFloat(String(it.unitPrice)) || 0,
        }));

        reset({
          invoiceNumber: inv.invoiceNumber || `INV-${inv.id}`,
          status: validStatus,
          issueDate: inv.issueDate ? String(inv.issueDate).slice(0, 10) : today,
          dueDate: inv.dueDate ? String(inv.dueDate).slice(0, 10) : today,
          customerId: inv.customerId ? String(inv.customerId) : "",
          companyId: inv.companyId ? String(inv.companyId) : "",
          taxPercent: derivedTaxPct,
          items:
            mappedItems.length > 0
              ? mappedItems
              : [
                  {
                    productId: "",
                    name: "",
                    description: "",
                    quantity: 1,
                    unitPrice: 0,
                  },
                ],
        });
      } catch (err) {
        if (!active) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load invoice.";
        setLoadError(msg);
        toast.error("Error loading invoice: " + msg);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [invoiceId, reset, today]);

  const watchedItems = watch("items");
  const watchedTax = watch("taxPercent");

  const totals = React.useMemo(() => {
    const safeItems = (watchedItems || []).map((item) => ({
      quantity: Number(item?.quantity) || 0,
      unitPrice: Number(item?.unitPrice) || 0,
    }));
    return calculateTotals(safeItems, Number(watchedTax) || 0);
  }, [watchedItems, watchedTax]);

  const handleProductPick = (index: number, productId: string) => {
    setValue(`items.${index}.productId`, productId);
    const prod = products.find((p) => String(p.id) === productId);
    if (!prod) return;
    setValue(`items.${index}.name`, prod.name, { shouldValidate: true });
    setValue(`items.${index}.description`, prod.description || "");
    setValue(`items.${index}.unitPrice`, parseFloat(String(prod.price)) || 0, {
      shouldValidate: true,
    });
  };

  const onSubmit = async (values: EditInvoiceFormValues) => {
    if (!invoiceId) return;
    setServerError(null);

    const { subtotal, tax, total } = calculateTotals(
      values.items.map((it) => ({
        quantity: it.quantity,
        unitPrice: it.unitPrice,
      })),
      values.taxPercent
    );

    try {
      await API.updateInvoice(invoiceId, {
        companyId: parseInt(values.companyId, 10),
        customerId: parseInt(values.customerId, 10),
        invoiceNumber: values.invoiceNumber,
        issueDate: values.issueDate,
        dueDate: values.dueDate,
        status: values.status,
        subtotal: subtotal.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2),
        items: values.items.map((item) => ({
          productId: item.productId ? parseInt(item.productId, 10) : null,
          name: item.name,
          description: item.description || "",
          quantity: item.quantity,
          unitPrice: item.unitPrice.toFixed(2),
          total: calculateLineTotal(item.quantity, item.unitPrice).toFixed(2),
        })),
      });

      toast.success("Invoice updated successfully!");
      router.push(`/invoices/${invoiceId}`);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Failed to update invoice."
      );
    }
  };

  return (
    <AppShell
      title={displayNumber ? `Edit ${displayNumber}` : "Edit Invoice"}
      subtitle="Update invoice details and line items"
      actions={
        <Button
          variant="neutral"
          render={
            <Link href={invoiceId ? `/invoices/${invoiceId}` : "/invoices"} />
          }
          nativeButton={false}
        >
          <ArrowLeft className="size-4" />
          Cancel
        </Button>
      }
    >
      {loading ? (
        <div className="space-y-5">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : loadError ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Unable to load invoice</AlertTitle>
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-6"
        >
          {serverError && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertTitle>Could not update invoice</AlertTitle>
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          {/* Section 1: Invoice Details */}
          <Card>
            <CardHeader className="border-b-2 border-border pb-4">
              <CardTitle className="flex items-center gap-2.5 text-lg">
                <span className="flex size-7 items-center justify-center rounded-base border-2 border-border bg-main text-xs font-heading">
                  1
                </span>
                Invoice Details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Invoice Number */}
              <div className="space-y-1.5">
                <Label htmlFor="invoiceNumber">Invoice Number *</Label>
                <Input
                  id="invoiceNumber"
                  placeholder="INV-001"
                  aria-invalid={!!errors.invoiceNumber}
                  className={cn(errors.invoiceNumber && "field-error")}
                  {...register("invoiceNumber")}
                />
                {errors.invoiceNumber && (
                  <p className="text-xs font-heading text-red-600">
                    {errors.invoiceNumber.message}
                  </p>
                )}
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <Label htmlFor="status">Status</Label>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(val) => field.onChange(val ?? "draft")}
                    >
                      <SelectTrigger
                        id="status"
                        className="bg-secondary-background"
                      >
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="overdue">Overdue</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Issue Date */}
              <div className="space-y-1.5">
                <Label htmlFor="issueDate">Issue Date *</Label>
                <Controller
                  control={control}
                  name="issueDate"
                  render={({ field }) => (
                    <DatePickerField
                      id="issueDate"
                      value={field.value}
                      onChange={field.onChange}
                      error={!!errors.issueDate}
                    />
                  )}
                />
                {errors.issueDate && (
                  <p className="text-xs font-heading text-red-600">
                    {errors.issueDate.message}
                  </p>
                )}
              </div>

              {/* Due Date */}
              <div className="space-y-1.5">
                <Label htmlFor="dueDate">Due Date *</Label>
                <Controller
                  control={control}
                  name="dueDate"
                  render={({ field }) => (
                    <DatePickerField
                      id="dueDate"
                      value={field.value}
                      onChange={field.onChange}
                      error={!!errors.dueDate}
                    />
                  )}
                />
                {errors.dueDate && (
                  <p className="text-xs font-heading text-red-600">
                    {errors.dueDate.message}
                  </p>
                )}
              </div>

              {/* Customer */}
              <div className="space-y-1.5">
                <Label htmlFor="customerId">Customer *</Label>
                <Controller
                  control={control}
                  name="customerId"
                  render={({ field }) => {
                    const selectedCustomer = customers.find(
                      (c) => String(c.id) === field.value
                    );
                    return (
                      <Select
                        value={field.value}
                        onValueChange={(val) => field.onChange(val ?? "")}
                      >
                        <SelectTrigger
                          id="customerId"
                          className={cn(
                            "bg-secondary-background",
                            errors.customerId && "field-error"
                          )}
                        >
                          <SelectValue placeholder="— Select customer —">
                            {selectedCustomer
                              ? selectedCustomer.name
                              : "— Select customer —"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {customers.map((c) => (
                            <SelectItem key={c.id} value={String(c.id)}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    );
                  }}
                />
                {errors.customerId && (
                  <p className="text-xs font-heading text-red-600">
                    {errors.customerId.message}
                  </p>
                )}
              </div>

              {/* Company */}
              <div className="space-y-1.5">
                <Label htmlFor="companyId">Company *</Label>
                <Controller
                  control={control}
                  name="companyId"
                  render={({ field }) => {
                    const selectedCompany = companies.find(
                      (co) => String(co.id) === field.value
                    );
                    return (
                      <Select
                        value={field.value}
                        onValueChange={(val) => field.onChange(val ?? "")}
                      >
                        <SelectTrigger
                          id="companyId"
                          className={cn(
                            "bg-secondary-background",
                            errors.companyId && "field-error"
                          )}
                        >
                          <SelectValue placeholder="— Select company —">
                            {selectedCompany
                              ? selectedCompany.name
                              : "— Select company —"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {companies.map((co) => (
                            <SelectItem key={co.id} value={String(co.id)}>
                              {co.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    );
                  }}
                />
                {errors.companyId && (
                  <p className="text-xs font-heading text-red-600">
                    {errors.companyId.message}
                  </p>
                )}
              </div>

              {/* Tax (%) */}
              <div className="space-y-1.5">
                <Label htmlFor="taxPercent">Tax (%)</Label>
                <Input
                  id="taxPercent"
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  placeholder="0"
                  aria-invalid={!!errors.taxPercent}
                  className={cn(errors.taxPercent && "field-error")}
                  {...register("taxPercent")}
                />
                {errors.taxPercent && (
                  <p className="text-xs font-heading text-red-600">
                    {errors.taxPercent.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Line Items */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b-2 border-border pb-4">
              <CardTitle className="flex items-center gap-2.5 text-lg">
                <span className="flex size-7 items-center justify-center rounded-base border-2 border-border bg-main text-xs font-heading">
                  2
                </span>
                Line Items
              </CardTitle>
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  append({
                    productId: "",
                    name: "",
                    description: "",
                    quantity: 1,
                    unitPrice: 0,
                  })
                }
              >
                <Plus className="size-4" />
                Add Item
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {fields.length === 0 ? (
                <div className="rounded-base border-2 border-dashed border-border bg-secondary-background py-10 text-center text-sm text-foreground/75">
                  No items added yet. Click &ldquo;Add Item&rdquo; to add a line
                  item.
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader className="bg-main/30">
                        <TableRow>
                          <TableHead className="w-40">Product</TableHead>
                          <TableHead>Item Name</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead className="w-20">Qty</TableHead>
                          <TableHead className="w-28">Unit Price</TableHead>
                          <TableHead className="w-28 text-right">
                            Total
                          </TableHead>
                          <TableHead className="w-12" />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {fields.map((field, idx) => {
                          const rowItem = watchedItems?.[idx];
                          const lineTotal = calculateLineTotal(
                            Number(rowItem?.quantity) || 0,
                            Number(rowItem?.unitPrice) || 0
                          );
                          const itemErr = errors.items?.[idx];
                          const pickedProd = products.find(
                            (p) => String(p.id) === (rowItem?.productId || "")
                          );

                          return (
                            <TableRow key={field.id}>
                              <TableCell className="p-2.5">
                                <Select
                                  value={rowItem?.productId || ""}
                                  onValueChange={(val) =>
                                    handleProductPick(idx, String(val ?? ""))
                                  }
                                >
                                  <SelectTrigger className="h-9 bg-secondary-background text-xs">
                                    <SelectValue placeholder="— Select —">
                                      {pickedProd
                                        ? pickedProd.name
                                        : "— Select —"}
                                    </SelectValue>
                                  </SelectTrigger>
                                  <SelectContent>
                                    {products.map((p) => (
                                      <SelectItem
                                        key={p.id}
                                        value={String(p.id)}
                                      >
                                        {p.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell className="p-2.5">
                                <Input
                                  placeholder="Item name"
                                  className={cn(
                                    "h-9 text-xs",
                                    itemErr?.name && "field-error"
                                  )}
                                  {...register(`items.${idx}.name`)}
                                />
                                {itemErr?.name && (
                                  <p className="mt-1 text-[11px] font-heading text-red-600">
                                    {itemErr.name.message}
                                  </p>
                                )}
                              </TableCell>
                              <TableCell className="p-2.5">
                                <Input
                                  placeholder="Optional description"
                                  className="h-9 text-xs"
                                  {...register(`items.${idx}.description`)}
                                />
                              </TableCell>
                              <TableCell className="p-2.5">
                                <Input
                                  type="number"
                                  min={1}
                                  className={cn(
                                    "h-9 text-xs",
                                    itemErr?.quantity && "field-error"
                                  )}
                                  {...register(`items.${idx}.quantity`)}
                                />
                              </TableCell>
                              <TableCell className="p-2.5">
                                <Input
                                  type="number"
                                  min={0}
                                  step="0.01"
                                  className={cn(
                                    "h-9 text-xs",
                                    itemErr?.unitPrice && "field-error"
                                  )}
                                  {...register(`items.${idx}.unitPrice`)}
                                />
                              </TableCell>
                              <TableCell className="p-2.5 text-right font-mono text-sm font-bold">
                                {formatCurrency(lineTotal)}
                              </TableCell>
                              <TableCell className="p-2.5 text-right">
                                <Button
                                  type="button"
                                  variant="neutral"
                                  size="icon-xs"
                                  className="bg-[#FCA5A5]"
                                  onClick={() => remove(idx)}
                                  aria-label={`Remove line item ${idx + 1}`}
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile Stacked Cards */}
                  <div className="space-y-4 md:hidden">
                    {fields.map((field, idx) => {
                      const rowItem = watchedItems?.[idx];
                      const lineTotal = calculateLineTotal(
                        Number(rowItem?.quantity) || 0,
                        Number(rowItem?.unitPrice) || 0
                      );
                      const itemErr = errors.items?.[idx];
                      const pickedProd = products.find(
                        (p) => String(p.id) === (rowItem?.productId || "")
                      );

                      return (
                        <div
                          key={field.id}
                          className="space-y-3 rounded-base border-2 border-border bg-secondary-background p-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-heading uppercase">
                              Item #{idx + 1}
                            </span>
                            <Button
                              type="button"
                              variant="neutral"
                              size="icon-xs"
                              className="bg-[#FCA5A5]"
                              onClick={() => remove(idx)}
                              aria-label={`Remove line item ${idx + 1}`}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>

                          <div className="space-y-1">
                            <Label className="text-xs">Product Preset</Label>
                            <Select
                              value={rowItem?.productId || ""}
                              onValueChange={(val) =>
                                handleProductPick(idx, String(val ?? ""))
                              }
                            >
                              <SelectTrigger className="bg-background">
                                <SelectValue placeholder="— Select product —">
                                  {pickedProd
                                    ? pickedProd.name
                                    : "— Select product —"}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                {products.map((p) => (
                                  <SelectItem key={p.id} value={String(p.id)}>
                                    {p.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-1">
                            <Label className="text-xs">Item Name *</Label>
                            <Input
                              placeholder="Item name"
                              className={cn(itemErr?.name && "field-error")}
                              {...register(`items.${idx}.name`)}
                            />
                            {itemErr?.name && (
                              <p className="text-xs font-heading text-red-600">
                                {itemErr.name.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1">
                            <Label className="text-xs">Description</Label>
                            <Input
                              placeholder="Optional description"
                              {...register(`items.${idx}.description`)}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs">Qty</Label>
                              <Input
                                type="number"
                                min={1}
                                className={cn(
                                  itemErr?.quantity && "field-error"
                                )}
                                {...register(`items.${idx}.quantity`)}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Unit Price ($)</Label>
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                className={cn(
                                  itemErr?.unitPrice && "field-error"
                                )}
                                {...register(`items.${idx}.unitPrice`)}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between border-t-2 border-border pt-2">
                            <span className="text-xs font-heading uppercase text-foreground/70">
                              Line Total
                            </span>
                            <span className="font-mono font-bold">
                              {formatCurrency(lineTotal)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {errors.items?.message && (
                <p className="text-xs font-heading text-red-600">
                  {errors.items.message}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Section 3: Summary */}
          <Card>
            <CardHeader className="border-b-2 border-border pb-4">
              <CardTitle className="flex items-center gap-2.5 text-lg">
                <span className="flex size-7 items-center justify-center rounded-base border-2 border-border bg-main text-xs font-heading">
                  3
                </span>
                Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="flex justify-end">
              <div className="w-full max-w-xs space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground/75">Subtotal</span>
                  <span className="font-mono font-bold">
                    {formatCurrency(totals.subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground/75">
                    Tax ({Number(watchedTax) || 0}%)
                  </span>
                  <span className="font-mono font-bold">
                    {formatCurrency(totals.tax)}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between rounded-base border-2 border-border bg-main px-3 py-2.5">
                  <span className="text-base font-heading">Total</span>
                  <span className="font-mono text-2xl font-bold">
                    {formatCurrency(totals.total)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Button
              type="button"
              variant="neutral"
              render={
                <Link
                  href={invoiceId ? `/invoices/${invoiceId}` : "/invoices"}
                />
              }
              nativeButton={false}
            >
              Cancel
            </Button>
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Check className="size-4" />
              )}
              {isSubmitting ? "Saving Changes…" : "Save Changes"}
            </Button>
          </div>
        </form>
      )}
    </AppShell>
  );
}
