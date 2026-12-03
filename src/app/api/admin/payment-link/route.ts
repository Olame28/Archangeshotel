import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated, signPublicToken } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Génère le lien de paiement public signé pour une réservation. */
export async function GET(req: NextRequest) {
  if (!isAuthenticated(req, "admin")) {
    return NextResponse.json({ success: false, message: "Non autorisé" }, { status: 401 });
  }
  if (!rateLimit(`paylink:${clientIp(req)}`, 30, 60_000)) {
    return NextResponse.json({ success: false, message: "Trop de requêtes" }, { status: 429 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });

  const reservation = await prisma.reservation.findUnique({ where: { id } });
  if (!reservation) {
    return NextResponse.json({ success: false, message: "Réservation introuvable" }, { status: 404 });
  }

  const token = signPublicToken("payment", id);
  if (!token) {
    return NextResponse.json({ success: false, message: "SESSION_SECRET non configuré" }, { status: 500 });
  }

  const base = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
  return NextResponse.json({
    success: true,
    url: `${base}/payment/${id}?t=${token}`,
    paid: reservation.paymentStatus === "paid",
  });
}
