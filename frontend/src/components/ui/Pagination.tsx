import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";

export const Pagination = ({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) => (
  <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-4">
    <p className="text-sm text-muted-foreground">
      Pagina {page} de {Math.max(totalPages, 1)}
    </p>
    <div className="flex items-center gap-2">
      <Button variant="ghost" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Button variant="ghost" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  </div>
);
