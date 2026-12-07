"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group print:hidden"
      icons={{
        success: <CircleCheckIcon className="size-4 shrink-0" />,
        info: <InfoIcon className="size-4 shrink-0" />,
        warning: <TriangleAlertIcon className="size-4 shrink-0" />,
        error: <OctagonXIcon className="size-4 shrink-0" />,
        loading: <Loader2Icon className="size-4 shrink-0 animate-spin" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "bg-secondary-background text-foreground border-2 border-border rounded-base px-4 py-3 flex items-center gap-3 text-sm font-heading w-full max-w-sm",
          title: "font-heading text-sm text-foreground",
          description: "font-base text-xs text-foreground/80",
          success: "!bg-[#86EFAC] !text-black",
          error: "!bg-[#FCA5A5] !text-black",
          warning: "!bg-main !text-black",
          info: "!bg-[#BAE6FD] !text-black",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
