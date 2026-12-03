"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteContext";
import { useState, useEffect } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const { t } = useLanguage();
  const { heroImages, get } = useSiteData();
  const [index, setIndex] = useState(0);
  const images = heroImages.length > 0 ? heroImages : ["/images/hotel/hotel-1.jpg"];
  const title = get("hero.title", "Archanges Hôtel");
  const tagline = get("hero.tagline", t("hero.tagline"));
  const desc = get("hero.desc", t("hero.desc"));
  const location = get("site.subtitle", "Hôtel · Minova");

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => setIndex((p) => (p + 1) % images.length), 7000);
    return () => clearInterval(timer);
  }, [images.length]);

  // Titre : on isole le mot "Archanges" pour le mettre en italique dorée
  const words = title.split(" ");

  return (
    <section id="accueil" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[var(--theme-secondary)]">
      {/* Fond : crossfade + Ken Burns */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={index}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.6, ease: "easeInOut" }}
        >
          <Image
            src={images[index]}
            alt={title}
            fill
            priority={index === 0}
            className="animate-kenburns object-cover object-center"
            sizes="100vw"
          />
        </motion.div>
      </AnimatePresence>

      {/* Dégradés cinématiques */}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--theme-secondary)] via-[var(--theme-secondary)]/25 to-[var(--theme-secondary)]/60" />
      <div className="absolute inset-0 bg-gradient-to-r from-[var(--theme-secondary)]/70 via-transparent to-transparent" />

      {/* Contenu */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-6 pb-28 pt-32 sm:px-10 lg:px-14">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: EASE }}
          className="mb-8 flex items-center gap-4"
        >
          <span className="h-px w-12 bg-[var(--gold)]" />
          <span className="eyebrow text-[var(--gold-light)]">{tagline}</span>
        </motion.div>

        <h1 className="display-serif max-w-5xl text-[clamp(3rem,10vw,8.5rem)] font-light leading-[0.95] text-white">
          {words.map((word, i) => (
            <motion.span
              key={`${index}-${i}`}
              className="inline-block"
              initial={{ opacity: 0, y: 60, rotate: 2 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 1.1, delay: 0.65 + i * 0.09, ease: EASE }}
            >
              {word.toLowerCase() === "archanges" ? (
                <em className="font-medium italic text-[var(--gold-light)]">{word}</em>
              ) : (
                word
              )}{" "}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.15, ease: EASE }}
          className="mt-8 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg"
        >
          {desc}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.3, ease: EASE }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <Link href="/reservation" className="btn btn-light">
            {t("hero.book")}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/#gallery" className="btn btn-ghost !border-white/25 !text-white hover:!bg-white/10">
            {t("hero.explore")}
          </Link>
        </motion.div>
      </div>

      {/* Barre d'infos basse */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.6 }}
        className="absolute inset-x-0 bottom-0 z-10"
      >
        <div className="mx-auto flex max-w-7xl items-end justify-between px-6 pb-8 sm:px-10 lg:px-14">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/60">
            <MapPin className="h-3.5 w-3.5 text-[var(--gold)]" />
            {location} — Lac Kivu
          </div>

          {/* Indicateurs photos */}
          {images.length > 1 && (
            <div className="hidden items-center gap-3 sm:flex">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Photo ${i + 1}`}
                  className={`h-px transition-all duration-500 ${
                    i === index ? "w-10 bg-[var(--gold)]" : "w-5 bg-white/30 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          )}

          {/* Scroll cue */}
          <div className="flex flex-col items-center gap-2 text-white/50">
            <span className="text-[9px] font-semibold uppercase tracking-[0.3em]">Scroll</span>
            <span className="relative block h-10 w-px overflow-hidden bg-white/15">
              <span className="animate-scroll-cue absolute inset-0 bg-[var(--gold)]" />
            </span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
