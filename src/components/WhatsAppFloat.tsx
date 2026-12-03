"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X } from "lucide-react";
import { site } from "@/lib/site";

const WA_MESSAGE = encodeURIComponent(
  "Bonjour Archanges Hôtel, je souhaite des informations pour ma réservation."
);

export function WhatsAppFloat() {
  const [open, setOpen] = useState(false);

  return (
    <div className="pointer-events-none fixed bottom-5 left-5 z-[90] flex flex-col items-start gap-3 sm:bottom-8 sm:left-8">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="pointer-events-auto w-[min(100vw-2.5rem,20rem)] overflow-hidden rounded-2xl border border-white/10 bg-[var(--theme-secondary)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-4 py-3">
              <div>
                <p className="font-serif text-base text-white">Archanges Hôtel</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
                  En ligne · Réponse rapide
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4">
              <div className="rounded-2xl rounded-tl-sm bg-white/10 px-4 py-3 text-sm leading-relaxed text-white/85">
                Bonjour ! Comment pouvons-nous vous aider pour votre séjour au lac Kivu ?
              </div>
              <a
                href={`${site.social.whatsapp}?text=${WA_MESSAGE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-emerald-400"
              >
                <MessageCircle className="h-4 w-4" />
                Discuter sur WhatsApp
              </a>
              <p className="mt-3 text-center text-[10px] uppercase tracking-[0.18em] text-white/35">
                {site.phones[0]}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Fermer WhatsApp" : "Contacter sur WhatsApp"}
        className="pointer-events-auto relative flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-2xl transition hover:scale-105"
        whileTap={{ scale: 0.94 }}
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/40 [animation-duration:2.5s]" aria-hidden />
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </motion.button>
      {!open && (
        <span className="pointer-events-none hidden rounded-full bg-[var(--theme-secondary)] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white shadow-lg sm:block">
          WhatsApp
        </span>
      )}
    </div>
  );
}
