import { cn } from "@/lib/utils";

export const Table = ({
  headers,
  children,
  mobileCards,
}: {
  headers: string[];
  children: React.ReactNode;
  mobileCards?: React.ReactNode;
}) => (
  <>
    <div className="hidden overflow-x-auto md:block">
      <table className="min-w-full text-left">
        <thead>
          <tr className="border-b border-border/80 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={cn("[&_tr:last-child]:border-b-0", "[&_tr]:border-b [&_tr]:border-border/60")}>{children}</tbody>
      </table>
    </div>
    <div className="space-y-3 md:hidden">{mobileCards}</div>
  </>
);
