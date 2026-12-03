import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPublicToken } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const PAYMENT_SCOPE = "payment";

function forbidden() {
  return NextResponse.json({ success: false, message: "Lien invalide ou expiré" }, { status: 403 });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = req.nextUrl.searchParams.get("t");
    if (!verifyPublicToken(PAYMENT_SCOPE, id, token)) return forbidden();

    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: { room: true, hall: true },
    });

    if (!reservation) {
      return NextResponse.json({ success: false, message: "Réservation introuvable" }, { status: 404 });
    }

    if (reservation.status !== "CONFIRMED") {
      return NextResponse.json({ success: false, message: "Cette réservation n'est pas encore confirmée" }, { status: 400 });
    }

    const rate = parseFloat(process.env.PAYMENT_CDF_RATE || "");
    return NextResponse.json({
      success: true,
      reservation,
      cdfRate: Number.isFinite(rate) && rate > 0 ? rate : 2800,
      cinetPayEnabled: Boolean(process.env.CINETPAY_SITE_ID && process.env.CINETPAY_API_KEY),
    });
  } catch (error) {
    console.error("[payment GET]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!rateLimit(`payment:${clientIp(req)}`, 20, 60_000)) {
    return NextResponse.json({ success: false, message: "Trop de requêtes" }, { status: 429 });
  }

  try {
    const { id } = await params;
    const token = req.nextUrl.searchParams.get("t");
    if (!verifyPublicToken(PAYMENT_SCOPE, id, token)) return forbidden();

    const { paymentMethod, transactionRef } = await req.json();

    if (typeof paymentMethod !== "string" || paymentMethod.length > 100) {
      return NextResponse.json({ success: false, message: "Méthode de paiement invalide" }, { status: 400 });
    }
    if (transactionRef !== undefined && transactionRef !== null && (typeof transactionRef !== "string" || transactionRef.length > 200)) {
      return NextResponse.json({ success: false, message: "Référence invalide" }, { status: 400 });
    }

    const reservation = await prisma.reservation.findUnique({ where: { id } });
    if (!reservation) {
      return NextResponse.json({ success: false, message: "Réservation introuvable" }, { status: 404 });
    }

    await prisma.reservation.update({
      where: { id },
      data: {
        adminNotes: [
          reservation.adminNotes || "",
          `[PAIEMENT] ${paymentMethod} — Réf : ${transactionRef || "manuelle"} — ${new Date().toISOString()}`,
        ].join("\n"),
      },
    });

    return NextResponse.json({ success: true, message: "Paiement enregistré" });
  } catch (error) {
    console.error("[payment PATCH]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}
