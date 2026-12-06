"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Pencil,
  Trash2,
  Building2,
  Phone,
  Hash,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { API } from "@/lib/api";
import type { Company } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/layout/EmptyState";
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { cn } from "@/lib/utils";

const companySchema = z.object({
  name: z.string().trim().min(1, "Company name is required."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email.")
    .or(z.literal(""))
    .optional(),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  taxNumber: z.string().trim().optional(),
});

type CompanyFormValues = z.infer<typeof companySchema>;

export default function CompaniesPage() {
  const [companies, setCompanies] = React.useState<Company[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Company | null>(null);
  const [modalError, setModalError] = React.useState<string | null>(null);
  const [selectedImage, setSelectedImage] = React.useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = React.useState(0);

  const [deleteTarget, setDeleteTarget] = React.useState<Company | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      taxNumber: "",
    },
  });

  const loadCompanies = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await API.getCompanies();
      setCompanies(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(
        "Failed to load companies: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    API.getCompanies()
      .then((data) => {
        if (active) setCompanies(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        toast.error(
          "Failed to load companies: " +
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

  const openAdd = () => {
    setEditing(null);
    setModalError(null);
    setSelectedImage(null);
    setFileInputKey((k) => k + 1);
    reset({ name: "", email: "", phone: "", address: "", taxNumber: "" });
    setModalOpen(true);
  };

  const openEdit = (co: Company) => {
    setEditing(co);
    setModalError(null);
    setSelectedImage(null);
    setFileInputKey((k) => k + 1);
    reset({
      name: co.name || "",
      email: co.email || "",
      phone: co.phone || "",
      address: co.address || "",
      taxNumber: co.taxNumber || "",
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: CompanyFormValues) => {
    setModalError(null);
    const payload = new FormData();
    payload.append("userId", String(parseInt(API.getUserId() || "1", 10)));
    payload.append("name", values.name);
    payload.append("email", values.email || "");
    payload.append("phone", values.phone || "");
    payload.append("address", values.address || "");
    payload.append("taxNumber", values.taxNumber || "");

    if (selectedImage) {
      payload.append("image", selectedImage);
    }

    try {
      if (editing) {
        await API.updateCompany(editing.id, payload);
        toast.success("Company updated!");
      } else {
        await API.createCompany(payload);
        toast.success("Company added!");
      }
      setModalOpen(false);
      await loadCompanies();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Save failed.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.deleteCompany(deleteTarget.id);
      toast.success("Company deleted.");
      setDeleteTarget(null);
      await loadCompanies();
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
    : `${companies.length} compan${companies.length === 1 ? "y" : "ies"}`;

  return (
    <AppShell
      title="Companies"
      subtitle={subtitle}
      actions={
        <Button type="button" onClick={openAdd}>
          <Plus className="size-4" />
          Add Company
        </Button>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="space-y-4">
                <Skeleton className="size-12" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : companies.length === 0 ? (
        <EmptyState
          icon={<Building2 className="size-6" />}
          title="No companies yet"
          description='Click "Add Company" to set up your business profile.'
          action={
            <Button type="button" onClick={openAdd}>
              <Plus className="size-4" />
              Add Company
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {companies.map((c) => (
            <Card key={c.id} className="flex flex-col">
              <CardContent className="flex flex-1 flex-col">
                <div className="mb-4 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {c.image ? (
                      <img
                        src={c.image}
                        alt={c.name}
                        className="size-12 shrink-0 rounded-base border-2 border-border object-cover"
                      />
                    ) : (
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-lg font-heading">
                        {(c.name || "?")[0].toUpperCase()}
                      </div>
                    )}
                    <Badge className="bg-[#7DF9FF] text-black font-heading">
                      Company
                    </Badge>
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

                <h3
                  className="truncate text-base font-heading"
                  title={c.name || ""}
                >
                  {c.name || "Untitled Company"}
                </h3>
                <p
                  className="truncate text-sm text-foreground/75"
                  title={c.email || ""}
                >
                  {c.email || "—"}
                </p>

                <div className="mt-4 space-y-1.5 border-t-2 border-border pt-3 text-sm text-foreground/80">
                  <div className="flex items-center gap-2">
                    <Phone className="size-3.5 shrink-0" />
                    <span className="truncate">{c.phone || "—"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Hash className="size-3.5 shrink-0" />
                    <span className="truncate">
                      {c.taxNumber || "No tax number"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Company" : "Add Company"}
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
              <Label htmlFor="co-name">Company Name *</Label>
              <Input
                id="co-name"
                placeholder="Acme Corporation"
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
              <Label htmlFor="co-email">Email</Label>
              <Input
                id="co-email"
                type="email"
                placeholder="info@company.com"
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
              <Label htmlFor="co-phone">Phone</Label>
              <Input
                id="co-phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                {...register("phone")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="co-address">Address</Label>
              <Textarea
                id="co-address"
                rows={2}
                placeholder="123 Business Ave, Suite 100, City, Country"
                {...register("address")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="co-tax">Tax Number</Label>
              <Input
                id="co-tax"
                placeholder="VAT / GST / EIN number"
                {...register("taxNumber")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="co-image">Company Image</Label>
              <Input
                key={fileInputKey}
                id="co-image"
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
            ? `Delete company "${deleteTarget.name}"? This action cannot be undone.`
            : ""
        }
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </AppShell>
  );
}
