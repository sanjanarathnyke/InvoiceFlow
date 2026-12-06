"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, FileSpreadsheet, Loader2, AlertCircle } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (API.getToken()) {
      router.replace("/dashboard");
    }
  }, [router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await API.login(values.email, values.password);
      router.push("/dashboard");
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Invalid credentials. Please try again."
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Brand */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex size-16 items-center justify-center rounded-base border-2 border-border bg-main">
            <FileSpreadsheet className="size-8 text-main-foreground" />
          </div>
          <h1 className="text-3xl font-heading text-foreground">InvoiceFlow</h1>
          <p className="mt-1 text-sm font-base text-foreground/75">
            Professional invoice &amp; billing platform
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Welcome back</CardTitle>
            <CardDescription>
              Sign in to your account to continue
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              {serverError && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertTitle>Sign in failed</AlertTitle>
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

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
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    aria-invalid={!!errors.password}
                    className={cn("pr-11", errors.password && "field-error")}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-base p-1 text-foreground/70 hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs font-heading text-red-600">
                    {errors.password.message}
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
                {isSubmitting ? "Signing In…" : "Sign In"}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center border-t-2 border-border pt-4">
            <p className="text-sm font-base text-foreground/80">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-heading text-foreground underline underline-offset-4 hover:bg-main px-1"
              >
                Create one →
              </Link>
            </p>
          </CardFooter>
        </Card>

        <div className="space-y-1.5 text-center text-xs font-base text-foreground/65">
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/terms"
              className="font-heading text-foreground/80 underline underline-offset-4 hover:bg-main hover:text-foreground px-1"
            >
              Terms &amp; Conditions
            </Link>
            <span>·</span>
            <Link
              href="/privacy"
              className="font-heading text-foreground/80 underline underline-offset-4 hover:bg-main hover:text-foreground px-1"
            >
              Privacy Policy
            </Link>
          </div>
          <p>© {new Date().getFullYear()} InvoiceFlow. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
