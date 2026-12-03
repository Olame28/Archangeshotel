"use client";

import { Sailboat, Waves, Anchor, Compass, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { useSiteData } from "@/context/SiteContext";

const DEFAULT_FEATURES = [
  { icon: Waves, text: "Vitesse et confort" },
  { icon: Anchor, text: "Équipement de sécurité" },
  { icon: Compass, text: "Guides expérimentés" },
  { icon: Sailboat, text: "Vues panoramiques" },
];

export function Excursion() {
  const { images, get } = useSiteData();
  const excursionImg = images.find((i) => i.category === "excursion")?.url || "/images/canon-rapide.jpg";
  const featuresRaw = get("excursion.features", "");
  const featureTexts = featuresRaw ? featuresRaw.split(",").map((s) => s.trim()) : DEFAULT_FEATURES.map((f) => f.text);

  return (
    <section id="excursion" className="relative scroll-mt-20 overflow-hidden bg-[var(--theme-bg)] py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <div className="relative order-2 lg:order-1">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
              <Image src={excursionImg} alt="Canon rapide sur le lac Kivu" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
            </div>
            <div className="absolute -bottom-6 -right-4 hidden rounded-2xl bg-[var(--theme-secondary)] px-6 py-4 text-white shadow-2xl sm:block lg:-right-8">
              <span className="display-serif block text-3xl text-[var(--gold-light)]">Kivu</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/60">Excursion guidée</span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="order-1 lg:order-2">
            <span className="eyebrow text-[var(--theme-primary)]">Excursions</span>
            <h2 className="display-serif mt-5 text-[clamp(2.5rem,5vw,4rem)] font-light leading-[1.05] text-[var(--theme-text)]">
              {get("excursion.title", "Excursion en Canon Rapide")}
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-[var(--theme-text)]/60 sm:text-base">
              {get("excursion.desc", "")}
            </p>

            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {featureTexts.map((text, idx) => {
                const Icon = DEFAULT_FEATURES[idx]?.icon || Sailboat;
                return (
                  <li key={text} className="flex items-center gap-4 rounded-2xl border hairline bg-white/50 p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--theme-primary)]/10 text-[var(--theme-primary)]">
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </span>
                    <span className="text-sm font-medium text-[var(--theme-text)]/80">{text}</span>
                  </li>
                );
              })}
            </ul>

            <Link href="/reservation" className="btn btn-solid mt-10">
              Réserver <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
