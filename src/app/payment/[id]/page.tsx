"use client";

import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  Megaphone,
  ShieldCheck,
  Smartphone,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { site } from "@/lib/site";

interface ReservationData {
  id: string;
  firstName: string;
  lastName: string;
  type: string;
  checkin: string;
  checkout: string;
  guests: number;
  room?: { name: string; price: number };
  hall?: { name: string; capacity: number; price: number };
  totalAmount: number | null;
  currency: string | null;
  paymentStatus: string;
}

type Currency = "USD" | "CDF";

const typeIcons: Record<string, typeof BedDouble> = {
  room: BedDouble,
  restaurant: Megaphone,
  event: Building2,
  photoshoot: CreditCard,
  excursion: Landmark,
};
const typeLabels: Record<string, string> = {
  room: "Chambre",
  restaurant: "Restaurant",
  event: "Salle d'événement",
  photoshoot: "Séance photo",
  excursion: "Excursion",
};

const fmtDate = (d: string) =>
  d ? new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }) : "—";

const nightsBetween = (a: string, b: string) => {
  if (!a || !b) return 0;
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return ms > 0 ? Math.round(ms / 86400000) : 0;
};

export default function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [reservation, setReservation] = useState<ReservationData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState<Currency>("USD");
  const [submitting, setSubmitting] = useState(false);
  const [payError, setPayError] = useState("");
  const [cdfRate, setCdfRate] = useState(2800);
  const [onlinePayment, setOnlinePayment] = useState(true);

  const token =
    typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("t");

  useEffect(() => {
    (async () => {
      if (!token) {
        setError("Lien de paiement invalide ou expiré");
        setLoading(false);
        return;
      }
      try {
        const r = await fetch(`/api/payment/${id}?t=${encodeURIComponent(token)}`);
        const j = await r.json();
        if (j.success) {
          setReservation(j.reservation);
          if (typeof j.cdfRate === "number") setCdfRate(j.cdfRate);
          if (j.cinetPayEnabled === false) setOnlinePayment(false);
        } else setError(j.message || "Réservation introuvable");
      } catch {
        setError("Erreur de connexion");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token]);

  const amountUsd = reservation?.totalAmount ?? 0;
  const displayAmount =
    currency === "CDF" ? Math.ceil((amountUsd * cdfRate) / 5) * 5 : amountUsd;

  const handlePay = async () => {
    if (!reservation || !token || submitting) return;
    setSubmitting(true);
    setPayError("");
    try {
      const r = await fetch("/api/payment/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, t: token, currency }),
      });
      const j = await r.json();
      if (j.success && j.paymentUrl) {
        window.location.href = j.paymentUrl;
        return;
      }
      setPayError(j.message || "Impossible d'initier le paiement");
    } catch {
      setPayError("Erreur réseau, réessayez");
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--theme-secondary)]">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-[var(--gold)]" />
          <p className="mt-4 font-sans text-sm text-white/50">Chargement sécurisé…</p>
        </div>
      </div>
    );
  }

  /* ── Erreur / introuvable ── */
  if (error || !reservation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--theme-secondary)] p-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md rounded-3xl border border-white/10 bg-white/5 p-10 text-center backdrop-blur-md"
        >
          <AlertCircle className="mx-auto h-12 w-12 text-[var(--terracotta)]" />
          <h2 className="mt-4 font-serif text-2xl text-white">{error || "Réservation introuvable"}</h2>
          <p className="mt-2 text-sm text-white/50">
            Vérifiez le lien reçu ou contactez directement l&apos;hôtel.
          </p>
          <a
            href={`tel:${site.phonesRaw[0]}`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[var(--theme-secondary)] transition hover:brightness-110"
          >
            Appeler l&apos;hôtel
          </a>
        </motion.div>
      </div>
    );
  }

  const nights = nightsBetween(reservation.checkin, reservation.checkout);
  const TypeIcon = typeIcons[reservation.type] || BedDouble;
  const alreadyPaid = reservation.paymentStatus === "paid";

  /* ── Déjà payé ── */
  if (alreadyPaid) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--theme-secondary)] p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md rounded-3xl border border-emerald-400/20 bg-emerald-400/5 p-10 text-center"
        >
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
          <h2 className="mt-4 font-serif text-2xl text-white">Paiement confirmé</h2>
          <p className="mt-2 text-sm text-white/60">
            Votre réservation est réglée. Un reçu vous a été envoyé par email.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[var(--theme-secondary)]"
          >
            Retour au site
          </Link>
        </motion.div>
      </div>
    );
  }

  /* ═══════════ RENDER ═══════════ */
  return (
    <div className="min-h-screen bg-[var(--theme-secondary)]">
      {/* halo décoratif */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-[var(--gold)]/10 blur-[140px]" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
        {/* En-tête */}
        <div className="mb-10 text-center">
          <Link href="/" className="inline-block">
            <p className="font-serif text-3xl font-light text-white">Archanges Hôtel</p>
          </Link>
          <div className="mx-auto mt-3 h-px w-16 bg-[var(--gold)]/60" />
          <p className="mt-3 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.35em] text-[var(--gold-light)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Paiement sécurisé — CinetPay
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          {/* Carte réservation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-md"
          >
            <div className="flex items-center gap-4 border-b border-white/10 px-6 py-5 sm:px-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--gold)]/15 text-[var(--gold-light)]">
                <TypeIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-serif text-lg text-white">
                  {typeLabels[reservation.type] || reservation.type}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/40">
                  Réservation {reservation.id.slice(-6).toUpperCase()}
                </p>
              </div>
              <BadgeCheck className="ml-auto h-5 w-5 text-emerald-400" />
            </div>

            <div className="space-y-5 px-6 py-6 sm:px-8">
              {reservation.type === "room" && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--gold-light)]/70">
                      <CalendarDays className="h-3 w-3" /> Arrivée
                    </p>
                    <p className="mt-1.5 font-serif text-base text-white">{fmtDate(reservation.checkin)}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--gold-light)]/70">
                      <CalendarDays className="h-3 w-3" /> Départ
                    </p>
                    <p className="mt-1.5 font-serif text-base text-white">{fmtDate(reservation.checkout)}</p>
                  </div>
                  {nights > 0 && (
                    <div className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-[var(--gold)]/10 py-2.5">
                      <Clock className="h-3.5 w-3.5 text-[var(--gold)]" />
                      <span className="text-xs font-bold text-[var(--gold-light)]">
                        {nights} nuit{nights > 1 ? "s" : ""}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {reservation.room && (
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <BedDouble className="h-5 w-5 shrink-0 text-[var(--gold)]" />
                  <div>
                    <p className="text-sm font-medium text-white">{reservation.room.name}</p>
                    <p className="text-xs text-white/45">{reservation.room.price} $ / nuit</p>
                  </div>
                </div>
              )}
              {reservation.hall && (
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <Building2 className="h-5 w-5 shrink-0 text-[var(--gold)]" />
                  <div>
                    <p className="text-sm font-medium text-white">{reservation.hall.name}</p>
                    <p className="text-xs text-white/45">{reservation.hall.capacity} places</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--gold)]/15 font-serif text-sm font-bold text-[var(--gold-light)]">
                  {reservation.firstName[0]}
                </div>
                <div className="flex items-center gap-1.5 text-sm text-white/70">
                  <Users className="h-3.5 w-3.5 text-white/35" />
                  {reservation.firstName} {reservation.lastName} · {reservation.guests} personne
                  {reservation.guests > 1 ? "s" : ""}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Colonne paiement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-5"
          >
            {/* Montant */}
            <div className="rounded-3xl border border-[var(--gold)]/25 bg-gradient-to-b from-[var(--gold)]/15 to-transparent p-6 text-center backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/50">
                Montant à régler
              </p>
              <p className="mt-2 font-serif text-4xl font-light text-white">
                {displayAmount.toLocaleString("fr-FR")}
                <span className="ml-2 text-xl text-[var(--gold-light)]">{currency}</span>
              </p>
              {currency === "CDF" && (
                <p className="mt-1.5 text-[11px] text-white/40">
                  ≈ {amountUsd.toLocaleString("fr-FR")} USD — taux indicatif
                </p>
              )}

              {/* Sélecteur devise */}
              <div className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-white/15 bg-black/30 p-1">
                {(["USD", "CDF"] as Currency[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={`rounded-full py-2 text-[11px] font-bold uppercase tracking-[0.2em] transition-all ${
                      currency === c
                        ? "bg-[var(--gold)] text-[var(--theme-secondary)]"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    {c === "USD" ? "Dollar US" : "Francs CDF"}
                  </button>
                ))}
              </div>
            </div>

            {/* Moyens acceptés */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-white/45">
                Moyens de paiement acceptés
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { icon: Smartphone, label: "M-Pesa" },
                  { icon: Smartphone, label: "Airtel Money" },
                  { icon: Smartphone, label: "Orange Money" },
                  { icon: CreditCard, label: "Visa" },
                  { icon: CreditCard, label: "Mastercard" },
                ].map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/65"
                  >
                    <Icon className="h-3 w-3 text-[var(--gold)]" />
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* CTA */}
            {onlinePayment ? (
              <button
                onClick={handlePay}
                disabled={submitting}
                className="group flex w-full items-center justify-center gap-3 rounded-full bg-[var(--gold)] py-4 text-xs font-bold uppercase tracking-[0.22em] text-[var(--theme-secondary)] shadow-[0_16px_40px_-12px_rgba(201,162,75,0.5)] transition-all hover:brightness-110 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Payer {displayAmount.toLocaleString("fr-FR")} {currency}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            ) : (
              <div className="rounded-2xl border border-[var(--gold)]/30 bg-[var(--gold)]/10 p-5 text-center">
                <p className="text-sm font-semibold text-[var(--gold-light)]">
                  Le paiement en ligne arrive bientôt
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                  En attendant, réglez sur place ou contactez l&apos;hôtel pour un paiement
                  Mobile Money manuel.
                </p>
                <a
                  href={`tel:${site.phonesRaw[0]}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 transition hover:bg-white/10"
                >
                  {site.phones[0]}
                </a>
              </div>
            )}

            {payError && (
              <p className="flex items-center justify-center gap-2 text-center text-xs text-red-300">
                <XCircle className="h-3.5 w-3.5" /> {payError}
              </p>
            )}

            {/* Réassurance */}
            <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              {[
                { icon: ShieldCheck, text: "Paiement 100 % sécurisé par CinetPay" },
                { icon: Wallet, text: "Vos données bancaires ne transitent jamais par nos serveurs" },
                { icon: BadgeCheck, text: "Confirmation immédiate après paiement" },
              ].map(({ icon: Icon, text }) => (
                <p key={text} className="flex items-center gap-2.5 text-[11px] text-white/55">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  {text}
                </p>
              ))}
            </div>
          </motion.div>
        </div>

        <p className="mt-8 text-center text-[10px] uppercase tracking-[0.25em] text-white/30">
          Une question ?{" "}
          <a href={`tel:${site.phonesRaw[0]}`} className="text-[var(--gold-light)] hover:underline">
            {site.phones[0]}
          </a>
        </p>
      </div>
    </div>
  );
}
