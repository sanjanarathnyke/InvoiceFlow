"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  Pencil,
  Download,
  Trash2,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { API } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatInvoiceNumber,
} from "@/lib/invoice";
import { downloadInvoicePdf } from "@/lib/invoice/pdf";
import type { Invoice } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/layout/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
  { value: "cancelled", label: "Cancelled" },
];

export default function InvoicesPage() {
  const router = useRouter();
  const [invoices, setInvoices] = React.useState<Invoice[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [deleteTarget, setDeleteTarget] = React.useState<Invoice | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const loadInvoices = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await API.getInvoices();
      setInvoices(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(
        "Failed to load invoices: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    API.getInvoices()
      .then((data) => {
        if (active) setInvoices(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        toast.error(
          "Failed to load invoices: " +
            (err instanceof Error ? err.message : "Unknown error")
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchesStatus =
        statusFilter === "all" ||
        (inv.status || "draft").toLowerCase() === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      const haystack = `${inv.invoiceNumber || ""} ${inv.Customer?.name || ""} ${inv.customerId || ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [invoices, search, statusFilter]);

  const handleDownloadPdf = async (id: number) => {
    const toastId = toast.loading("Preparing PDF…");
    try {
      const fullInvoice = await API.getInvoice(id);
      const letterhead = fullInvoice.companyId
        ? await API.getLetterheadByCompany(fullInvoice.companyId).catch(
            () => null
          )
        : null;
      await downloadInvoicePdf(fullInvoice, letterhead);
      toast.success("Invoice PDF downloaded!", { id: toastId });
    } catch (err) {
      toast.error(
        "PDF generation failed: " +
          (err instanceof Error ? err.message : "Unknown error"),
        { id: toastId }
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.deleteInvoice(deleteTarget.id);
      toast.success("Invoice deleted.");
      setDeleteTarget(null);
      await loadInvoices();
    } catch (err) {
      toast.error(
        "Delete failed: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setDeleting(false);
    }
  };

  const subtitle = loading
    ? "Loading…"
    : `${filtered.length} invoice${filtered.length === 1 ? "" : "s"}`;

  return (
    <AppShell
      title="Invoices"
      subtitle={subtitle}
      actions={
        <Button render={<Link href="/invoices/new" />} nativeButton={false}>
          <Plus className="size-4" />
          New Invoice
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Search & Status Tabs */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground/60" />
            <Input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoices…"
              className="pl-9"
              aria-label="Search invoices"
            />
          </div>

          <div className="overflow-x-auto pb-1 md:pb-0">
            <Tabs
              value={statusFilter}
              onValueChange={(val) => setStatusFilter(String(val))}
            >
              <TabsList className="h-10">
                {STATUS_TABS.map((tab) => (
                  <TabsTrigger key={tab.value} value={tab.value}>
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </div>

        {/* Table / Cards */}
        <Card>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={<FileText className="size-6" />}
                title="No invoices found"
                description={
                  invoices.length === 0
                    ? "Create your first invoice to start billing clients."
                    : "Try adjusting your search or status filter."
                }
                action={
                  invoices.length === 0 ? (
                    <Button
                      render={<Link href="/invoices/new" />}
                      nativeButton={false}
                    >
                      <Plus className="size-4" />
                      Create First Invoice
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden sm:block">
                  <Table>
                    <TableHeader className="bg-main/30">
                      <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Issue Date</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((inv) => (
                        <TableRow
                          key={inv.id}
                          className="cursor-pointer hover:bg-main/20"
                          onClick={() => router.push(`/invoices/${inv.id}`)}
                        >
                          <TableCell className="font-heading">
                            {formatInvoiceNumber(inv)}
                          </TableCell>
                          <TableCell>
                            {inv.Customer?.name ||
                              `Customer #${inv.customerId}`}
                          </TableCell>
                          <TableCell className="text-foreground/75">
                            {formatDate(inv.issueDate)}
                          </TableCell>
                          <TableCell className="text-foreground/75">
                            {formatDate(inv.dueDate)}
                          </TableCell>
                          <TableCell className="font-mono font-bold">
                            {formatCurrency(inv.total)}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={inv.status} />
                          </TableCell>
                          <TableCell
                            className="text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    variant="neutral"
                                    size="icon-xs"
                                    aria-label={`Actions for ${formatInvoiceNumber(inv)}`}
                                  />
                                }
                              >
                                <MoreHorizontal className="size-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() =>
                                    router.push(`/invoices/${inv.id}`)
                                  }
                                >
                                  <Eye className="size-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    router.push(`/invoices/${inv.id}/edit`)
                                  }
                                >
                                  <Pencil className="size-4" />
                                  Edit Invoice
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDownloadPdf(inv.id)}
                                >
                                  <Download className="size-4" />
                                  Download PDF
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-red-700 hover:bg-[#FF6B6B] hover:text-black"
                                  onClick={() => setDeleteTarget(inv)}
                                >
                                  <Trash2 className="size-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Cards */}
                <div className="space-y-3 sm:hidden">
                  {filtered.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-base border-2 border-border bg-secondary-background p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/invoices/${inv.id}`}
                          className="font-heading text-base underline-offset-4 hover:underline"
                        >
                          {formatInvoiceNumber(inv)}
                        </Link>
                        <StatusBadge status={inv.status} />
                      </div>
                      <p className="mt-1 text-sm text-foreground/80">
                        {inv.Customer?.name || `Customer #${inv.customerId}`}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs text-foreground/70">
                        <span>Issued: {formatDate(inv.issueDate)}</span>
                        <span>Due: {formatDate(inv.dueDate)}</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t-2 border-border pt-3">
                        <span className="font-mono text-base font-bold">
                          {formatCurrency(inv.total)}
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="neutral"
                            size="xs"
                            render={<Link href={`/invoices/${inv.id}`} />}
                            nativeButton={false}
                          >
                            <Eye className="size-3.5" />
                            View
                          </Button>
                          <Button
                            variant="neutral"
                            size="icon-xs"
                            render={<Link href={`/invoices/${inv.id}/edit`} />}
                            nativeButton={false}
                            aria-label="Edit invoice"
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            variant="neutral"
                            size="icon-xs"
                            onClick={() => handleDownloadPdf(inv.id)}
                            aria-label="Download PDF"
                          >
                            <Download className="size-3.5" />
                          </Button>
                          <Button
                            variant="neutral"
                            size="icon-xs"
                            className="bg-[#FCA5A5]"
                            onClick={() => setDeleteTarget(inv)}
                            aria-label="Delete invoice"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={
          deleteTarget
            ? `Delete invoice "${formatInvoiceNumber(deleteTarget)}"? This action cannot be undone.`
            : ""
        }
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </AppShell>
  );
}
