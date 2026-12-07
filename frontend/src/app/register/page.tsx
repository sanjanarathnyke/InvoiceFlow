"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FileSpreadsheet, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { API } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

const registerSchema = z.object({
  name: z.string().trim().min(1, "Full name is required."),
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters."),
  acceptTerms: z
    .boolean()
    .refine(
      (val) => val === true,
      "Please accept the Terms & Conditions and Privacy Policy."
    ),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (API.getToken()) {
      router.replace("/dashboard");
    }
  }, [router]);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", acceptTerms: false },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await API.register(values.name, values.email, values.password);
      toast.success("Account created! Redirecting to login…");
      setTimeout(() => router.push("/login"), 1000);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/login"
            className="mb-4 flex size-16 items-center justify-center rounded-base border-2 border-border bg-main transition-colors hover:bg-[#f5ce38]"
          >
            <FileSpreadsheet className="size-8 text-main-foreground" />
          </Link>
          <h1 className="text-3xl font-heading text-foreground">Get started</h1>
          <p className="mt-1 text-sm font-base text-foreground/75">
            Create your InvoiceFlow account
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Create account</CardTitle>
            <CardDescription>
              Start creating and managing professional invoices
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              {serverError && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertTitle>Registration failed</AlertTitle>
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Smith"
                  autoComplete="name"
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
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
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
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                  aria-invalid={!!errors.password}
                  className={cn(errors.password && "field-error")}
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-xs font-heading text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-start gap-2.5">
                  <Controller
                    control={control}
                    name="acceptTerms"
                    render={({ field }) => (
                      <Checkbox
                        id="acceptTerms"
                        checked={field.value}
                        onCheckedChange={(checked) =>
                          field.onChange(Boolean(checked))
                        }
                        aria-invalid={!!errors.acceptTerms}
                        className="mt-0.5"
                      />
                    )}
                  />
                  <label
                    htmlFor="acceptTerms"
                    className="cursor-pointer text-xs leading-relaxed text-foreground/80"
                  >
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      className="font-heading text-foreground underline underline-offset-4 hover:bg-main px-0.5"
                    >
                      Terms &amp; Conditions
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      className="font-heading text-foreground underline underline-offset-4 hover:bg-main px-0.5"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </label>
                </div>
                {errors.acceptTerms && (
                  <p className="text-xs font-heading text-red-600">
                    {errors.acceptTerms.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                {isSubmitting ? "Creating Account…" : "Create Account"}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center border-t-2 border-border pt-4">
            <p className="text-sm font-base text-foreground/80">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-heading text-foreground underline underline-offset-4 hover:bg-main px-1"
              >
                Sign in →
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
