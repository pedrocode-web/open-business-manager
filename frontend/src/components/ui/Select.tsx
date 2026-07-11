import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
};

export const Select = ({ label, error, className, children, ...props }: SelectProps) => (
  <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
    {label ? <span>{label}</span> : null}
    <select
      className={cn(
        "h-12 rounded-2xl border border-border bg-background/60 px-4 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20",
        error && "border-danger focus:border-danger focus:ring-danger/20",
        className,
      )}
      {...props}
    >
      {children}
    </select>
    {error ? <span className="text-xs text-danger">{error}</span> : null}
  </label>
);
