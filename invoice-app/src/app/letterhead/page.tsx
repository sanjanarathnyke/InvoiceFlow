"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Check,
  Plus,
  Pencil,
  Trash2,
  Stamp,
  Loader2,
  AlertCircle,
  Landmark,
} from "lucide-react";
import { toast } from "sonner";
import { API } from "@/lib/api";
import type { Company, Letterhead } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/layout/EmptyState";
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const letterheadSchema = z.object({
  companyId: z.string().min(1, "Please select a company."),
  tagline: z.string().optional(),
  primaryColor: z.string().min(1),
  secondaryColor: z.string().min(1),
  layout: z.enum(["left", "center", "split"]),
  showLogo: z.boolean(),
  showTaxNumber: z.boolean(),
  footerText: z.string().optional(),
  termsText: z.string().optional(),
  showBankDetails: z.boolean(),
  bankName: z.string().optional(),
  bankAccountName: z.string().optional(),
  bankAccountNumber: z.string().optional(),
  bankIBAN: z.string().optional(),
  bankSWIFT: z.string().optional(),
});

type LetterheadFormValues = z.infer<typeof letterheadSchema>;

const DEFAULT_VALUES: LetterheadFormValues = {
  companyId: "",
  tagline: "",
  primaryColor: "#18181b",
  secondaryColor: "#27272a",
  layout: "left",
  showLogo: true,
  showTaxNumber: true,
  footerText: "",
  termsText: "",
  showBankDetails: true,
  bankName: "",
  bankAccountName: "",
  bankAccountNumber: "",
  bankIBAN: "",
  bankSWIFT: "",
};

