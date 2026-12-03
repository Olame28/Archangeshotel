"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from "lucide-react";
import { site } from "@/lib/site";

type State = "verifying" | "paid" | "pending" | "failed" | "error";

function ReturnContent() {
  const params = useSearchParams();
  const transId =
    params.get("cpm_trans_id") ||
    params.get("transaction_id") ||
    params.get("ref") ||
    "";
  const [state, setState] = useState<State>(transId ? "verifying" : "error");
  const [paymentPath, setPaymentPath] = useState<string | null>(null);

  useEffect(() => {
    if (!transId) return;

    (async () => {
      try {
        const r = await fetch("/api/payment/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transactionId: transId }),
        });
        const j = await r.json();
        if (j.success) {
          if (typeof j.paymentPath === "string") setPaymentPath(j.paymentPath);
          if (j.paid) setState("paid");
          else if (j.status && ["FAILED", "CANCELLED", "EXPIRED", "REJECTED"].includes(String(j.status).toUpperCase()))
            setState("failed");
          else setState("pending");
        } else {
          setState("error");
        }
      } catch {
        setState("error");
      }
    })();
  }, [transId]);

  const wrap = (children: React.ReactNode) => (
    <div className="flex min-h-screen items-center justify-center bg-[var(--theme-secondary)] p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center backdrop-blur-md"
      >
        {children}
      </motion.div>
    </div>
  );

  if (state === "verifying") {
    return wrap(
      <>
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-[var(--gold)]" />
        <h1 className="mt-4 font-serif text-2xl text-white">Vérification du paiement…</h1>
        <p className="mt-2 text-sm text-white/50">
          Nous confirmons votre transaction auprès de CinetPay.
        </p>
      </>
    );
  }

  if (state === "paid") {
    return wrap(
      <>
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
        <h1 className="mt-4 font-serif text-2xl text-white">Paiement confirmé</h1>
        <p className="mt-2 text-sm leading-relaxed text-white/55">
          Merci ! Votre réservation est réglée. Un reçu de confirmation vient de vous être envoyé par email.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[var(--theme-secondary)] transition hover:brightness-110"
        >
          Retour au site <ArrowRight className="h-4 w-4" />
        </Link>
      </>
    );
  }

  if (state === "pending") {
    return wrap(
      <>
        <Clock className="mx-auto h-14 w-14 text-[var(--gold-light)]" />
        <h1 className="mt-4 font-serif text-2xl text-white">Paiement en cours</h1>
        <p className="mt-2 text-sm leading-relaxed text-white/55">
          Votre paiement est en cours de traitement (Mobile Money). Vous recevrez une confirmation par email.
          Si le débit a été effectué, il sera confirmé automatiquement.
        </p>
        {paymentPath && (
          <Link
            href={paymentPath}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white/80 transition hover:bg-white/10"
          >
            Voir ma réservation
          </Link>
        )}
      </>
    );
  }

  if (state === "failed") {
    return wrap(
      <>
        <XCircle className="mx-auto h-14 w-14 text-red-400" />
        <h1 className="mt-4 font-serif text-2xl text-white">Paiement non abouti</h1>
        <p className="mt-2 text-sm leading-relaxed text-white/55">
          La transaction a été annulée ou a échoué. Aucun montant n&apos;a été débité.
          Vous pouvez réessayer avec un autre moyen de paiement.
        </p>
        {paymentPath ? (
          <Link
            href={paymentPath}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[var(--theme-secondary)] transition hover:brightness-110"
          >
            Réessayer <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <a
            href={`tel:${site.phonesRaw[0]}`}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white/80 transition hover:bg-white/10"
          >
            Contacter l&apos;hôtel
          </a>
        )}
      </>
    );
  }

  return wrap(
    <>
      <AlertCircle className="mx-auto h-14 w-14 text-red-400" />
      <h1 className="mt-4 font-serif text-2xl text-white">Lien invalide</h1>
      <p className="mt-2 text-sm text-white/50">
        Cette page de retour est incomplète. Si vous venez de payer, votre confirmation arrivera par email.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[var(--theme-secondary)]"
      >
        Retour au site
      </Link>
    </>
  );
}

export default function PaymentReturnPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--theme-secondary)]">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--gold)]" />
        </div>
      }
    >
      <ReturnContent />
    </Suspense>
  );
}
