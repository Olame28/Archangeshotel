"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useSiteData } from "@/context/SiteContext";

const EASE = [0.22, 1, 0.36, 1] as const;

export function LakeKivu() {
  const { images, get } = useSiteData();
  const lakeImg = images.find((i) => i.category === "lake")?.url || "/images/lake-kivu.jpg";

  return (
    <section id="lac-kivu" className="relative flex min-h-[85vh] scroll-mt-20 items-center overflow-hidden">
      {/* Image de fond avec léger zoom au scroll */}
      <motion.div
        initial={{ scale: 1.12 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2, ease: EASE }}
        className="absolute inset-0"
      >
        <Image src={lakeImg} alt="Le lac Kivu" fill className="object-cover" sizes="100vw" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--theme-secondary)]/70 via-[var(--theme-secondary)]/45 to-[var(--theme-secondary)]/80" />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-6 py-28 text-center sm:px-10">
        <Reveal>
          <span className="eyebrow eyebrow--center text-[var(--gold-light)]">Évasion Naturelle</span>
        </Reveal>
        <Reveal delay={0.15}>
          <h2 className="display-serif mt-6 text-[clamp(2.6rem,7vw,5.5rem)] font-light leading-[1.05] text-white">
            {get("lake.title", "Le Lac Kivu")}
          </h2>
        </Reveal>
        <Reveal delay={0.3}>
          <p className="mx-auto mt-8 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
            {get("lake.desc", "")}
          </p>
        </Reveal>
        <Reveal delay={0.45}>
          <p className="mx-auto mt-10 max-w-xl font-serif text-2xl font-light italic leading-relaxed text-[var(--gold-light)] sm:text-3xl">
            {get("lake.quote", "")}
          </p>
        </Reveal>
        <Reveal delay={0.6}>
          <Link href="/reservation" className="btn btn-light mt-12">
            Réserver une excursion <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
