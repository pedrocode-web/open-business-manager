import { Bell, Search } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { useAuth } from "@/hooks/useAuth";

export const Header = () => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 mb-6 flex items-center justify-between gap-4 rounded-[28px] border border-border/70 bg-card/80 px-4 py-3 shadow-soft backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        <MobileMenu />
        <div className="hidden items-center gap-3 rounded-2xl border border-border/70 bg-background/70 px-4 py-3 text-sm text-muted-foreground md:flex">
          <Search className="h-4 w-4" />
          Buscar modulo, cliente ou pedido...
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" className="rounded-2xl border border-border/70 bg-card/80 p-3 text-muted-foreground transition hover:text-foreground">
          <Bell className="h-5 w-5" />
        </button>
        <ThemeToggle />
        <div className="hidden text-right md:block">
          <p className="text-sm font-bold">{user?.name}</p>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{user?.role}</p>
        </div>
      </div>
    </header>
  );
};
