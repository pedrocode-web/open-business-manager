import { cn } from "@/lib/utils";

export const Badge = ({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "success" | "warning" | "danger" | "info";
}) => {
  const styles = {
    default: "bg-muted text-foreground",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-danger/15 text-danger",
    info: "bg-primary/15 text-primary",
  };

  return <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", styles[tone])}>{children}</span>;
};
