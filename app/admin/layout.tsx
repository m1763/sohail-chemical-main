"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Package,
  Settings,
  Tag,
  Users,
  X,
} from "lucide-react";
import { SessionProvider, signOut, useSession } from "next-auth/react";
import Logo from "@/components/site/Logo";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/quotes", label: "Quote Requests", icon: ClipboardList },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Tag },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/social-links", label: "Social Links", icon: Link2 },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider refetchOnWindowFocus={false} refetchInterval={0}>
      <AdminShell>{children}</AdminShell>
    </SessionProvider>
  );
}

function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push("/admin-login");
  };

  const initials =
    session?.user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "AD";

  const navItems = (onNavigate?: () => void) =>
    LINKS.map((l) => {
      const active = isActive(l.href, l.exact);
      return (
        <Link
          key={l.href}
          href={l.href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-[13px] font-medium transition-colors ${
            active
              ? "bg-sidebar-accent text-white"
              : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-white"
          }`}
        >
          <l.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          {l.label}
        </Link>
      );
    });

  return (
    <div className="flex min-h-screen bg-background font-body">
      {/* ── Desktop sidebar ── */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-60 shrink-0 flex-col bg-sidebar lg:flex">
        <div className="flex h-[68px] shrink-0 items-center border-b border-sidebar-border px-4">
          <Logo variant="dark" size="sm" showText={false} href="/admin" />
          <div className="ml-3 min-w-0">
            <div className="truncate font-display text-[13px] font-bold text-white">
              Sohail Chemical
            </div>
            <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-secondary">
              Admin
            </div>
          </div>
        </div>

        <nav
          aria-label="Admin"
          className="scrollbar-hide flex-1 space-y-1 overflow-y-auto p-3"
        >
          <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-sidebar-foreground/45">
            Management
          </div>
          {navItems()}
        </nav>

        <div className="shrink-0 space-y-1 border-t border-sidebar-border p-3">
          {session?.user && (
            <div className="mb-2 flex items-center gap-3 rounded-md bg-sidebar-accent/60 px-3 py-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary text-[11px] font-bold text-white">
                {initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium text-white">
                  {session.user.name}
                </span>
                <span className="block truncate text-[10px] uppercase tracking-[0.14em] text-secondary">
                  {(session.user as any).role ?? "Admin"}
                </span>
              </span>
            </div>
          )}
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-md px-3 py-2 text-[12px] font-medium text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent/60 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Exit to site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[12px] font-medium text-sidebar-foreground/60 transition-colors hover:bg-destructive hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Mobile header ── */}
      <div className="fixed inset-x-0 top-0 z-40 lg:hidden">
        <header className="flex h-14 items-center justify-between border-b border-sidebar-border bg-sidebar px-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Logo variant="dark" size="sm" showText={false} href={null} />
            <span className="font-display text-[13px] font-bold text-white">
              Admin
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="rounded-md p-2 text-white/80 transition-colors hover:bg-white/10"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="max-h-[calc(100vh-3.5rem)] space-y-1 overflow-y-auto border-b border-sidebar-border bg-sidebar px-3 py-3">
            {navItems(() => setMobileOpen(false))}
            <div className="space-y-1 border-t border-sidebar-border pt-2">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-[12px] font-medium text-sidebar-foreground/60"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Exit to site
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[12px] font-medium text-sidebar-foreground/60 transition-colors hover:bg-destructive hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Main ── */}
      <div className="flex min-w-0 flex-1 flex-col lg:ml-60">
        <div className="sticky top-0 z-30 hidden h-[68px] items-center justify-between border-b border-border bg-white px-8 lg:flex">
          <h1 className="font-display text-lg font-bold text-primary">
            {LINKS.find((l) => isActive(l.href, l.exact))?.label ?? "Admin"}
          </h1>
          {session?.user && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-[13px] font-medium text-foreground">
                  {session.user.name}
                </p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-secondary">
                  {(session.user as any).role ?? "Admin"}
                </p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-[12px] font-bold text-white">
                {initials}
              </span>
            </div>
          )}
        </div>

        <main className="mt-14 flex-1 p-5 lg:mt-0 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
