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
  Package,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { API } from "@/lib/api";
import { formatCurrency } from "@/lib/invoice";
import type { Product } from "@/types";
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

const productSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  description: z.string().trim().optional(),
  price: z.coerce
    .number({ message: "Enter a valid price." })
    .min(0, "Enter a valid price."),
});

type ProductFormInput = z.input<typeof productSchema>;
type ProductFormValues = z.output<typeof productSchema>;

export default function ProductsPage() {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [modalError, setModalError] = React.useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<Product | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: "", description: "", price: "" },
  });

  const loadProducts = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await API.getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(
        "Failed to load products: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    API.getProducts()
      .then((data) => {
        if (active) setProducts(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        toast.error(
          "Failed to load products: " +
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
    if (!q) return products;
    return products.filter((p) =>
      `${p.name || ""} ${p.description || ""}`.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openAdd = () => {
    setEditing(null);
    setModalError(null);
    reset({ name: "", description: "", price: "" });
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setModalError(null);
    reset({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: ProductFormValues) => {
    setModalError(null);
    const payload = {
      userId: parseInt(API.getUserId() || "1", 10),
      name: values.name,
      description: values.description || "",
      price: values.price,
    };

    try {
      if (editing) {
        await API.updateProduct(editing.id, payload);
        toast.success("Product updated!");
      } else {
        await API.createProduct(payload);
        toast.success("Product added!");
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Save failed.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.deleteProduct(deleteTarget.id);
      toast.success("Product deleted.");
      setDeleteTarget(null);
      await loadProducts();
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
    : `${filtered.length} product${filtered.length === 1 ? "" : "s"}`;

  return (
    <AppShell
      title="Products"
      subtitle={subtitle}
      actions={
        <Button type="button" onClick={openAdd}>
          <Plus className="size-4" />
          Add Product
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
            placeholder="Search products…"
            className="pl-9"
            aria-label="Search products"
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
                icon={<Package className="size-6" />}
                title="No products yet"
                description='Click "Add Product" to get started.'
                action={
                  products.length === 0 ? (
                    <Button type="button" onClick={openAdd}>
                      <Plus className="size-4" />
                      Add Product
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
                        <TableHead>Product</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex size-9 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main">
                                <Package className="size-4 text-black" />
                              </div>
                              <span className="font-heading">
                                {p.name || "—"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell
                            className="max-w-[260px] truncate text-foreground/75"
                            title={p.description || ""}
                          >
                            {p.description || "—"}
                          </TableCell>
                          <TableCell className="font-mono font-bold text-emerald-700">
                            {formatCurrency(p.price)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                variant="neutral"
                                size="icon-xs"
                                onClick={() => openEdit(p)}
                                aria-label={`Edit ${p.name}`}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="neutral"
                                size="icon-xs"
                                className="bg-[#FCA5A5]"
                                onClick={() => setDeleteTarget(p)}
                                aria-label={`Delete ${p.name}`}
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
                  {filtered.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-base border-2 border-border bg-secondary-background p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-heading">{p.name || "—"}</p>
                          <p className="mt-0.5 text-xs text-foreground/75">
                            {p.description || "No description"}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-emerald-700">
                          {formatCurrency(p.price)}
                        </span>
                      </div>
                      <div className="mt-3 flex justify-end gap-2 border-t-2 border-border pt-2.5">
                        <Button
                          type="button"
                          variant="neutral"
                          size="xs"
                          onClick={() => openEdit(p)}
                        >
                          <Pencil className="size-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="neutral"
                          size="xs"
                          className="bg-[#FCA5A5]"
                          onClick={() => setDeleteTarget(p)}
                        >
                          <Trash2 className="size-3.5" />
                          Delete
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

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Product" : "Add Product"}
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
              <Label htmlFor="p-name">Product Name *</Label>
              <Input
                id="p-name"
                placeholder="e.g. Web Design Service"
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
              <Label htmlFor="p-description">Description</Label>
              <Textarea
                id="p-description"
                rows={3}
                placeholder="Brief product description…"
                {...register("description")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-price">Unit Price ($) *</Label>
              <Input
                id="p-price"
                type="number"
                min={0}
                step="0.01"
                placeholder="0.00"
                aria-invalid={!!errors.price}
                className={cn(errors.price && "field-error")}
                {...register("price")}
              />
              {errors.price && (
                <p className="text-xs font-heading text-red-600">
                  {errors.price.message}
                </p>
              )}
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
            ? `Delete "${deleteTarget.name}"? This action cannot be undone.`
            : ""
        }
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </AppShell>
  );
}
