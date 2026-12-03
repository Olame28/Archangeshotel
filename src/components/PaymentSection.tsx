"use client";

import { ShieldCheck, CheckCircle2 } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteContext";

export function PaymentSection() {
  const { t } = useLanguage();
  const { paymentMethods } = useSiteData();
  const available = paymentMethods.filter((m) => m.available);

  if (available.length === 0) return null;

  return (
    <section id="paiement" className="relative border-t hairline bg-[var(--theme-bg)] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col items-center gap-3 text-center">
            <ShieldCheck className="h-6 w-6 text-[var(--gold)]" strokeWidth={1.5} />
            <span className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[var(--theme-text)]/50">
              {t("payment.subtitle")}
            </span>
            <h2 className="display-serif text-3xl font-light text-[var(--theme-text)] sm:text-4xl">
              {t("payment.title")}
            </h2>
          </div>
        </Reveal>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          {available.map((method, i) => (
            <Reveal key={method.id} delay={i * 0.06}>
              <div className="group flex items-center gap-3 rounded-full border hairline bg-white/60 py-2.5 pl-2.5 pr-6 transition-all duration-300 hover:border-[var(--gold)]/50 hover:bg-white">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ background: `linear-gradient(135deg, ${method.colorFrom}, ${method.colorTo})` }}
                >
                  {method.name.charAt(0)}
                </span>
                <span className="text-left">
                  <span className="block text-sm font-semibold text-[var(--theme-text)]">{method.name}</span>
                  {method.provider && (
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--theme-text)]/45">
                      {method.provider}
                    </span>
                  )}
                </span>
                <CheckCircle2 className="ml-1 h-4 w-4 text-emerald-600/70" />
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--theme-text)]/40">
          {t("payment.security_desc")}
        </p>
      </div>
    </section>
  );
}
