"use client";

import { Share2, Camera, Mail, MapPin, Phone, Globe, MessageCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { site, logoPath } from "@/lib/site";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteContext";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();
  const { get } = useSiteData();

  const navLinks = [
    { href: "/", label: t("nav.home") },
    { href: "/reservation", label: t("nav.reservation") },
    { href: "/#chambres", label: t("nav.rooms") },
    { href: "/#restaurant", label: t("nav.restaurant") },
    { href: "/#salles", label: t("nav.halls") },
    { href: "/#evenements", label: t("nav.events") },
    { href: "/#galerie", label: t("nav.gallery") },
    { href: "/#lac-kivu", label: t("nav.lake") },
    { href: "/#services", label: t("nav.services") },
  ];

  return (
    <footer id="contact" className="relative scroll-mt-20 overflow-hidden bg-[var(--theme-secondary)] text-white">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-20 sm:px-8 sm:pt-28">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr_1.4fr]">
          {/* Marque */}
          <div>
            <Link href="/" className="flex items-center gap-4">
              <div className="relative h-14 w-14 overflow-hidden rounded-full border border-[var(--gold)]/40">
                <Image src={logoPath} alt={`${site.name} — logo`} fill className="object-contain p-1" />
              </div>
              <div className="leading-tight">
                <span className="display-serif block text-3xl font-light">{site.shortName}</span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.35em] text-[var(--gold-light)]">
                  {site.tagline}
                </span>
              </div>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/55">
              {get("footer.desc", "Archanges Hôtel — votre destination de luxe au bord du lac Kivu, Minova, Sud-Kivu.")}
            </p>
            <div className="mt-8 flex gap-3">
              {[
                { href: site.social.facebook, icon: Share2, label: "Facebook" },
                { href: site.social.instagram, icon: Camera, label: "Instagram" },
                { href: site.social.whatsapp, icon: MessageCircle, label: "WhatsApp" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition-all duration-300 hover:border-[var(--gold)] hover:bg-[var(--gold)] hover:text-[var(--theme-secondary)]"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer">
            <h3 className="eyebrow text-[var(--gold-light)]">Navigation</h3>
            <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-3">
              {navLinks.map((l) => (
                <li key={l.href + l.label}>
                  <Link
                    href={l.href}
                    className="link-underline text-sm text-white/65 transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="eyebrow text-[var(--gold-light)]">Contact</h3>
            <ul className="mt-7 space-y-4 text-sm text-white/65">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold)]" />
                <span>{site.address}</span>
              </li>
              {site.phones.map((p, i) => (
                <li key={p} className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[var(--gold)]" />
                  <a href={`tel:${site.phonesRaw[i]}`} className="transition-colors hover:text-white">
                    {p}
                  </a>
                </li>
              ))}
              <li className="flex items-center gap-3">
                <Globe className="h-4 w-4 shrink-0 text-[var(--gold)]" />
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  archangeshotel.com
                </a>
              </li>
            </ul>

            <div className="mt-7 space-y-3 border-t border-white/10 pt-6">
              {site.suggestedEmails.map((row) => (
                <a
                  key={row.address}
                  href={`mailto:${row.address}`}
                  className="group flex items-center gap-3 text-sm text-white/55 transition-colors hover:text-[var(--gold-light)]"
                >
                  <Mail className="h-3.5 w-3.5 text-[var(--gold)]/70" />
                  <span>
                    <span className="mr-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35 group-hover:text-[var(--gold)]/70">
                      {row.role}
                    </span>
                    {row.address}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Grand wordmark */}
        <div className="pointer-events-none mt-16 select-none overflow-hidden sm:mt-24">
          <p className="display-serif whitespace-nowrap text-center text-[clamp(3rem,11vw,10rem)] font-light leading-none tracking-tight text-white/[0.07]">
            Archanges
          </p>
        </div>

        {/* Barre basse */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-[11px] uppercase tracking-[0.2em] text-white/35 sm:flex-row">
          <p>
            © {currentYear} {site.name}. {t("footer.rights")}
          </p>
          <p>
            {t("footer.dev")}{" "}
            <a
              href="https://wa.me/243980161910"
              className="font-semibold text-[var(--gold)]/80 transition-colors hover:text-[var(--gold-light)]"
            >
              @dieumedev.28
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
