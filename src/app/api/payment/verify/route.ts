import { NextRequest, NextResponse } from "next/server";
import { settleCinetPayTransaction } from "@/lib/payment-settle";
import { signPublicToken } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * Vérification à la demande (page de retour client).
 * Le client ne peut pas se déclarer payé : le statut est toujours
 * confirmé auprès de l'API CinetPay.
 */
export async function POST(req: NextRequest) {
  if (!rateLimit(`pay-verify:${clientIp(req)}`, 20, 60_000)) {
    return NextResponse.json({ success: false, message: "Trop de requêtes" }, { status: 429 });
  }

  try {
    const { transactionId } = await req.json();
    if (typeof transactionId !== "string" || transactionId.length > 100) {
      return NextResponse.json({ success: false, message: "Référence invalide" }, { status: 400 });
    }

    const result = await settleCinetPayTransaction(transactionId);
    if (!result.found) {
      return NextResponse.json({ success: false, message: "Transaction introuvable" }, { status: 404 });
    }

    const token = result.reservationId ? signPublicToken("payment", result.reservationId) : null;
    return NextResponse.json({
      success: true,
      paid: result.paid,
      status: result.status,
      reservationId: result.reservationId,
      paymentPath: result.reservationId && token ? `/payment/${result.reservationId}?t=${token}` : null,
    });
  } catch (error) {
    console.error("[payment verify]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}
