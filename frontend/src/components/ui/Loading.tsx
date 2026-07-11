import { LoaderCircle } from "lucide-react";

export const Loading = ({ text = "Carregando dados..." }: { text?: string }) => (
  <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-border/80 bg-card/50 p-8 text-center">
    <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
    <p className="text-sm text-muted-foreground">{text}</p>
  </div>
);
