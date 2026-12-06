import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import {
  Banknote,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Milk,
  ShoppingCart,
  Truck,
  UserRound,
  Users,
} from "lucide-react";
import { useState } from "react";

import { LogoMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";

// Client-only: the session lives in the browser, so the server cannot check it.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    return { userEmail: data.user.email ?? "" };
  },
  component: AppLayout,
});

const NAV = [
  { to: "/dashboard", label: "Painel", icon: LayoutDashboard },
  { to: "/produtos", label: "Produtos e estoque", icon: Milk },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/vendas", label: "Vendas", icon: ShoppingCart },
  { to: "/financeiro", label: "Contas a pagar e receber", icon: Banknote },
  { to: "/funcionarios", label: "Funcionários", icon: UserRound },
  { to: "/veiculos", label: "Frota e viagens", icon: Truck },
  { to: "/notas-fiscais", label: "Nota fiscal (MG)", icon: FileText },
] as const;

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const { userEmail } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 px-5 py-6">
        <LogoMark />
        <div className="min-w-0">
          <p className="font-display text-lg leading-tight font-semibold">Dutra Laticínios</p>
          <p className="text-xs text-sidebar-foreground/60">Gestão</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Principal">
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            {...(onNavigate ? { onClick: onNavigate } : {})}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground" }}
          >
            <item.icon className="size-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-4">
        <p className="truncate text-xs text-sidebar-foreground/60" title={userEmail}>
          {userEmail}
        </p>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="mt-2 flex items-center gap-2 text-sm font-medium text-sidebar-foreground/80 hover:text-sidebar-foreground"
        >
          <LogOut className="size-4" />
          Sair
        </button>
      </div>
    </div>
  );
}

function AppLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">
        <NavContent />
      </aside>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Abrir menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 border-0 p-0">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <NavContent onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <span className="font-display text-lg font-semibold">Dutra Laticínios</span>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <Outlet />
      </main>
    </div>
  );
}
