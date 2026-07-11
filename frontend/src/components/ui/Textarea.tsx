import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
};

export const Textarea = ({ label, error, className, ...props }: TextareaProps) => (
  <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
    {label ? <span>{label}</span> : null}
    <textarea
      className={cn(
        "min-h-[120px] rounded-2xl border border-border bg-background/60 px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20",
        error && "border-danger focus:border-danger focus:ring-danger/20",
        className,
      )}
      {...props}
    />
    {error ? <span className="text-xs text-danger">{error}</span> : null}
  </label>
);
