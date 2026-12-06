"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-base border-2 border-dashed border-border bg-secondary-background px-6 py-14 text-center",
        className
      )}
    >
      <div className="mb-4 flex size-14 items-center justify-center rounded-base border-2 border-border bg-main text-main-foreground">
        {icon}
      </div>
      <h3 className="text-base font-heading text-foreground">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm font-base text-foreground/75">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
