"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Trash2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { API } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatPaymentMethod,
} from "@/lib/invoice";
import type { Payment } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/layout/EmptyState";
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function PaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = React.useState<Payment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [deleteTarget, setDeleteTarget] = React.useState<Payment | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const loadPayments = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await API.getPayments();
      setPayments(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(
        "Failed to load payments: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    API.getPayments()
      .then((data) => {
        if (active) setPayments(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        toast.error(
          "Failed to load payments: " +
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
    if (!q) return payments;
    return payments.filter(
      (p) =>
        String(p.invoiceId).includes(q) ||
        (p.method || "").toLowerCase().includes(q) ||
        (p.reference || "").toLowerCase().includes(q)
    );
  }, [payments, search]);

  const totalCollected = React.useMemo(
    () =>
      filtered.reduce((sum, p) => sum + (parseFloat(String(p.amount)) || 0), 0),
    [filtered]
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.deletePayment(deleteTarget.id);
      toast.success("Payment deleted.");
      setDeleteTarget(null);
      await loadPayments();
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
    : `${filtered.length} payment${filtered.length === 1 ? "" : "s"}`;

  return (
    <AppShell
      title="Payments"
      subtitle={subtitle}
      actions={
        <div className="flex items-center gap-2 rounded-base border-2 border-border bg-[#4ADE80] px-3.5 py-1.5 text-sm">
          <span className="font-heading text-black">Total:</span>
          <span className="font-mono font-bold text-black">
            {formatCurrency(totalCollected)}
          </span>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground/60" />
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by invoice or method…"
            className="pl-9"
            aria-label="Search payments"
          />
        </div>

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
                icon={<CreditCard className="size-6" />}
                title="No payments recorded"
                description="Record payments from individual invoice detail pages."
              />
            ) : (
              <>
                <div className="hidden sm:block">
                  <Table>
                    <TableHeader className="bg-main/30">
                      <TableRow>
                        <TableHead>Invoice</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Reference</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((p) => (
                        <TableRow
                          key={p.id}
                          className="cursor-pointer hover:bg-main/20"
                          onClick={() =>
                            router.push(`/invoices/${p.invoiceId}`)
                          }
                        >
                          <TableCell className="font-heading underline-offset-4 hover:underline">
                            Invoice #{p.invoiceId}
                          </TableCell>
                          <TableCell className="text-foreground/75">
                            {formatDate(p.paymentDate)}
                          </TableCell>
                          <TableCell className="font-mono font-bold text-emerald-700">
                            {formatCurrency(p.amount)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="neutral" className="font-heading">
                              {formatPaymentMethod(p.method)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-foreground/75">
                            {p.reference || "—"}
                          </TableCell>
                          <TableCell
                            className="text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Button
                              type="button"
                              variant="neutral"
                              size="icon-xs"
                              className="bg-[#FCA5A5]"
                              onClick={() => setDeleteTarget(p)}
                              aria-label="Delete payment"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile cards */}
                <div className="space-y-3 sm:hidden">
                  {filtered.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-base border-2 border-border bg-secondary-background p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          href={`/invoices/${p.invoiceId}`}
                          className="font-heading underline-offset-4 hover:underline"
                        >
                          Invoice #{p.invoiceId}
                        </Link>
                        <span className="font-mono font-bold text-emerald-700">
                          {formatCurrency(p.amount)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-foreground/75">
                        <span>{formatDate(p.paymentDate)}</span>
                        <Badge variant="neutral" className="font-heading">
                          {formatPaymentMethod(p.method)}
                        </Badge>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t-2 border-border pt-2.5 text-xs">
                        <span className="truncate text-foreground/75">
                          Ref: {p.reference || "—"}
                        </span>
                        <Button
                          type="button"
                          variant="neutral"
                          size="icon-xs"
                          className="bg-[#FCA5A5]"
                          onClick={() => setDeleteTarget(p)}
                          aria-label="Delete payment"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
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
        description="Delete this payment? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </AppShell>
  );
}
