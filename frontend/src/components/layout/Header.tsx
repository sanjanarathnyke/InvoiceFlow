"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  onOpenMobileMenu?: () => void;
}

export function Header({
  title,
  subtitle,
  actions,
  onOpenMobileMenu,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-4 border-b-2 border-border bg-background px-4 py-3.5 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {onOpenMobileMenu && (
          <Button
            type="button"
            variant="neutral"
            size="icon-sm"
            className="lg:hidden shrink-0"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu className="size-4" />
          </Button>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-lg font-heading text-foreground sm:text-xl">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-xs font-base text-foreground/70">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </header>
  );
}
