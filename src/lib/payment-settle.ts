import { prisma } from "@/lib/prisma";
import { checkPaymentStatus } from "@/lib/cinetpay";

export type SettleResult = {
  found: boolean;
  paid: boolean;
  status: string | null;
  reservationId: string | null;
};

/**
 * Vérifie le statut réel d'une transaction CinetPay et met à jour
 * la réservation de façon idempotente. Appelé par le webhook notify
 * et par la page de retour client.
 */
export async function settleCinetPayTransaction(reference: string): Promise<SettleResult> {
  const tx = await prisma.paymentTransaction.findFirst({
    where: { provider: "cinetpay", reference },
    include: { reservation: true },
  });
  if (!tx) return { found: false, paid: false, status: null, reservationId: null };

  // Déjà réglée : pas besoin de rappeler l'API
  if (tx.status === "paid" || tx.reservation.paymentStatus === "paid") {
    return { found: true, paid: true, status: "ACCEPTED", reservationId: tx.reservationId };
  }

  const status = await checkPaymentStatus(reference);
  const now = new Date();

  if (status.success) {
    await prisma.$transaction([
      prisma.paymentTransaction.update({
        where: { id: tx.id },
        data: { status: "paid", updatedAt: now },
      }),
      prisma.reservation.update({
        where: { id: tx.reservationId },
        data: {
          paymentStatus: "paid",
          paymentReference: reference,
          paidAt: tx.reservation.paidAt ?? now,
          adminNotes: [
            tx.reservation.adminNotes || "",
            `[PAIEMENT EN LIGNE] ${status.paymentMethod || "cinetpay"} — ${reference} — ${tx.amount} ${tx.currency} — ${now.toISOString()}`,
          ].join("\n"),
        },
      }),
    ]);
    return { found: true, paid: true, status: status.status, reservationId: tx.reservationId };
  }

  if (status.status && ["FAILED", "CANCELLED", "EXPIRED", "REJECTED"].includes(status.status.toUpperCase())) {
    await prisma.paymentTransaction.update({
      where: { id: tx.id },
      data: { status: "failed", updatedAt: now },
    });
    return { found: true, paid: false, status: status.status, reservationId: tx.reservationId };
  }

  return { found: true, paid: false, status: status.status, reservationId: tx.reservationId };
}
