"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, LogOut, Menu, X, ArrowUpRight, type LucideIcon } from "lucide-react";

export type DashNavItem = {
  id: string;
  label: string;
  desc?: string;
  icon: LucideIcon;
};

type Props = {
  brand: string;
  subtitle: string;
  nav: DashNavItem[];
  groups?: { title: string; ids: string[] }[];
  active: string;
  onNavigate: (id: string) => void;
  onLogout: () => void;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export function DashboardShell({
  brand,
  subtitle,
  nav,
  groups,
  active,
  onNavigate,
  onLogout,
  title,
  description,
  actions,
  children,
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navButton = (item: DashNavItem, compact = false) => {
    const Icon = item.icon;
    const isActive = active === item.id;
    return (
      <button
        key={item.id}
        onClick={() => {
          onNavigate(item.id);
          setMobileOpen(false);
        }}
        className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all ${
          compact ? "py-2" : ""
        } ${
          isActive
            ? "bg-[var(--gold)]/15 text-[var(--gold-light)]"
            : "text-white/55 hover:bg-white/5 hover:text-white"
        }`}
      >
        <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? "text-[var(--gold)]" : "text-white/40 group-hover:text-white/70"}`} />
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm font-semibold ${isActive ? "text-white" : ""}`}>{item.label}</span>
          {!compact && item.desc && (
            <span className={`block truncate text-[10px] ${isActive ? "text-white/50" : "text-white/30"}`}>
              {item.desc}
            </span>
          )}
        </span>
        {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Marque */}
      <div className="border-b border-white/10 px-6 py-6">
        <p className="font-serif text-2xl font-light text-white">{brand}</p>
        <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.3em] text-[var(--gold-light)]">{subtitle}</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
        {groups
          ? groups.map((g) => (
              <div key={g.title} className="mb-5">
                <p className="mb-2 px-3.5 text-[9px] font-bold uppercase tracking-[0.25em] text-white/30">{g.title}</p>
                <div className="space-y-0.5">{g.ids.map((id) => navButton(nav.find((n) => n.id === id)!, false))}</div>
              </div>
            ))
          : nav.map((item) => navButton(item, false))}
      </nav>

      {/* Bas de sidebar */}
      <div className="space-y-1 border-t border-white/10 px-4 py-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/55 transition hover:bg-white/5 hover:text-white"
        >
          <Eye className="h-[18px] w-[18px] text-white/40" />
          Voir le site
          <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-white/30" />
        </a>
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-400/80 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text)]">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-[var(--theme-secondary)] lg:block">
        {sidebarContent}
      </aside>

      {/* Sidebar mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-[var(--theme-secondary)] lg:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Fermer le menu"
                className="absolute right-3 top-4 rounded-lg p-2 text-white/60 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Contenu */}
      <div className="lg:pl-72">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-[var(--theme-text)]/10 bg-[var(--theme-bg)]/85 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3.5 sm:px-6 lg:px-10">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
              className="rounded-xl border border-[var(--theme-text)]/15 p-2 text-[var(--theme-text)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-serif text-xl font-medium sm:text-2xl">{title}</h1>
              {description && <p className="hidden truncate text-[11px] uppercase tracking-[0.18em] text-[var(--theme-text)]/45 sm:block">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
