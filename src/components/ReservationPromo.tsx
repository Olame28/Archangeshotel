"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Shield } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteContext";
import { Reveal } from "@/components/Reveal";

export function ReservationPromo() {
  const { t } = useLanguage();
  const { heroImages, get } = useSiteData();
  const hero = heroImages[heroImages.length - 1] ?? "/images/hotel/hotel-1.jpg";

  return (
    <section id="reservation" className="relative scroll-mt-20 overflow-hidden">
      <div className="absolute inset-0">
        <Image src={hero} alt="" fill className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-[var(--theme-secondary)]/80" />
      </div>

      <div className="relative mx-auto max-w-4xl px-6 py-28 text-center sm:px-10 sm:py-36">
        <Reveal>
          <span className="eyebrow eyebrow--center text-[var(--gold-light)]">
            {t("booking.promo_trust_line")}
          </span>
        </Reveal>
        <Reveal delay={0.15}>
          <h2 className="display-serif mt-6 text-[clamp(2.6rem,7vw,5.5rem)] font-light leading-[1.02] text-white">
            {get("booking.promo_title", t("booking.promo_title"))}
          </h2>
        </Reveal>
        <Reveal delay={0.3}>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
            {get("booking.promo_desc", t("booking.promo_subtitle"))}
          </p>
        </Reveal>
        <Reveal delay={0.45}>
          <div className="mt-12 flex flex-col items-center justify-center gap-5 sm:flex-row">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <Link href="/reservation" className="btn btn-light !px-10 !py-4">
                {t("hero.book")} <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
              <Shield className="h-4 w-4 text-[var(--gold)]" />
              {t("booking.trust_secure")}
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
