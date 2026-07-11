import { Menu, X } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { navigationItems } from "@/utils/constants";
import { cn } from "@/lib/utils";

export const MobileMenu = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-2xl border border-border/70 bg-card/80 p-3 text-muted-foreground xl:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 bg-slate-950/60 xl:hidden">
          <div className="surface absolute right-0 top-0 h-full w-[88%] max-w-sm rounded-none rounded-l-[32px] p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Open Business Manager</p>
                <h2 className="text-lg font-extrabold">Menu</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-muted/60">
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="space-y-2">
              {navigationItems
                .filter((item) => (user ? item.roles.includes(user.role) : false))
                .map((item) => (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted/70 hover:text-foreground",
                        isActive && "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground",
                      )
                    }
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </NavLink>
                ))}
            </nav>

            <button
              type="button"
              onClick={logout}
              className="mt-8 rounded-2xl bg-danger/10 px-4 py-3 text-sm font-semibold text-danger"
            >
              Encerrar sessao
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
};
