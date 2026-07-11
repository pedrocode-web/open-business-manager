import { Inbox } from "lucide-react";
import { Button } from "./Button";

export const EmptyState = ({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) => (
  <div className="surface flex min-h-[240px] flex-col items-center justify-center p-8 text-center">
    <div className="mb-4 rounded-2xl bg-primary/10 p-4 text-primary">
      <Inbox className="h-6 w-6" />
    </div>
    <h3 className="text-lg font-bold">{title}</h3>
    <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
    {actionLabel && onAction ? (
      <Button className="mt-6" onClick={onAction}>
        {actionLabel}
      </Button>
    ) : null}
  </div>
);
