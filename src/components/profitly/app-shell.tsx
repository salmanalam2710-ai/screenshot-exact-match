import { Link, useRouterState } from "@tanstack/react-router";
import { Boxes, Calculator, CreditCard, Heart, Home, ScanLine, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

const PRIMARY = [
  { to: "/", label: "Home", icon: Home },
  { to: "/scan", label: "Scan", icon: ScanLine },
  { to: "/watchlist", label: "Watchlist", icon: Heart },
  { to: "/inventory", label: "Inventory", icon: Boxes },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

const SECONDARY = [
  { to: "/calculator", label: "Calculator", icon: Calculator },
  { to: "/pricing", label: "Plans", icon: CreditCard },
] as const;

function isActive(pathname: string, to: string) {
  if (to === "/") return pathname === "/" || pathname.startsWith("/search") || pathname.startsWith("/product");
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-dvh bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar px-4 py-6 md:flex">
        <Link to="/" className="mb-8 px-2" aria-label="Profitly home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {PRIMARY.map((item) => (
            <SideLink key={item.to} {...item} active={isActive(pathname, item.to)} />
          ))}
          <div className="my-3 h-px bg-sidebar-border" />
          {SECONDARY.map((item) => (
            <SideLink key={item.to} {...item} active={isActive(pathname, item.to)} />
          ))}
        </nav>
        <div className="mt-auto rounded-xl border border-sidebar-border bg-surface p-3 text-xs text-muted-foreground">
          <p className="font-semibold text-foreground">Data sources</p>
          <p className="mt-1 leading-relaxed">
            Search shows live eBay asking prices. Demo catalogue prices and sold-price estimates are fictional.
          </p>
          <p className="mt-1 leading-relaxed">
            Vinted and Facebook searches open their websites; their listings and prices aren’t shown here.
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur md:hidden">
        <Link to="/" aria-label="Profitly home">
          <Logo />
        </Link>
        <Link
          to="/calculator"
          className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label="Profit calculator"
        >
          <Calculator className="size-5" />
        </Link>
      </header>

      <main className="pb-28 md:pb-12 md:pl-60">
        <div className="mx-auto w-full max-w-5xl px-4 pt-5 md:px-8 md:pt-10">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav
        aria-label="Main"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur md:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {PRIMARY.map(({ to, label, icon: Icon }) => {
            const active = isActive(pathname, to);
            const scan = to === "/scan";
            return (
              <li key={to}>
                <Link
                  to={to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
                    active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex items-center justify-center rounded-full transition-colors",
                      "size-8",
                      scan && "bg-primary text-primary-foreground",
                      scan && active && "shadow-glow",
                    )}
                  >
                    <Icon className={scan ? "size-[18px]" : "size-[22px]"} strokeWidth={active ? 2.4 : 2} />
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function SideLink({
  to,
  label,
  icon: Icon,
  active,
}: {
  to: string;
  label: string;
  icon: typeof Home;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
      )}
    >
      <Icon className={cn("size-[18px]", active && "text-primary")} />
      {label}
      {active && <span className="ml-auto size-1.5 rounded-full bg-primary" />}
    </Link>
  );
}
