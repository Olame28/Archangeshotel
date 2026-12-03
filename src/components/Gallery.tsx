"use client";

import Image from "next/image";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useSiteData } from "@/context/SiteContext";
import { useLanguage } from "@/context/LanguageContext";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Gallery() {
  const { galleryImages, get } = useSiteData();
  const { t } = useLanguage();
  const images = galleryImages.length > 0 ? galleryImages : ["/images/gallery/gallery-1.jpg"];
  const [lightbox, setLightbox] = useState<number | null>(null);

  const close = useCallback(() => setLightbox(null), []);
  const prev = useCallback(
    () => setLightbox((i) => (i === null ? i : (i - 1 + images.length) % images.length)),
    [images.length]
  );
  const next = useCallback(
    () => setLightbox((i) => (i === null ? i : (i + 1) % images.length)),
    [images.length]
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, close, prev, next]);

  // Grille éditoriale : première image grande, puis alternance
  const spans = [
    "md:col-span-7 md:row-span-2 aspect-[4/3] md:aspect-auto",
    "md:col-span-5 aspect-[4/3]",
    "md:col-span-5 aspect-[4/3]",
    "md:col-span-4 aspect-[4/3]",
    "md:col-span-4 aspect-[4/3]",
    "md:col-span-4 aspect-[4/3]",
  ];

  return (
    <section id="galerie" className="relative scroll-mt-20 overflow-hidden bg-[var(--theme-secondary)] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-14 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow text-[var(--gold-light)]">
                {get("gallery.eyebrow", "Moments Capturés")}
              </span>
              <h2 className="display-serif mt-5 text-[clamp(2.5rem,6vw,4.5rem)] font-light leading-[1.02] text-white">
                {get("gallery.title", "Galerie Photos")}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-white/50">
              {t("gallery.hint") !== "gallery.hint"
                ? t("gallery.hint")
                : "Le lac, la lumière, l'hospitalité — chaque image raconte un moment à Archanges."}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:grid-rows-[repeat(2,minmax(0,1fr))]">
          {images.slice(0, 6).map((src, i) => (
            <motion.button
              key={src + i}
              type="button"
              onClick={() => setLightbox(i)}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.9, delay: (i % 3) * 0.1, ease: EASE }}
              className={`group relative overflow-hidden rounded-2xl bg-white/5 text-left ${spans[i % spans.length]}`}
            >
              <Image
                src={src}
                alt={`Archanges Hôtel — vue ${i + 1}`}
                fill
                className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]"
                sizes={i === 0 ? "58vw" : "42vw"}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <div className="absolute bottom-4 left-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" />
                Agrandir
              </div>
            </motion.button>
          ))}
        </div>

        {images.length > 6 && (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.slice(6).map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => setLightbox(i + 6)}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl"
              >
                <Image
                  src={src}
                  alt={`Archanges Hôtel — vue ${i + 7}`}
                  fill
                  className="object-cover transition-transform duration-[1.2s] group-hover:scale-105"
                  sizes="25vw"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={close}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Fermer"
              className="absolute right-5 top-5 rounded-full border border-white/20 p-3 text-white transition hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); prev(); }}
              aria-label="Précédent"
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/20 p-3 text-white transition hover:bg-white/10 sm:left-8"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <motion.div
              key={lightbox}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="relative max-h-[85vh] w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={images[lightbox]}
                alt={`Archanges Hôtel — vue ${lightbox + 1}`}
                width={1600}
                height={1000}
                className="mx-auto max-h-[85vh] w-auto rounded-lg object-contain"
              />
            </motion.div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); next(); }}
              aria-label="Suivant"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/20 p-3 text-white transition hover:bg-white/10 sm:right-8"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-semibold uppercase tracking-[0.3em] text-white/60">
              {lightbox + 1} / {images.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
