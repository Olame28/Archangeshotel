import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPublicToken } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { initiatePayment, isCinetPayConfigured, type CinetPayCurrency } from "@/lib/cinetpay";
import crypto from "node:crypto";

const PAYMENT_SCOPE = "payment";

function bad(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

/** Taux CDF par USD — configurable, valeur indicative pour affichage et débit. */
function cdfRate(): number {
  const r = parseFloat(process.env.PAYMENT_CDF_RATE || "");
  return Number.isFinite(r) && r > 0 ? r : 2800;
}

export async function POST(req: NextRequest) {
  if (!rateLimit(`pay-init:${clientIp(req)}`, 10, 60_000)) {
    return bad("Trop de requêtes, réessayez dans un instant", 429);
  }
  if (!isCinetPayConfigured()) {
    return bad("Le paiement en ligne est temporairement indisponible", 503);
  }

  try {
    const { id, t, currency } = await req.json();
    if (typeof id !== "string" || !verifyPublicToken(PAYMENT_SCOPE, id, t)) {
      return bad("Lien de paiement invalide", 403);
    }
    if (currency !== "USD" && currency !== "CDF") {
      return bad("Devise invalide");
    }

    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: { room: true, hall: true },
    });
    if (!reservation) return bad("Réservation introuvable", 404);
    if (reservation.status !== "CONFIRMED") {
      return bad("Cette réservation n'est pas encore confirmée");
    }
    if (reservation.paymentStatus === "paid") {
      return bad("Cette réservation est déjà payée");
    }
    if (!reservation.totalAmount || reservation.totalAmount <= 0) {
      return bad("Montant à régler non défini, contactez l'hôtel");
    }

    const amountUsd = reservation.totalAmount;
    let amount: number;
    if (currency === "CDF") {
      // CinetPay exige un multiple de 5 pour le CDF
      amount = Math.ceil((amountUsd * cdfRate()) / 5) * 5;
    } else {
      amount = Math.round(amountUsd * 100) / 100;
    }
    if (amount <= 0) return bad("Montant invalide");

    const transactionId = `AH-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`;
    const origin = req.nextUrl.origin;
    const description = `Reservation ${reservation.id.slice(-8)} - ${reservation.type}`;

    const tx = await prisma.paymentTransaction.create({
      data: {
        reservationId: reservation.id,
        provider: "cinetpay",
        reference: transactionId,
        amount,
        currency,
        status: "pending",
      },
    });

    try {
      const { paymentUrl } = await initiatePayment({
        transactionId,
        amount,
        currency: currency as CinetPayCurrency,
        description,
        customerName: `${reservation.firstName} ${reservation.lastName}`.trim(),
        customerEmail: reservation.email,
        customerPhone: reservation.phone,
        notifyUrl: `${origin}/api/payment/notify`,
        returnUrl: `${origin}/payment/return`,
      });

      await prisma.paymentTransaction.update({
        where: { id: tx.id },
        data: { status: "redirected" },
      });

      return NextResponse.json({ success: true, paymentUrl });
    } catch (err) {
      await prisma.paymentTransaction.update({
        where: { id: tx.id },
        data: { status: "failed" },
      });
      console.error("[payment initiate] cinetpay error", err);
      return bad("Impossible d'initier le paiement, réessayez", 502);
    }
  } catch (error) {
    console.error("[payment initiate]", error);
    return bad("Erreur serveur", 500);
  }
}
