"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { parseISODateString, toISODateString } from "@/lib/invoice";
import { cn } from "@/lib/utils";

interface DatePickerFieldProps {
  id?: string;
  value?: string;
  onChange: (isoDate: string) => void;
  placeholder?: string;
  error?: boolean;
}

export function DatePickerField({
  id,
  value,
  onChange,
  placeholder = "Pick a date",
  error = false,
}: DatePickerFieldProps) {
  const [open, setOpen] = React.useState(false);
  const selected = parseISODateString(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="neutral"
            className={cn(
              "w-full justify-start text-left font-base shadow-none hover:translate-x-0 hover:translate-y-0",
              !selected && "text-foreground/50",
              error && "field-error"
            )}
          />
        }
      >
        <CalendarIcon className="mr-2 size-4 shrink-0" />
        {selected ? format(selected, "MMM d, yyyy") : placeholder}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 border-0 bg-transparent shadow-none" align="start">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(date) => {
            if (date) {
              onChange(toISODateString(date));
              setOpen(false);
            }
          }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}
