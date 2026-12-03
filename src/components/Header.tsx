"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Globe, ArrowUpRight } from "lucide-react";
import { logoPath, site } from "@/lib/site";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteContext";

type NavItem = { href: string; label: string; scrollTop?: true };

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const { lang, setLang, t } = useLanguage();
  const { get } = useSiteData();
  const siteName = get("site.name", "Archanges Hôtel");
  const subtitle = get("site.subtitle", "Hôtel · Minova");

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const nav: NavItem[] = [
    { href: "/#galerie", label: t("nav.gallery") },
    { href: "/#chambres", label: t("nav.rooms") },
    { href: "/#restaurant", label: t("nav.restaurant") },
    { href: "/#evenements", label: t("nav.events") },
    { href: "/#lac-kivu", label: t("nav.lake") },
    { href: "/#services", label: t("nav.services") },
    { href: "/#contact", label: t("nav.contact") },
  ];

  // Scroll-spy : surligne la section visible dans la barre de navigation
  useEffect(() => {
    if (pathname !== "/") return;
    const ids = nav.map((n) => n.href.split("#")[1]).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: "-35% 0px -60% 0px", threshold: 0 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    setOpen(false);
    if (item.href.startsWith("/#") && pathname === "/") {
      e.preventDefault();
      scrollToId(item.href.slice(2));
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-all duration-500 sm:px-5 sm:pt-4 ${
          isScrolled ? "" : "pt-5 sm:pt-6"
        }`}
      >
        <div className="glass-dark mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full py-2 pl-3 pr-2 shadow-2xl shadow-black/30 transition-all duration-500 sm:gap-3 sm:py-2.5 sm:pl-5 sm:pr-3">
          <Link
            href="/"
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="flex min-w-0 items-center gap-2.5 sm:gap-3"
          >
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full sm:h-10 sm:w-10">
              <Image src={logoPath} alt={`${siteName} — logo`} fill className="object-contain" priority />
            </div>
            <div className="hidden min-w-0 leading-tight sm:block">
              <span className="block truncate font-serif text-lg font-medium tracking-wide text-white">
                {siteName}
              </span>
              <span className="block text-[8px] font-semibold uppercase tracking-[0.3em] text-[var(--gold-light)]">
                {subtitle}
              </span>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === "fr" ? "en" : "fr")}
              aria-label="Changer de langue"
              className="flex items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white/80 transition hover:border-white/50 hover:text-white sm:px-3"
            >
              <Globe className="h-3.5 w-3.5" />
              {lang === "fr" ? "EN" : "FR"}
            </button>
            <Link
              href="/reservation"
              className="btn btn-solid hidden !px-4 !py-2 text-[10px] !tracking-[0.18em] md:inline-flex xl:!px-5 xl:!py-2.5"
            >
              {t("hero.book")}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              onClick={() => setOpen((v) => !v)}
              className="rounded-full p-2 text-white transition hover:bg-white/10 lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Barre des sections — toujours visible, scroll horizontal sur mobile */}
        <nav
          aria-label="Sections du site"
          className="glass-dark no-scrollbar mx-auto mt-2 flex max-w-6xl items-center gap-1 overflow-x-auto rounded-full px-2 py-1.5 shadow-xl shadow-black/20 sm:gap-1.5 sm:px-3"
        >
          {nav.map((item) => {
            const sectionId = item.href.split("#")[1];
            const isActive = pathname === "/" && activeSection === sectionId;
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={(e) => {
                  handleNavClick(e, item);
                  setOpen(false);
                }}
                aria-current={isActive ? "true" : undefined}
                className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors sm:px-4 sm:text-[11px] ${
                  isActive
                    ? "bg-[var(--gold)]/20 text-[var(--gold-light)]"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="h-1 w-1 rounded-full bg-[var(--gold)]" />
                )}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Menu mobile plein écran */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-40 flex flex-col bg-[var(--theme-secondary)] pt-28"
          >
            <nav className="flex flex-1 flex-col justify-center gap-1 overflow-y-auto px-8">
              {[{ href: "/", label: t("nav.home") }, ...nav].map((item, i) => {
                const sectionId = item.href.split("#")[1];
                const isActive = pathname === "/" && sectionId && activeSection === sectionId;
                return (
                <motion.div
                  key={item.href + item.label}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={item.href}
                    onClick={(e) => {
                      if (item.href === "/" && pathname === "/") {
                        e.preventDefault();
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      } else {
                        handleNavClick(e, item);
                      }
                      setOpen(false);
                    }}
                    className="group flex items-baseline gap-4 border-b border-white/10 py-4"
                  >
                    <span className={`font-serif text-4xl font-light transition-colors ${isActive ? "text-[var(--gold-light)]" : "text-white/90 group-hover:text-[var(--gold-light)]"}`}>
                      {item.label}
                    </span>
                    <ArrowUpRight className={`ml-auto h-5 w-5 text-[var(--gold)] transition-opacity ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`} />
                  </Link>
                </motion.div>
                );
              })}
            </nav>
            <div className="space-y-4 px-8 pb-10">
              <Link href="/reservation" onClick={() => setOpen(false)} className="btn btn-light w-full">
                {t("hero.book")}
              </Link>
              <div className="flex items-center justify-center gap-6 border-t border-white/10 pt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
                {site.phones.slice(0, 2).map((p) => (
                  <a
                    key={p}
                    href={`tel:${p.replace(/\s/g, "")}`}
                    className="transition-colors hover:text-[var(--gold-light)]"
                  >
                    {p}
                  </a>
                ))}
                <a
                  href={site.social.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[var(--gold-light)]"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
