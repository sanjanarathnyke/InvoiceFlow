"use client";

import { Badge } from "@/components/ui/badge";
import { getStatusMeta } from "@/lib/invoice";
import { cn } from "@/lib/utils";

export function StatusBadge({
  status,
  className,
}: {
  status?: string | null;
  className?: string;
}) {
  const meta = getStatusMeta(status);
  return (
    <Badge
      className={cn("font-heading uppercase tracking-wide text-[11px]", meta.className, className)}
    >
      {meta.label}
    </Badge>
  );
}
