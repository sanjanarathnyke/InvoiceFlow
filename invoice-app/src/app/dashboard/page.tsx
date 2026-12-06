"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DollarSign,
  FileText,
  Users,
  Clock,
  Plus,
  ArrowRight,
  Package,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import { API } from "@/lib/api";
import { formatCurrency, formatDate, formatInvoiceNumber } from "@/lib/invoice";
import type { Customer, Invoice } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/layout/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const emptySubscribe = () => () => {};

export default function DashboardPage() {
  const router = useRouter();
  const [invoices, setInvoices] = React.useState<Invoice[]>([]);
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [loading, setLoading] = React.useState(true);

  const greeting = React.useSyncExternalStore(
    emptySubscribe,
    () => {
      const h = new Date().getHours();
      const part = h < 12 ? "morning" : h < 18 ? "afternoon" : "evening";
      return `Good ${part}, ${API.getUserName()}!`;
    },
    () => "Welcome back"
  );

  React.useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [invData, custData] = await Promise.all([
          API.getInvoices(),
          API.getCustomers(),
        ]);
        if (!active) return;
        setInvoices(Array.isArray(invData) ? invData : []);
        setCustomers(Array.isArray(custData) ? custData : []);
      } catch (err) {
        toast.error(
          "Failed to load dashboard: " +
            (err instanceof Error ? err.message : "Unknown error")
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const totalRevenue = React.useMemo(
    () =>
      invoices
        .filter((i) => (i.status || "").toLowerCase() === "paid")
        .reduce((sum, i) => sum + (parseFloat(String(i.total)) || 0), 0),
    [invoices]
  );

  const statusCounts = React.useMemo(() => {
    const counts = { paid: 0, pending: 0, overdue: 0, draft: 0 };
    invoices.forEach((i) => {
      const s = (i.status || "draft").toLowerCase();
      if (s in counts) {
        counts[s as keyof typeof counts]++;
      } else {
        counts.draft++;
      }
    });
    return counts;
  }, [invoices]);

  const recentInvoices = React.useMemo(() => invoices.slice(0, 5), [invoices]);

  return (
    <AppShell
      title="Dashboard"
      subtitle={greeting}
      actions={
        <Button render={<Link href="/invoices/new" />} nativeButton={false}>
          <Plus className="size-4" />
          New Invoice
        </Button>
      }
    >
      <div className="space-y-6">
        {/* KPI Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="bg-background">
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-base border-2 border-border bg-[#4ADE80]">
                  <DollarSign className="size-5 text-black" />
                </div>
                <Badge className="bg-[#4ADE80] text-black font-heading">
                  {invoices.length > 0 ? "Paid" : "No data"}
                </Badge>
              </div>
              <div>
                <p className="text-xs font-heading uppercase tracking-wider text-foreground/70">
                  Total Revenue
                </p>
                {loading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                    {formatCurrency(totalRevenue)}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-background">
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-base border-2 border-border bg-main">
                  <FileText className="size-5 text-black" />
                </div>
                <Badge variant="neutral" className="font-heading">
                  All time
                </Badge>
              </div>
              <div>
                <p className="text-xs font-heading uppercase tracking-wider text-foreground/70">
                  Total Invoices
                </p>
                {loading ? (
                  <Skeleton className="mt-2 h-8 w-16" />
                ) : (
                  <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                    {invoices.length}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-background">
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-base border-2 border-border bg-[#7DF9FF]">
                  <Users className="size-5 text-black" />
                </div>
                <Badge className="bg-[#7DF9FF] text-black font-heading">
                  Active
                </Badge>
              </div>
              <div>
                <p className="text-xs font-heading uppercase tracking-wider text-foreground/70">
                  Customers
                </p>
                {loading ? (
                  <Skeleton className="mt-2 h-8 w-16" />
                ) : (
                  <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                    {customers.length}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-background">
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-base border-2 border-border bg-[#FFDC58]">
                  <Clock className="size-5 text-black" />
                </div>
                <Badge className="bg-[#FFDC58] text-black font-heading">
                  Due
                </Badge>
              </div>
              <div>
                <p className="text-xs font-heading uppercase tracking-wider text-foreground/70">
                  Pending Invoices
                </p>
                {loading ? (
                  <Skeleton className="mt-2 h-8 w-16" />
                ) : (
                  <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                    {statusCounts.pending}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Recent Invoices */}
          <Card className="xl:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between border-b-2 border-border pb-4">
              <CardTitle className="text-lg">Recent Invoices</CardTitle>
              <Button
                variant="neutral"
                size="sm"
                render={<Link href="/invoices" />}
                nativeButton={false}
              >
                View all
                <ArrowRight className="size-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="pt-2">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentInvoices.length === 0 ? (
                <EmptyState
                  icon={<FileText className="size-6" />}
                  title="No invoices yet"
                  description="Create your first invoice to start tracking revenue."
                  action={
                    <Button
                      render={<Link href="/invoices/new" />}
                      nativeButton={false}
                    >
                      <Plus className="size-4" />
                      Create Invoice
                    </Button>
                  }
                />
              ) : (
                <>
                  {/* Desktop table */}
                  <div className="hidden sm:block">
                    <Table>
                      <TableHeader className="bg-main/30">
                        <TableRow>
                          <TableHead># Invoice</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Due</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentInvoices.map((inv) => (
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
                            <TableCell className="font-mono font-bold">
                              {formatCurrency(inv.total)}
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={inv.status} />
                            </TableCell>
                            <TableCell className="text-foreground/75">
                              {formatDate(inv.dueDate)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile stacked cards */}
                  <div className="space-y-3 sm:hidden">
                    {recentInvoices.map((inv) => (
                      <Link
                        key={inv.id}
                        href={`/invoices/${inv.id}`}
                        className="block rounded-base border-2 border-border bg-secondary-background p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading">
                            {formatInvoiceNumber(inv)}
                          </span>
                          <StatusBadge status={inv.status} />
                        </div>
                        <p className="mt-1 text-sm text-foreground/80">
                          {inv.Customer?.name || `Customer #${inv.customerId}`}
                        </p>
                        <div className="mt-3 flex items-center justify-between border-t-2 border-border pt-2 text-sm">
                          <span className="text-foreground/70">
                            Due {formatDate(inv.dueDate)}
                          </span>
                          <span className="font-mono font-bold">
                            {formatCurrency(inv.total)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader className="border-b-2 border-border pb-4">
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2.5 pt-1">
                <Button
                  className="w-full justify-start"
                  render={<Link href="/invoices/new" />}
                  nativeButton={false}
                >
                  <FileText className="size-4" />
                  New Invoice
                </Button>
                <Button
                  variant="neutral"
                  className="w-full justify-start"
                  render={<Link href="/customers" />}
                  nativeButton={false}
                >
                  <Users className="size-4" />
                  Manage Customers
                </Button>
                <Button
                  variant="neutral"
                  className="w-full justify-start"
                  render={<Link href="/products" />}
                  nativeButton={false}
                >
                  <Package className="size-4" />
                  Manage Products
                </Button>
                <Button
                  variant="neutral"
                  className="w-full justify-start"
                  render={<Link href="/payments" />}
                  nativeButton={false}
                >
                  <CreditCard className="size-4" />
                  View Payments
                </Button>
              </CardContent>
            </Card>

            {/* Invoice Status Breakdown */}
            <Card>
              <CardHeader className="border-b-2 border-border pb-4">
                <CardTitle className="text-lg">Invoice Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-1">
                {[
                  { label: "Paid", count: statusCounts.paid, color: "bg-[#4ADE80]" },
                  { label: "Pending", count: statusCounts.pending, color: "bg-[#FFDC58]" },
                  { label: "Overdue", count: statusCounts.overdue, color: "bg-[#FF6B6B]" },
                  { label: "Draft", count: statusCounts.draft, color: "bg-[#E4E4E7]" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between rounded-base border-2 border-border bg-secondary-background px-3 py-2"
                  >
                    <span className="flex items-center gap-2.5 text-sm font-heading">
                      <span
                        className={`size-3 rounded-full border-2 border-border ${row.color}`}
                      />
                      {row.label}
                    </span>
                    <span className="font-mono text-sm font-bold">
                      {loading ? "—" : row.count}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
