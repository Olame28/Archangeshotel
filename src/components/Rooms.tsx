"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useSiteData } from "@/context/SiteContext";

export function Rooms() {
  const { rooms, get } = useSiteData();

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
                {/* Image */}
                <Link
                  href="/reservation"
                  className="relative block aspect-[4/3] overflow-hidden rounded-2xl md:col-span-6"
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
                </Link>

                {/* Infos */}
                <div className="md:col-span-6">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-serif text-sm italic text-[var(--theme-primary)]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--theme-text)]/40">
                      {room.type}
                    </span>
                  </div>
                  <h3 className="display-serif mt-3 text-4xl font-light text-[var(--theme-text)] transition-colors duration-300 group-hover:text-[var(--theme-primary)] sm:text-5xl">
                    {room.name}
                  </h3>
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
                    <Link href="/reservation" className="btn btn-ghost !px-6 !py-3">
                      Réserver <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
