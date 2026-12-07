"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { API } from "@/lib/api";
import type { Customer } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/layout/EmptyState";
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const customerSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email.")
    .or(z.literal(""))
    .optional(),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

export default function CustomersPage() {
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Customer | null>(null);
  const [modalError, setModalError] = React.useState<string | null>(null);
  const [selectedImage, setSelectedImage] = React.useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = React.useState(0);

  const [deleteTarget, setDeleteTarget] = React.useState<Customer | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: { name: "", email: "", phone: "", address: "" },
  });

  const loadCustomers = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await API.getCustomers();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(
        "Failed to load customers: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    API.getCustomers()
      .then((data) => {
        if (active) setCustomers(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        toast.error(
          "Failed to load customers: " +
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
    if (!q) return customers;
    return customers.filter((c) =>
      `${c.name || ""} ${c.email || ""} ${c.phone || ""} ${c.address || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [customers, search]);

  const openAdd = () => {
    setEditing(null);
    setModalError(null);
    setSelectedImage(null);
    setFileInputKey((k) => k + 1);
    reset({ name: "", email: "", phone: "", address: "" });
    setModalOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setModalError(null);
    setSelectedImage(null);
    setFileInputKey((k) => k + 1);
    reset({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: CustomerFormValues) => {
    setModalError(null);
    const payload = new FormData();
    payload.append("userId", String(parseInt(API.getUserId() || "1", 10)));
    payload.append("name", values.name);
    payload.append("email", values.email || "");
    payload.append("phone", values.phone || "");
    payload.append("address", values.address || "");

    if (selectedImage) {
      payload.append("image", selectedImage);
    }

    try {
      if (editing) {
        await API.updateCustomer(editing.id, payload);
        toast.success("Customer updated!");
      } else {
        await API.createCustomer(payload);
        toast.success("Customer added!");
      }
      setModalOpen(false);
      await loadCustomers();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Save failed.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.deleteCustomer(deleteTarget.id);
      toast.success("Customer deleted.");
      setDeleteTarget(null);
      await loadCustomers();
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
    : `${filtered.length} customer${filtered.length === 1 ? "" : "s"}`;

  return (
    <AppShell
      title="Customers"
      subtitle={subtitle}
      actions={
        <Button type="button" onClick={openAdd}>
          <Plus className="size-4" />
          Add Customer
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground/60" />
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers…"
            className="pl-9"
            aria-label="Search customers"
          />
        </div>

        <Card>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={<Users className="size-6" />}
                title="No customers yet"
                description='Click "Add Customer" to get started.'
                action={
                  customers.length === 0 ? (
                    <Button type="button" onClick={openAdd}>
                      <Plus className="size-4" />
                      Add Customer
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <>
                <div className="hidden sm:block">
                  <Table>
                    <TableHeader className="bg-main/30">
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Address</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((c) => (
                        <TableRow key={c.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {c.image ? (
                                <img
                                  src={c.image}
                                  alt={c.name}
                                  className="size-9 shrink-0 rounded-base border-2 border-border object-cover"
                                />
                              ) : (
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-xs font-heading">
                                  {(c.name || "?")[0].toUpperCase()}
                                </div>
                              )}
                              <span className="font-heading">
                                {c.name || "—"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>{c.email || "—"}</TableCell>
                          <TableCell>{c.phone || "—"}</TableCell>
                          <TableCell
                            className="max-w-[200px] truncate text-foreground/75"
                            title={c.address || ""}
                          >
                            {c.address || "—"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                variant="neutral"
                                size="icon-xs"
                                onClick={() => openEdit(c)}
                                aria-label={`Edit ${c.name}`}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="neutral"
                                size="icon-xs"
                                className="bg-[#FCA5A5]"
                                onClick={() => setDeleteTarget(c)}
                                aria-label={`Delete ${c.name}`}
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile cards */}
                <div className="space-y-3 sm:hidden">
                  {filtered.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-base border-2 border-border bg-secondary-background p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          {c.image ? (
                            <img
                              src={c.image}
                              alt={c.name}
                              className="size-10 shrink-0 rounded-base border-2 border-border object-cover"
                            />
                          ) : (
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main font-heading">
                              {(c.name || "?")[0].toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="font-heading">{c.name || "—"}</p>
                            <p className="text-xs text-foreground/75">
                              {c.email || "—"}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1.5">
                          <Button
                            type="button"
                            variant="neutral"
                            size="icon-xs"
                            onClick={() => openEdit(c)}
                            aria-label={`Edit ${c.name}`}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="neutral"
                            size="icon-xs"
                            className="bg-[#FCA5A5]"
                            onClick={() => setDeleteTarget(c)}
                            aria-label={`Delete ${c.name}`}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                      {(c.phone || c.address) && (
                        <div className="mt-3 space-y-1 border-t-2 border-border pt-2.5 text-xs text-foreground/80">
                          {c.phone && <p>Phone: {c.phone}</p>}
                          {c.address && <p>Address: {c.address}</p>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Customer" : "Add Customer"}
            </DialogTitle>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            {modalError && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{modalError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="c-name">Full Name *</Label>
              <Input
                id="c-name"
                placeholder="Jane Doe"
                aria-invalid={!!errors.name}
                className={cn(errors.name && "field-error")}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs font-heading text-red-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="c-email">Email</Label>
              <Input
                id="c-email"
                type="email"
                placeholder="jane@example.com"
                aria-invalid={!!errors.email}
                className={cn(errors.email && "field-error")}
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs font-heading text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="c-phone">Phone</Label>
              <Input
                id="c-phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                {...register("phone")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="c-address">Address</Label>
              <Textarea
                id="c-address"
                rows={2}
                placeholder="123 Main St, City, Country"
                {...register("address")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="c-image">Customer Image</Label>
              <Input
                key={fileInputKey}
                id="c-image"
                type="file"
                accept="image/*"
                className="cursor-pointer"
                onChange={(e) => setSelectedImage(e.target.files?.[0] ?? null)}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="neutral"
                onClick={() => setModalOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={
          deleteTarget
            ? `Delete customer "${deleteTarget.name}"? This action cannot be undone.`
            : ""
        }
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </AppShell>
  );
}
