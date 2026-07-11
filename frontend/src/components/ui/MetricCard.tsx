import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";

export const MetricCard = ({
  label,
  value,
  icon: Icon,
  helper,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  helper?: string;
}) => (
  <Card className="relative overflow-hidden">
    <div className="absolute right-4 top-4 rounded-2xl bg-primary/10 p-3 text-primary">
      <Icon className="h-5 w-5" />
    </div>
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="mt-3 text-3xl font-extrabold tracking-tight">{value}</p>
    {helper ? <p className="mt-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">{helper}</p> : null}
  </Card>
);
