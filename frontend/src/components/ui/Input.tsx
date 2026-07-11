import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

export const Input = ({ label, error, className, ...props }: InputProps) => (
  <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
    {label ? <span>{label}</span> : null}
    <input
      className={cn(
        "h-12 rounded-2xl border border-border bg-background/60 px-4 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20",
        error && "border-danger focus:border-danger focus:ring-danger/20",
        className,
      )}
      {...props}
    />
    {error ? <span className="text-xs text-danger">{error}</span> : null}
  </label>
);
