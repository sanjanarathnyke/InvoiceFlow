"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, FileSpreadsheet, FileText } from "lucide-react";
import { API } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const emptySubscribe = () => () => {};

const SECTIONS = [
  {
    number: "1",
    title: "Information We Collect",
    body: "When you register and use InvoiceFlow, the application stores: (a) your account details — full name, email address, and a bcrypt-hashed password; (b) your business and billing data — company profiles, tax numbers, letterhead branding and bank/IBAN details, customer contact details, product catalog items, invoices, and payment records; and (c) uploaded images such as company logos, banners, and customer avatars stored in the server uploads directory.",
  },
  {
    number: "2",
    title: "How Your Data Is Used",
    body: "All collected data is used strictly to operate core InvoiceFlow features: authenticating your session, populating your dashboard metrics, linking customers and products to invoices, applying your company letterhead, and tracking recorded payments.",
  },
  {
    number: "3",
    title: "Browser Storage & Cookies",
    body: "InvoiceFlow uses your browser's localStorage (specifically invoiceflow_token, invoiceflow_userId, and invoiceflow_userName) solely to keep you signed in via JSON Web Token (JWT). We do not use advertising cookies, cross-site tracking pixels, or third-party behavioral analytics.",
  },
  {
    number: "4",
    title: "Client-Side PDF Generation",
    body: "When you export an invoice as a PDF, the document is rendered directly inside your browser using html2pdf.js. Your invoice contents are not transmitted to any external third-party PDF generation service.",
  },
  {
    number: "5",
    title: "Data Sharing & Security",
    body: "InvoiceFlow does not sell, rent, or trade your personal or business billing records with third parties. Passwords are encrypted using bcrypt prior to database storage. Because this application is designed for self-hosted or local deployment, database and network security also depend on the environment where it is hosted.",
  },
  {
    number: "6",
    title: "Data Retention, Editing & Deletion",
    body: "You can view, update, or permanently delete your customers, products, companies, letterheads, payment records, and invoices at any time directly from the application interface. For full account removal or privacy inquiries, contact your InvoiceFlow instance administrator.",
  },
];

export default function PrivacyPage() {
  const isLoggedIn = React.useSyncExternalStore(
    emptySubscribe,
    () => Boolean(API.getToken()),
    () => false
  );

  const backHref = isLoggedIn ? "/dashboard" : "/login";
  const backLabel = isLoggedIn ? "Back to Dashboard" : "Back to Login";

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href={backHref} className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-base border-2 border-border bg-main">
              <FileSpreadsheet className="size-5 text-main-foreground" />
            </div>
            <span className="text-xl font-heading text-foreground">
              InvoiceFlow
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Button
              variant="neutral"
              size="sm"
              render={<Link href="/terms" />}
              nativeButton={false}
            >
              <FileText className="size-4" />
              Terms &amp; Conditions
            </Button>
            <Button
              size="sm"
              render={<Link href={backHref} />}
              nativeButton={false}
            >
              <ArrowLeft className="size-4" />
              {backLabel}
            </Button>
          </div>
        </div>

        {/* Main Document Card */}
        <Card>
          <CardHeader className="border-b-2 border-border pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge className="bg-[#7DF9FF] text-black font-heading">
                Privacy
              </Badge>
              <span className="text-xs font-base text-foreground/65">
                Last updated: December 2026
              </span>
            </div>
            <CardTitle className="mt-2 text-2xl sm:text-3xl">
              Privacy Policy
            </CardTitle>
            <p className="mt-1 text-sm font-base text-foreground/75">
              How InvoiceFlow collects, stores, and handles your account and
              invoicing information.
            </p>
          </CardHeader>

          <CardContent className="space-y-6 pt-2">
            {SECTIONS.map((section, idx) => (
              <div key={section.number} className="space-y-2">
                <h2 className="flex items-center gap-2.5 text-base font-heading text-foreground">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-base border-2 border-border bg-[#7DF9FF] text-xs font-heading text-black">
                    {section.number}
                  </span>
                  {section.title}
                </h2>
                <p className="text-sm leading-relaxed text-foreground/80">
                  {section.body}
                </p>
                {idx < SECTIONS.length - 1 && <Separator className="mt-5" />}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-foreground/65">
          <span>© {new Date().getFullYear()} InvoiceFlow.</span>
          <div className="flex items-center gap-4">
            <Link
              href="/terms"
              className="font-heading text-foreground underline underline-offset-4 hover:bg-main px-1"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/register"
              className="font-heading text-foreground underline underline-offset-4 hover:bg-main px-1"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
