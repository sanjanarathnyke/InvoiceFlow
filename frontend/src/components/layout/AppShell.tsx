"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  Users,
  Package,
  Building2,
  Stamp,
  LogOut,
  FileSpreadsheet,
} from "lucide-react";
import { API } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Header } from "./Header";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefix?: boolean;
}

const MAIN_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Invoices", href: "/invoices", icon: FileText, matchPrefix: true },
  { label: "Payments", href: "/payments", icon: CreditCard },
];

const MANAGEMENT_NAV: NavItem[] = [
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Products", href: "/products", icon: Package },
  { label: "Company", href: "/companies", icon: Building2 },
  { label: "Letterhead", href: "/letterhead", icon: Stamp },
];

function SidebarContent({
  userName,
  onNavigate,
  onLogout,
}: {
  userName: string;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const pathname = usePathname();

  const renderGroup = (heading: string | null, items: NavItem[]) => (
    <div className="space-y-1.5">
      {heading && (
        <p className="px-3 text-[11px] font-heading uppercase tracking-wider text-foreground/60">
          {heading}
        </p>
      )}
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.matchPrefix
          ? pathname === item.href || pathname.startsWith(`${item.href}/`)
          : pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-base border-2 px-3 py-2.5 text-sm font-heading transition-all",
              active
                ? "border-border bg-main text-main-foreground"
                : "border-transparent text-foreground hover:border-border hover:bg-secondary-background"
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b-2 border-border px-5 py-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main">
          <FileSpreadsheet className="size-5 text-main-foreground" />
        </div>
        <div className="min-w-0">
          <span className="block truncate text-base font-heading leading-none text-foreground">
            InvoiceFlow
          </span>
          <span className="mt-1 block text-xs font-base text-foreground/70">
            Billing &amp; Invoicing
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Sidebar navigation">
        {renderGroup(null, MAIN_NAV)}
        {renderGroup("Management", MANAGEMENT_NAV)}
      </nav>

      {/* User Footer */}
      <div className="border-t-2 border-border p-3 space-y-2">
        <div className="flex items-center gap-3 rounded-base border-2 border-border bg-secondary-background p-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-sm font-heading text-main-foreground">
            {(userName || "U")[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-heading text-foreground">
              {userName}
            </p>
            <p className="text-xs font-base text-foreground/65">Administrator</p>
          </div>
          <Button
            type="button"
            variant="neutral"
            size="icon-xs"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="size-3.5" />
          </Button>
        </div>
        <div className="flex items-center justify-center gap-3 text-[11px] font-heading text-foreground/65">
          <Link
            href="/terms"
            onClick={onNavigate}
            className="hover:text-foreground hover:underline underline-offset-4"
          >
            Terms
          </Link>
          <span>·</span>
          <Link
            href="/privacy"
            onClick={onNavigate}
            className="hover:text-foreground hover:underline underline-offset-4"
          >
            Privacy
          </Link>
        </div>
      </div>
    </div>
  );
}

interface AppShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

const emptySubscribe = () => () => {};

export function AppShell({ title, subtitle, actions, children }: AppShellProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const token = hydrated ? API.getToken() : null;
  const userName = hydrated ? API.getUserName() : "User";

  React.useEffect(() => {
    if (hydrated && !token) {
      router.replace("/login");
    }
  }, [hydrated, token, router]);

  const handleLogout = () => {
    API.clearSession();
    router.replace("/login");
  };

  if (!hydrated || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="rounded-base border-2 border-border bg-background px-6 py-4 font-heading">
          Loading InvoiceFlow…
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-64 border-r-2 border-border bg-background lg:block">
        <SidebarContent userName={userName} onLogout={handleLogout} />
      </aside>

      {/* Mobile Sidebar Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <SidebarContent
            userName={userName}
            onNavigate={() => setMobileOpen(false)}
            onLogout={handleLogout}
          />
        </SheetContent>
      </Sheet>

      {/* Main Column */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64 print:pl-0">
        <Header
          title={title}
          subtitle={subtitle}
          actions={actions}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1100px] flex-1 p-4 sm:p-6 print:max-w-none print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
