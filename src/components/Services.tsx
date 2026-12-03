"use client";

import { Reveal } from "@/components/Reveal";
import { useSiteData } from "@/context/SiteContext";
import { getServiceIcon } from "@/lib/icons";

export function Services() {
  const { services, get } = useSiteData();
  const items = services.map((s) => ({ Icon: getServiceIcon(s.icon), title: s.title, text: s.description }));

  return (
    <section id="services" className="relative scroll-mt-20 overflow-hidden bg-[var(--theme-bg)] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow text-[var(--theme-primary)]">
                {get("services.eyebrow", "Services & Prestige")}
              </span>
              <h2 className="display-serif mt-5 text-[clamp(2.2rem,5vw,3.8rem)] font-light leading-[1.05] text-[var(--theme-text)]">
                {get("services.title", "Votre Confort Avant Tout")}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--theme-text)]/55">
              {get("services.desc", "")}
            </p>
          </div>
        </Reveal>

        {items.length > 0 && (
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-3xl border hairline bg-[var(--theme-text)]/10 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((s, i) => (
              <Reveal key={s.title + i} delay={(i % 4) * 0.07} className="h-full">
                <div className="group flex h-full flex-col bg-[var(--theme-bg)] p-7 transition-colors duration-500 hover:bg-white">
                  <s.Icon className="h-6 w-6 text-[var(--gold)] transition-transform duration-500 group-hover:-translate-y-1" strokeWidth={1.4} />
                  <h3 className="mt-6 font-serif text-xl font-medium text-[var(--theme-text)]">{s.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--theme-text)]/55">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