export default function LetterheadPage() {
  const [companies, setCompanies] = React.useState<Company[]>([]);
  const [letterheads, setLetterheads] = React.useState<Letterhead[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = React.useState<string>("");
  const [serverError, setServerError] = React.useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<Letterhead | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);

  const formRef = React.useRef<HTMLFormElement | null>(null);
  const logoInputRef = React.useRef<HTMLInputElement | null>(null);
  const bannerInputRef = React.useRef<HTMLInputElement | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LetterheadFormValues>({
    resolver: zodResolver(letterheadSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const watched = watch();
  const currentCompany = React.useMemo(
    () => companies.find((c) => String(c.id) === watched.companyId) || null,
    [companies, watched.companyId]
  );

  const clearFileInputs = () => {
    if (logoInputRef.current) logoInputRef.current.value = "";
    if (bannerInputRef.current) bannerInputRef.current.value = "";
  };

  const loadLetterheads = React.useCallback(async () => {
    try {
      const data = await API.getLetterheads();
      setLetterheads(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(
        "Failed to load letterheads: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    }
  }, []);

  const selectCompanyAndLoad = React.useCallback(
    async (companyId: string) => {
      setServerError(null);
      clearFileInputs();
      if (!companyId) {
        setEditingId(null);
        setLogoPreviewUrl("");
        reset(DEFAULT_VALUES);
        return;
      }

      try {
        const lh = await API.getLetterheadByCompany(companyId);
        setEditingId(lh.id);
        setLogoPreviewUrl(lh.logo || "");
        reset({
          companyId,
          tagline: lh.tagline || "",
          primaryColor: lh.primaryColor || "#18181b",
          secondaryColor: lh.secondaryColor || "#27272a",
          layout:
            lh.layout === "center" || lh.layout === "split"
              ? lh.layout
              : "left",
          showLogo: lh.showLogo !== false,
          showTaxNumber: lh.showTaxNumber !== false,
          footerText: lh.footerText || "",
          termsText: lh.termsText || "",
          showBankDetails: lh.showBankDetails !== false,
          bankName: lh.bankName || "",
          bankAccountName: lh.bankAccountName || "",
          bankAccountNumber: lh.bankAccountNumber || "",
          bankIBAN: lh.bankIBAN || "",
          bankSWIFT: lh.bankSWIFT || "",
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.includes("404") || msg.toLowerCase().includes("not found")) {
          setEditingId(null);
          setLogoPreviewUrl("");
          reset({ ...DEFAULT_VALUES, companyId });
        } else {
          toast.error("Failed to load letterhead: " + msg);
        }
      }
    },
    [reset]
  );

  React.useEffect(() => {
    async function init() {
      setLoading(true);
      try {
        const [compData, lhData] = await Promise.all([
          API.getCompanies(),
          API.getLetterheads(),
        ]);
        const compList = Array.isArray(compData) ? compData : [];
        setCompanies(compList);
        setLetterheads(Array.isArray(lhData) ? lhData : []);

        if (compList.length === 1) {
          await selectCompanyAndLoad(String(compList[0].id));
        }
      } catch (err) {
        toast.error(
          "Failed to load data: " +
            (err instanceof Error ? err.message : "Unknown error")
        );
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [selectCompanyAndLoad]);

  const handleReset = () => {
    clearFileInputs();
    setEditingId(null);
    setLogoPreviewUrl("");
    setServerError(null);
    reset({ ...DEFAULT_VALUES, companyId: watched.companyId });
  };

  const onSubmit = async (values: LetterheadFormValues) => {
    setServerError(null);
    const payload = new FormData();
    payload.append("userId", String(parseInt(API.getUserId() || "1", 10)));
    payload.append("companyId", String(parseInt(values.companyId, 10)));
    payload.append("tagline", (values.tagline || "").trim());
    payload.append("primaryColor", values.primaryColor);
    payload.append("secondaryColor", values.secondaryColor);
    payload.append("layout", values.layout);
    payload.append("showLogo", String(values.showLogo));
    payload.append("showTaxNumber", String(values.showTaxNumber));
    payload.append("footerText", (values.footerText || "").trim());
    payload.append("termsText", (values.termsText || "").trim());
    payload.append("bankName", (values.bankName || "").trim());
    payload.append("bankAccountName", (values.bankAccountName || "").trim());
    payload.append("bankAccountNumber", (values.bankAccountNumber || "").trim());
    payload.append("bankIBAN", (values.bankIBAN || "").trim());
    payload.append("bankSWIFT", (values.bankSWIFT || "").trim());
    payload.append("showBankDetails", String(values.showBankDetails));

    const logoFile = logoInputRef.current?.files?.[0];
    if (logoFile) payload.append("logo", logoFile);
    const bannerFile = bannerInputRef.current?.files?.[0];
    if (bannerFile) payload.append("bannerImage", bannerFile);

    try {
      if (editingId) {
        await API.updateLetterhead(editingId, payload);
        toast.success("Letterhead updated!");
      } else {
        const res = await API.createLetterhead(payload);
        const newId = res.letterhead?.id || res.id;
        if (newId) setEditingId(newId);
        toast.success("Letterhead created!");
      }
      await Promise.all([
        selectCompanyAndLoad(values.companyId),
        loadLetterheads(),
      ]);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Save failed.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.deleteLetterhead(deleteTarget.id);
      toast.success("Letterhead deleted.");
      if (editingId === deleteTarget.id) {
        handleReset();
      }
      setDeleteTarget(null);
      await loadLetterheads();
    } catch (err) {
      toast.error(
        "Delete failed: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setDeleting(false);
    }
  };

  const hasPreviewBank = Boolean(
    watched.bankName?.trim() ||
      watched.bankAccountName?.trim() ||
      watched.bankIBAN?.trim()
  );

  return (
    <AppShell
      title="Letterhead"
      subtitle="Branding & details shown on invoices"
      actions={
        <Button
          type="button"
          onClick={() => formRef.current?.requestSubmit()}
          disabled={isSubmitting || loading}
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Check className="size-4" />
          )}
          Save Letterhead
        </Button>
      }
    >
      {loading ? (
        <div className="space-y-5">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Created Letterheads Grid */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b-2 border-border pb-4">
              <div>
                <CardTitle className="text-lg">Created Letterheads</CardTitle>
                <p className="mt-0.5 text-xs text-foreground/70">
                  {letterheads.length} letterhead
                  {letterheads.length === 1 ? "" : "s"}
                </p>
              </div>
              <Button
                type="button"
                variant="neutral"
                size="sm"
                onClick={() =>
                  formRef.current?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <Plus className="size-4" />
                New Letterhead
              </Button>
            </CardHeader>
            <CardContent>
              {letterheads.length === 0 ? (
                <EmptyState
                  icon={<Stamp className="size-6" />}
                  title="No letterheads yet"
                  description="Select a company below and save your first letterhead."
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {letterheads.map((lh) => {
                    const p = lh.primaryColor || "#18181b";
                    const s = lh.secondaryColor || "#27272a";
                    const hasBank =
                      lh.bankName || lh.bankIBAN || lh.bankAccountNumber;
                    return (
                      <div
                        key={lh.id}
                        className="flex flex-col rounded-base border-2 border-border bg-secondary-background p-3.5"
                      >
                        <div className="mb-3 overflow-hidden rounded-base border-2 border-border">
                          <div
                            className="flex items-center gap-3 px-3.5 py-3"
                            style={{
                              background: `linear-gradient(135deg, ${p}, ${s})`,
                            }}
                          >
                            {lh.logo ? (
                              <img
                                src={lh.logo}
                                alt="logo"
                                className="size-9 shrink-0 rounded bg-white/15 object-contain p-1 border border-white/25"
                              />
                            ) : (
                              <div className="flex size-9 shrink-0 items-center justify-center rounded border border-white/25 bg-white/15 font-heading text-white">
                                {(lh.Company?.name || "L")[0].toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-sm font-heading text-white">
                                {lh.Company?.name || "Unknown Company"}
                              </p>
                              <p className="truncate text-[11px] text-white/80">
                                {lh.tagline || "—"}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-2 bg-white px-3.5 py-2 text-[11px] text-zinc-600">
                            <span className="truncate">
                              {lh.footerText || "No footer text"}
                            </span>
                            {hasBank && lh.showBankDetails !== false && (
                              <span className="flex shrink-0 items-center gap-1 font-heading text-zinc-900">
                                <Landmark className="size-3" />
                                Bank
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-auto flex items-center justify-between border-t-2 border-border pt-2.5">
                          <div className="flex items-center gap-3 text-[11px] font-heading">
                            <span className="flex items-center gap-1">
                              <span
                                className="size-3 rounded-full border border-border"
                                style={{ background: p }}
                              />
                              Primary
                            </span>
                            <span className="flex items-center gap-1">
                              <span
                                className="size-3 rounded-full border border-border"
                                style={{ background: s }}
                              />
                              Secondary
                            </span>
                          </div>
                          <div className="flex gap-1.5">
                            <Button
                              type="button"
                              variant="neutral"
                              size="icon-xs"
                              onClick={() => {
                                selectCompanyAndLoad(String(lh.companyId));
                                formRef.current?.scrollIntoView({
                                  behavior: "smooth",
                                });
                              }}
                              aria-label="Edit letterhead"
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="neutral"
                              size="icon-xs"
                              className="bg-[#FCA5A5]"
                              onClick={() => setDeleteTarget(lh)}
                              aria-label="Delete letterhead"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Form + Live Preview */}
          <form
            ref={formRef}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-6"
          >
            {serverError && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            {/* Company Selector + Live Preview */}
            <Card>
              <CardContent className="space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1 space-y-1.5">
                    <Label htmlFor="lh-company">Company *</Label>
                    <Controller
                      control={control}
                      name="companyId"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={(val) => {
                            const nextId = String(val ?? "");
                            field.onChange(nextId);
                            selectCompanyAndLoad(nextId);
                          }}
                        >
                          <SelectTrigger
                            id="lh-company"
                            className={cn(
                              "bg-secondary-background",
                              errors.companyId && "field-error"
                            )}
                          >
                            <SelectValue placeholder="— Select company —">
                              {currentCompany
                                ? currentCompany.name
                                : "— Select company —"}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {companies.map((c) => (
                              <SelectItem key={c.id} value={String(c.id)}>
                                {c.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.companyId && (
                      <p className="text-xs font-heading text-red-600">
                        {errors.companyId.message}
                      </p>
                    )}
                  </div>
                  <p className="pb-2 text-xs text-foreground/70">
                    Each company has its own letterhead.
                  </p>
                </div>

                {/* Live Letterhead Preview (clean client preview) */}
                <div>
                  <p className="mb-2 text-xs font-heading uppercase tracking-wider text-foreground/70">
                    Live Preview
                  </p>
                  <div className="overflow-hidden rounded-md border border-zinc-300 bg-white shadow-sm">
                    <div
                      className={cn(
                        "flex items-center px-5 py-4 text-white",
                        watched.layout === "center"
                          ? "flex-col justify-center text-center gap-2"
                          : "justify-between gap-4"
                      )}
                      style={{
                        background: `linear-gradient(135deg, ${watched.primaryColor || "#18181b"}, ${watched.secondaryColor || "#27272a"})`,
                      }}
                    >
                      <div
                        className={cn(
                          "flex items-center gap-3",
                          watched.layout === "center" && "flex-col"
                        )}
                      >
                        {watched.showLogo && logoPreviewUrl && (
                          <img
                            src={logoPreviewUrl}
                            alt="logo preview"
                            className="size-10 rounded bg-white/15 object-contain p-1 border border-white/25"
                          />
                        )}
                        <div>
                          <p className="text-lg font-bold leading-tight">
                            {currentCompany?.name || "Your Company"}
                          </p>
                          <p className="text-xs text-white/80">
                            {watched.tagline || "—"}
                          </p>
                        </div>
                      </div>
                      {watched.showTaxNumber && currentCompany?.taxNumber && (
                        <span className="rounded bg-black/30 px-2.5 py-1 text-[11px] font-medium text-white">
                          Tax: {currentCompany.taxNumber}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 bg-zinc-50 px-5 py-3 text-xs text-zinc-600">
                      <span>
                        {watched.footerText || "Footer message appears here"}
                      </span>
                      {watched.showBankDetails && hasPreviewBank && (
                        <span className="font-semibold text-zinc-900">
                          Bank details block
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Section 1: Branding */}
            <Card>
              <CardHeader className="border-b-2 border-border pb-4">
                <CardTitle className="flex items-center gap-2.5 text-lg">
                  <span className="flex size-7 items-center justify-center rounded-base border-2 border-border bg-main text-xs font-heading">
                    1
                  </span>
                  Branding
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="lh-logo">Logo</Label>
                  <Input
                    id="lh-logo"
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="cursor-pointer"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setLogoPreviewUrl(URL.createObjectURL(file));
                      }
                    }}
                  />
                  <p className="text-xs text-foreground/65">
                    Appears at the top of the invoice header.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lh-banner">Banner Image</Label>
                  <Input
                    id="lh-banner"
                    ref={bannerInputRef}
                    type="file"
                    accept="image/*"
                    className="cursor-pointer"
                  />
                  <p className="text-xs text-foreground/65">
                    Optional wide background image for the header.
                  </p>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="lh-tagline">Tagline</Label>
                  <Input
                    id="lh-tagline"
                    placeholder="Short slogan shown under the company name"
                    {...register("tagline")}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lh-primary">Primary Color</Label>
                  <div className="flex items-center gap-3">
                    <input
                      id="lh-primary"
                      type="color"
                      className="h-10 w-14 cursor-pointer rounded-base border-2 border-border bg-secondary-background p-1"
                      {...register("primaryColor")}
                    />
                    <span className="font-mono text-xs font-bold">
                      {watched.primaryColor}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lh-secondary">Secondary Color</Label>
                  <div className="flex items-center gap-3">
                    <input
                      id="lh-secondary"
                      type="color"
                      className="h-10 w-14 cursor-pointer rounded-base border-2 border-border bg-secondary-background p-1"
                      {...register("secondaryColor")}
                    />
                    <span className="font-mono text-xs font-bold">
                      {watched.secondaryColor}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lh-layout">Layout</Label>
                  <Controller
                    control={control}
                    name="layout"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(val) => field.onChange(val ?? "left")}
                      >
                        <SelectTrigger
                          id="lh-layout"
                          className="bg-secondary-background"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="left">Left aligned</SelectItem>
                          <SelectItem value="center">Centered</SelectItem>
                          <SelectItem value="split">
                            Split (logo left / info right)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between gap-4">
                    <Label htmlFor="tg-logo" className="cursor-pointer">
                      Show logo
                    </Label>
                    <Controller
                      control={control}
                      name="showLogo"
                      render={({ field }) => (
                        <Switch
                          id="tg-logo"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      )}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <Label htmlFor="tg-tax" className="cursor-pointer">
                      Show tax number
                    </Label>
                    <Controller
                      control={control}
                      name="showTaxNumber"
                      render={({ field }) => (
                        <Switch
                          id="tg-tax"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      )}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Section 2: Footer & Terms */}
            <Card>
              <CardHeader className="border-b-2 border-border pb-4">
                <CardTitle className="flex items-center gap-2.5 text-lg">
                  <span className="flex size-7 items-center justify-center rounded-base border-2 border-border bg-main text-xs font-heading">
                    2
                  </span>
                  Footer &amp; Terms
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="lh-footer">Footer Text</Label>
                  <Textarea
                    id="lh-footer"
                    rows={2}
                    placeholder="e.g. Thank you for your business."
                    {...register("footerText")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lh-terms">Terms &amp; Conditions</Label>
                  <Textarea
                    id="lh-terms"
                    rows={3}
                    placeholder="Payment terms, policies, disclaimers…"
                    {...register("termsText")}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Section 3: Bank Details */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between border-b-2 border-border pb-4">
                <CardTitle className="flex items-center gap-2.5 text-lg">
                  <span className="flex size-7 items-center justify-center rounded-base border-2 border-border bg-main text-xs font-heading">
                    3
                  </span>
                  Bank Details
                </CardTitle>
                <div className="flex items-center gap-2.5">
                  <Label htmlFor="tg-bank" className="cursor-pointer text-sm">
                    Show on invoice
                  </Label>
                  <Controller
                    control={control}
                    name="showBankDetails"
                    render={({ field }) => (
                      <Switch
                        id="tg-bank"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="lh-bank-name">Bank Name</Label>
                  <Input
                    id="lh-bank-name"
                    placeholder="e.g. First National Bank"
                    {...register("bankName")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lh-bank-acct-name">Account Name</Label>
                  <Input
                    id="lh-bank-acct-name"
                    placeholder="Business account holder"
                    {...register("bankAccountName")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lh-bank-acct-no">Account Number</Label>
                  <Input
                    id="lh-bank-acct-no"
                    placeholder="Account number"
                    {...register("bankAccountNumber")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lh-iban">IBAN</Label>
                  <Input
                    id="lh-iban"
                    placeholder="International Bank Account Number"
                    {...register("bankIBAN")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lh-swift">SWIFT / BIC</Label>
                  <Input
                    id="lh-swift"
                    placeholder="SWIFT / BIC code"
                    {...register("bankSWIFT")}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Form Actions */}
            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <Button type="button" variant="neutral" onClick={handleReset}>
                Reset
              </Button>
              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                {editingId ? "Save Changes" : "Create Letterhead"}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={
          deleteTarget
            ? `Delete letterhead for "${deleteTarget.Company?.name || "this company"}"? This action cannot be undone.`
            : ""
        }
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </AppShell>
  );
}
