"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowUpRight, X, Check, BedDouble, Maximize2 } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useSiteData } from "@/context/SiteContext";

const EASE = [0.22, 1, 0.36, 1] as const;

const TYPE_LABELS: Record<string, string> = {
  standard: "Chambre Standard",
  deluxe: "Chambre Deluxe",
  vip: "Suite VIP",
};

type RoomItem = {
  id: number;
  name: string;
  type: string;
  price: number;
  description?: string;
  image?: string;
  amenities?: string[];
};

export function Rooms() {
  const { rooms, get } = useSiteData();
  const [selected, setSelected] = useState<RoomItem | null>(null);

  return (
    <section id="chambres" className="relative scroll-mt-20 overflow-hidden bg-[var(--theme-bg)] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-16 flex flex-col gap-6 md:mb-24 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow text-[var(--theme-primary)]">
                {get("rooms.eyebrow", "Hébergement")}
              </span>
              <h2 className="display-serif mt-5 text-[clamp(2.5rem,6vw,4.5rem)] font-light leading-[1.02] text-[var(--theme-text)]">
                {get("rooms.title", "Chambres & Suites")}
              </h2>
            </div>
            <Link
              href="/reservation"
              className="link-underline inline-flex items-center gap-2 self-start text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--theme-text)]/60 transition hover:text-[var(--theme-primary)] md:self-auto"
            >
              Réserver un séjour <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <div className="border-t hairline">
          {rooms.map((room, i) => (
            <Reveal key={room.id} delay={i * 0.08}>
              <article
                className={`group grid gap-8 border-b hairline py-10 md:grid-cols-12 md:items-center md:gap-12 md:py-14 ${
                  i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
                }`}
              >
                {/* Image — ouvre la fiche */}
                <button
                  type="button"
                  onClick={() => setSelected(room)}
                  className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl text-left md:col-span-6"
                  aria-label={`Voir la fiche de ${room.name}`}
                >
                  {room.image && (
                    <Image
                      src={room.image}
                      alt={room.name}
                      fill
                      className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.05]"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[var(--theme-secondary)] opacity-0 shadow-lg backdrop-blur transition-all duration-500 group-hover:opacity-100">
                    <Maximize2 className="h-4 w-4" />
                  </span>
                </button>

                {/* Infos */}
                <div className="md:col-span-6">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-serif text-sm italic text-[var(--theme-primary)]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--theme-text)]/40">
                      {TYPE_LABELS[room.type] || room.type}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(room)}
                    className="mt-3 block text-left"
                  >
                    <h3 className="display-serif text-4xl font-light text-[var(--theme-text)] transition-colors duration-300 group-hover:text-[var(--theme-primary)] sm:text-5xl">
                      {room.name}
                    </h3>
                  </button>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--theme-text)]/60 sm:text-base">
                    {room.description}
                  </p>

                  {room.amenities.length > 0 && (
                    <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                      {room.amenities.slice(0, 5).map((a) => (
                        <li key={a} className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--theme-text)]/50">
                          <span className="h-1 w-1 rounded-full bg-[var(--gold)]" />
                          {a}
                        </li>
                      ))}
                      {room.amenities.length > 5 && (
                        <li className="text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--theme-primary)]">
                          +{room.amenities.length - 5} équipements
                        </li>
                      )}
                    </ul>
                  )}

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--theme-text)]/40">
                        À partir de
                      </span>
                      <span className="display-serif text-3xl text-[var(--theme-text)]">
                        ${room.price}
                        <span className="ml-1 text-sm italic text-[var(--theme-text)]/50">/ nuit</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelected(room)}
                        className="link-underline text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--theme-text)]/55 transition hover:text-[var(--theme-primary)]"
                      >
                        Détails
                      </button>
                      <Link href="/reservation" className="btn btn-ghost !px-6 !py-3">
                        Réserver <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* ── Fiche chambre ── */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 32, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="relative grid max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Fermer"
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/70"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative aspect-[4/3] md:aspect-auto md:min-h-full">
                {selected.image && (
                  <Image
                    src={selected.image}
                    alt={selected.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent md:bg-gradient-to-r" />
              </div>

              <div className="overflow-y-auto p-7 sm:p-9">
                <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--gold-muted)]">
                  {TYPE_LABELS[selected.type] || selected.type}
                </span>
                <h3 className="display-serif mt-3 text-4xl font-light text-[var(--theme-text)]">
                  {selected.name}
                </h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="display-serif text-4xl text-[var(--theme-text)]">${selected.price}</span>
                  <span className="text-sm italic text-[var(--theme-text)]/50">/ nuit</span>
                </div>
                <p className="mt-5 text-sm leading-relaxed text-[var(--theme-text)]/65">
                  {selected.description}
                </p>

                {selected.amenities && selected.amenities.length > 0 && (
                  <div className="mt-7">
                    <p className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--theme-text)]/45">
                      <BedDouble className="h-3.5 w-3.5" /> Équipements
                    </p>
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {selected.amenities.map((a) => (
                        <li key={a} className="flex items-center gap-2.5 text-sm text-[var(--theme-text)]/75">
                          <Check className="h-4 w-4 shrink-0 text-[var(--gold)]" strokeWidth={2.5} />
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <Link
                  href="/reservation"
                  onClick={() => setSelected(null)}
                  className="btn btn-solid mt-9 w-full"
                >
                  Réserver cette chambre <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="mt-4 text-center text-[10px] uppercase tracking-[0.2em] text-[var(--theme-text)]/35">
                  Annulation flexible · Petit-déjeuner inclus
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
