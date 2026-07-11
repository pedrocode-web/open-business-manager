import { Card } from "@/components/ui/Card";

export const ChartCard = ({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) => (
  <Card className="h-full">
    <div className="mb-5">
      <h3 className="text-lg font-bold">{title}</h3>
      {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    </div>
    <div className="h-[280px]">{children}</div>
  </Card>
);
