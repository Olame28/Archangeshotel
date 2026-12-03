"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { UtensilsCrossed, PartyPopper, Camera, Check, ArrowRight, Calendar, Star, ChevronDown, Sparkles } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { HallGallery } from "@/components/HallGallery";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteContext";

const EASE = [0.22, 1, 0.36, 1] as const;

const MENU_CATEGORY_LABELS: Record<string, string> = {
  starter: "Entrée",
  main: "Plat",
  dessert: "Dessert",
  drink: "Boisson",
  entree: "Entrée",
  plat: "Plat",
};

export function Establishment() {
  const { t } = useLanguage();
  const { restaurantImages, menuItems, halls, get } = useSiteData();
  const restaurantImg = restaurantImages[0] || "/images/gallery/gallery-1.jpg";
  const photoSpaceImg = restaurantImages[4] || restaurantImages[0] || restaurantImg;
  const RESTAURANT_MENU = menuItems;
  const RECEPTION_HALLS = halls;
  const [showMenu, setShowMenu] = useState(false);

  const restaurantFeatures = get("restaurant.features", "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const fallbackFeatures = [
    "Poissons frais du lac",
    "Petit-déjeuner complet",
    "Service attentionné",
    "Cadre calme",
    "Menu varié",
    "Produits du terroir",
  ];
  const features = restaurantFeatures.length > 0 ? restaurantFeatures : fallbackFeatures;

  return (
    <div>
      {/* ── Restaurant Maman Rica ── */}
      <section id="restaurant" className="relative scroll-mt-20 overflow-hidden bg-[var(--theme-bg)] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <div className="relative">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
                  <Image
                    src={restaurantImg}
                    alt="Archanges Hôtel Minova - Restaurant Maman Rica, gastronomie au lac Kivu Sud-Kivu"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                </div>
                {/* Carte avis flottante */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4, duration: 0.8, ease: EASE }}
                  className="glass-dark absolute -bottom-8 left-6 right-6 rounded-2xl p-5 sm:left-8 sm:right-auto sm:min-w-[260px]"
                >
                  <div className="flex items-center gap-1 text-[var(--gold-light)]">
                    {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
                  </div>
                  <p className="mt-2 font-serif text-lg italic text-white">{t("restaurant.review_title")}</p>
                </motion.div>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <span className="eyebrow text-[var(--theme-primary)]">{t("restaurant.subtitle")}</span>
              <h2 className="display-serif mt-5 text-[clamp(2.5rem,5vw,4rem)] font-light leading-[1.05] text-[var(--theme-text)]">
                {get("restaurant.title", t("restaurant.title"))}
              </h2>
              <p className="mt-3 font-serif text-xl italic text-[var(--theme-primary)]">
                {t("restaurant.tagline")}
              </p>
              <blockquote className="mt-8 border-l-2 border-[var(--gold)] pl-6 font-serif text-xl italic leading-relaxed text-[var(--theme-text)]/80">
                &quot;{t("restaurant.quote")}&quot;
              </blockquote>
              <p className="mt-6 text-sm leading-relaxed text-[var(--theme-text)]/60 sm:text-base">
                {t("restaurant.desc")}
              </p>

              <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm text-[var(--theme-text)]/75">
                    <Check className="h-4 w-4 shrink-0 text-[var(--gold)]" strokeWidth={2.5} />
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link href="/reservation" className="btn btn-solid">
                  {t("restaurant.book")} <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--theme-text)]/45">
                  <UtensilsCrossed className="h-4 w-4" /> Maman Rica
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Menu Africain ── */}
      <section className="relative scroll-mt-20 overflow-hidden bg-[var(--theme-secondary)] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div className="mb-14 text-center">
              <span className="eyebrow eyebrow--center text-[var(--gold-light)]">
                {get("menu.subtitle", "Saveurs authentiques du lac Kivu")}
              </span>
              <h2 className="display-serif mt-5 text-[clamp(2.5rem,6vw,4.5rem)] font-light text-white">
                {get("menu.title", "Notre Menu Africain")}
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-base">
                Découvrez nos spécialités culinaires authentiques du cœur de l&apos;Afrique
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex justify-center">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="btn btn-ghost !border-[var(--gold)]/50 !text-[var(--gold-light)] hover:!bg-[var(--gold)] hover:!text-[var(--theme-secondary)]"
              >
                <Sparkles className="h-4 w-4" />
                {showMenu ? "Masquer le menu" : "Découvrir le menu"}
                <motion.span animate={{ rotate: showMenu ? 180 : 0 }} transition={{ duration: 0.3 }}>
                  <ChevronDown className="h-4 w-4" />
                </motion.span>
              </button>
            </div>
          </Reveal>

          <AnimatePresence>
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="overflow-hidden"
              >
                <div className="grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
                  {RESTAURANT_MENU.map((dish, idx) => (
                    <motion.article
                      key={dish.id}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06, duration: 0.6, ease: EASE }}
                      className="group relative flex flex-col bg-[var(--theme-secondary)] p-6 transition-colors duration-500 hover:bg-[#141b28]"
                    >
                      <div className="mb-5 flex items-start justify-between">
                        <span className="font-serif text-4xl font-light italic text-[var(--gold)]/70 transition-colors group-hover:text-[var(--gold-light)]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="rounded-full border border-white/15 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/50">
                          {MENU_CATEGORY_LABELS[dish.category] || dish.category}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl font-medium text-white">{dish.name}</h3>
                      <p className="mt-2 flex-1 text-xs leading-relaxed text-white/55">{dish.description}</p>
                      <div className="mt-5 flex items-baseline justify-between border-t border-white/10 pt-4">
                        <span className="display-serif text-2xl text-[var(--gold-light)]">${dish.price}</span>
                        <ArrowRight className="h-4 w-4 text-white/30 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--gold)]" />
                      </div>
                    </motion.article>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Reveal delay={0.15}>
            <div className="mt-14 text-center">
              <Link href="/reservation" className="btn btn-light">
                Réserver une table <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Salles de Réception ── */}
      <section id="salles" className="relative scroll-mt-20 overflow-hidden bg-[var(--theme-bg)] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div className="mb-16 max-w-2xl">
              <span className="eyebrow text-[var(--theme-primary)]">{t("halls.subtitle")}</span>
              <h2 className="display-serif mt-5 text-[clamp(2.5rem,6vw,4.5rem)] font-light leading-[1.02] text-[var(--theme-text)]">
                {t("halls.title")}
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-[var(--theme-text)]/60 sm:text-base">
                {t("halls.desc")}
              </p>
            </div>
          </Reveal>

          <div className="space-y-20">
            {RECEPTION_HALLS.map((hall, idx) => (
              <Reveal key={hall.id} delay={0.05}>
                <article
                  className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${
                    idx % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""
                  }`}
                >
                  <HallGallery images={hall.images} video={hall.video} name={hall.name} />

                  <div>
                    <div className="flex items-center gap-3">
                      <PartyPopper className="h-5 w-5 text-[var(--gold)]" strokeWidth={1.5} />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--theme-text)]/50">
                        Capacité : {hall.capacity} personnes
                      </span>
                    </div>
                    <h3 className="display-serif mt-4 text-4xl font-light text-[var(--theme-text)] sm:text-5xl">
                      {hall.name}
                    </h3>
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--theme-text)]/60 sm:text-base">
                      {hall.description}
                    </p>

                    {hall.features.length > 0 && (
                      <div className="mt-6 flex flex-wrap gap-2">
                        {hall.features.map((f) => (
                          <span
                            key={f}
                            className="rounded-full border hairline px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--theme-text)]/55"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    )}

                    <Link href="/reservation" className="btn btn-ghost mt-8 !px-7 !py-3.5">
                      Réserver cette salle <Calendar className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Prises de Vues ── */}
      <section id="prises-de-vues" className="relative scroll-mt-20 overflow-hidden bg-[var(--theme-secondary)] py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <Reveal>
            <div>
              <span className="eyebrow text-[var(--gold-light)]">{t("photo.subtitle")}</span>
              <h2 className="display-serif mt-5 text-[clamp(2.5rem,5vw,4rem)] font-light leading-[1.05] text-white">
                {t("photo.title")}
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-white/60 sm:text-base">
                {t("photo.desc")}
              </p>

              <div className="mt-10 flex items-start gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--gold)]/40 text-[var(--gold-light)]">
                  <Camera className="h-6 w-6" strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="font-serif text-xl italic text-white">{t("photo.light")}</h4>
                  <p className="mt-1 text-sm text-white/55">{t("photo.light_desc")}</p>
                </div>
              </div>

              <Link href="/reservation" className="btn btn-light mt-10">
                {t("photo.booking")} <Camera className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
              <Image
                src={photoSpaceImg}
                alt="Espace photo"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-transparent" />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
