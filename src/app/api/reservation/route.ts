import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const RESERVATION_TYPES = ["room", "restaurant", "event", "photoshoot", "excursion"] as const;
const PAYMENT_MODES = ["private", "company"] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_MESSAGE = 2000;

function escapeHtml(s: string | undefined | null): string {
  if (s == null) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function badRequest(message: string) {
  return NextResponse.json({ success: false, message }, { status: 400 });
}

async function roomLabelById(id: string | undefined): Promise<string> {
  const n = parseInt(String(id), 10);
  if (Number.isNaN(n)) return String(id ?? "");
  const room = await prisma.room.findUnique({ where: { id: n } });
  return room ? `${room.name} ($${room.price}/nuit)` : String(id ?? "");
}

async function hallLabelById(id: string | undefined): Promise<string> {
  const n = parseInt(String(id), 10);
  if (Number.isNaN(n)) return String(id ?? "");
  const hall = await prisma.hall.findUnique({ where: { id: n } });
  return hall ? `${hall.name} (${hall.capacity} places)` : String(id ?? "");
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const roomType = searchParams.get("roomType");
  const checkin = searchParams.get("checkin");
  const checkout = searchParams.get("checkout");

  const roomId = parseInt(String(roomType), 10);
  const start = checkin ? new Date(checkin) : null;
  const end = checkout ? new Date(checkout) : null;

  if (Number.isNaN(roomId) || !start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return NextResponse.json({ available: false });
  }

  const conflicts = await prisma.reservation.findMany({
    where: {
      type: "room",
      roomId,
      status: "CONFIRMED",
      OR: [
        {
          checkin: { lt: end },
          checkout: { gt: start },
        },
      ],
    },
    select: { id: true },
  });

  return NextResponse.json({ available: conflicts.length === 0 });
}

export async function POST(req: NextRequest) {
  if (!rateLimit(`reservation:${clientIp(req)}`, 8, 60_000)) {
    return NextResponse.json({ success: false, message: "Trop de demandes, réessayez dans une minute" }, { status: 429 });
  }

  try {
    const data = await req.json();
    const {
      type,
      fullname,
      firstName,
      lastName,
      email,
      phone,
      countryOfOrigin,
      nationality,
      idDocument,
      cityOfProvenance,
      stayPurpose,
      paymentMode,
      companyName,
      companyContact,
      checkin,
      checkout,
      guests,
      roomType,
      hallType,
      message,
      acceptTerms,
      lang,
    } = data ?? {};

    // ── Validation serveur ──────────────────────────────
    if (!RESERVATION_TYPES.includes(type)) return badRequest("Type de réservation invalide");
    if (!PAYMENT_MODES.includes(paymentMode)) return badRequest("Modalité de paiement invalide");
    if (acceptTerms !== true) return badRequest("Conditions non acceptées");

    const plainName =
      String(fullname?.trim() || `${String(firstName ?? "").trim()} ${String(lastName ?? "").trim()}`.trim()) || "";
    if (!plainName || plainName.length > 120) return badRequest("Nom invalide");
    if (typeof email !== "string" || !EMAIL_RE.test(email) || email.length > 254) {
      return badRequest("Adresse email invalide");
    }
    const phoneDigits = String(phone ?? "").replace(/\D/g, "");
    if (phoneDigits.length < 9 || phoneDigits.length > 15) return badRequest("Numéro de téléphone invalide");

    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 50) {
      return badRequest("Nombre de personnes invalide");
    }

    const str = (v: unknown, max: number) =>
      typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;

    let totalAmount: number | null = null;
    const currency = "USD";

    let checkinDate: Date;
    let checkoutDate: Date;
    if (type === "room") {
      checkinDate = new Date(checkin);
      checkoutDate = new Date(checkout);
      if (Number.isNaN(checkinDate.getTime()) || Number.isNaN(checkoutDate.getTime()) || checkoutDate <= checkinDate) {
        return badRequest("Dates de séjour invalides");
      }
      const roomId = parseInt(String(roomType), 10);
      if (Number.isNaN(roomId)) return badRequest("Chambre invalide");
      const room = await prisma.room.findUnique({ where: { id: roomId } });
      if (!room) return badRequest("Chambre introuvable");

      // Re-vérification de disponibilité avant création
      const conflicts = await prisma.reservation.count({
        where: {
          type: "room",
          roomId,
          status: "CONFIRMED",
          checkin: { lt: checkoutDate },
          checkout: { gt: checkinDate },
        },
      });
      if (conflicts > 0) {
        return NextResponse.json(
          { success: false, message: "Cette chambre n'est plus disponible sur ces dates" },
          { status: 409 }
        );
      }

      const nights = Math.round((checkoutDate.getTime() - checkinDate.getTime()) / 86_400_000);
      totalAmount = room.price * nights;
    } else {
      checkinDate = new Date();
      checkoutDate = new Date();
    }

    let hallId: number | null = null;
    if (type === "event") {
      hallId = parseInt(String(hallType), 10);
      if (Number.isNaN(hallId)) return badRequest("Salle invalide");
      const hall = await prisma.hall.findUnique({ where: { id: hallId } });
      if (!hall) return badRequest("Salle introuvable");
    }

    // ── Sauvegarde en base de données ──────────────────
    const reservation = await prisma.reservation.create({
      data: {
        type,
        firstName: str(firstName, 60) || plainName.split(" ")[0] || "",
        lastName: str(lastName, 60) || plainName.split(" ").slice(1).join(" ") || "",
        email: email.trim(),
        phone: `+${phoneDigits}`,
        countryOfOrigin: str(countryOfOrigin, 80),
        nationality: str(nationality, 80),
        idDocument: str(idDocument, 60),
        cityOfProvenance: str(cityOfProvenance, 80),
        stayPurpose: str(stayPurpose, 200),
        paymentMode,
        companyName: paymentMode === "company" ? str(companyName, 120) : undefined,
        companyContact: paymentMode === "company" ? str(companyContact, 200) : undefined,
        checkin: checkinDate,
        checkout: checkoutDate,
        guests: guestCount,
        roomId: type === "room" ? parseInt(String(roomType), 10) : null,
        hallId,
        message: typeof message === "string" ? message.trim().slice(0, MAX_MESSAGE) || undefined : undefined,
        lang: lang === "en" ? "en" : "fr",
        status: "PENDING",
        totalAmount,
        currency,
        paymentStatus: "unpaid",
      },
    });

    // ── Emails (non bloquants : la réservation est déjà enregistrée) ──
    let emailSent = true;
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.zoho.com",
        port: parseInt(process.env.SMTP_PORT || "465", 10),
        secure: true,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      });

      const typeLabels: Record<string, string> = {
        room: "Chambre",
        restaurant: "Restaurant",
        event: "Salle d'événement",
        photoshoot: "Séance photo",
        excursion: "Excursion Lac Kivu",
      };

      const paymentLabels: Record<string, string> = {
        private: "Particulier (paiement privé)",
        company: "Entreprise (partenariat / convention)",
      };

      const e = escapeHtml;
      const roomLabel = await roomLabelById(roomType);
      const hallLabel = await hallLabelById(hallType);
      const roomBlock =
        type === "room"
          ? `
      <p><strong>Date d'arrivée:</strong> ${e(checkin)}</p>
      <p><strong>Date de départ:</strong> ${e(checkout)}</p>
      <p><strong>Type de chambre:</strong> ${e(roomLabel)}</p>
    `
          : "";
      const hallBlock =
        type === "event"
          ? `
      <p><strong>Salle:</strong> ${e(hallLabel)}</p>
    `
          : "";

      const companyBlock =
        paymentMode === "company"
          ? `
      <p><strong>Raison sociale:</strong> ${e(companyName)}</p>
      <p><strong>Contact facturation:</strong> ${e(companyContact)}</p>
    `
          : "";

      const emailContent = `
      <h2>Nouvelle demande de réservation — ${e(typeLabels[type] || type)}</h2>
      <p><strong>ID Réservation (DB):</strong> ${reservation.id}</p>
      <p><strong>Nom:</strong> ${escapeHtml(plainName)}</p>
      <p><strong>E-mail:</strong> ${e(email)}</p>
      <p><strong>Téléphone:</strong> ${e(phone)}</p>
      <p><strong>Pays d'origine:</strong> ${e(countryOfOrigin)}</p>
      <p><strong>Nationalité:</strong> ${e(nationality)}</p>
      <p><strong>N° pièce d'identité / passeport:</strong> ${e(idDocument)}</p>
      <p><strong>Ville de provenance:</strong> ${e(cityOfProvenance)}</p>
      <p><strong>Motif:</strong> ${e(stayPurpose)}</p>
      <p><strong>Modalité de paiement:</strong> ${e(paymentLabels[paymentMode] || paymentMode)}</p>
      ${companyBlock}
      <p><strong>Type de demande:</strong> ${e(typeLabels[type] || type)}</p>
      ${roomBlock}
      ${hallBlock}
      <p><strong>Nombre de personnes:</strong> ${guestCount}</p>
      <p><strong>Message:</strong> ${e(message) || "—"}</p>
      <hr>
      <p><em>Envoyé depuis le site Archanges Hôtel — Enregistré en base de données.</em></p>
    `;

      await transporter.sendMail({
        from: `"Archanges Hôtel" <${process.env.SMTP_USER}>`,
        to: "reservations@archangeshotel.com",
        subject: `Nouvelle réservation — ${typeLabels[type] || type} — ${plainName}`,
        html: emailContent,
        replyTo: email.trim(),
      });

      const isEn = lang === "en";
      const clientEmailContent = isEn
        ? `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #060f1b;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #1a365d; margin: 0;">Archanges Hôtel</h2>
          <p style="color: #c5a059; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; margin: 5px 0 0 0;">Notre différence, votre référence</p>
        </div>
        <h3 style="color: #1a365d;">Thank you, ${escapeHtml(plainName)}.</h3>
        <p style="line-height: 1.6;">We have received your <strong>${escapeHtml(typeLabels[type] || type)}</strong> request.</p>
        <p style="line-height: 1.6;">Our team will check availability and contact you shortly to confirm your booking and discuss payment options.</p>
        <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin: 24px 0;">
          <p style="margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748b;">Reservation Details</p>
          <p style="margin: 0; font-size: 14px;"><strong>ID:</strong> ${reservation.id}</p>
          <p style="margin: 8px 0 0 0; font-size: 14px;"><strong>Type:</strong> ${escapeHtml(typeLabels[type] || type)}</p>
          ${type === "room" ? `<p style="margin: 8px 0 0 0; font-size: 14px;"><strong>Dates:</strong> ${e(checkin)} → ${e(checkout)}</p>` : ""}
          <p style="margin: 8px 0 0 0; font-size: 14px;"><strong>Guests:</strong> ${guestCount}</p>
        </div>
        <p style="line-height: 1.6; color: #64748b; font-size: 14px;">
          <strong>Payment Information:</strong><br>
          Once your reservation is confirmed, our team will provide you with payment options including mobile money (M-Pesa, Airtel Money, Orange Money) and bank transfer details.
        </p>
        <hr style="margin: 28px 0; border: none; border-top: 1px solid #e2e8f0;">
        <p style="color: #64748b; font-size: 13px;">
          <strong>Archanges Hôtel</strong><br>
          Minova — Budondo, route Bulenga, Sud-Kivu, DRC<br>
          Tel: +243 997 721 582 / +243 991 570 543<br>
          Email: reservations@archangeshotel.com
        </p>
      </div>
    `
        : `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #060f1b;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #1a365d; margin: 0;">Archanges Hôtel</h2>
          <p style="color: #c5a059; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; margin: 5px 0 0 0;">Notre différence, votre référence</p>
        </div>
        <h3 style="color: #1a365d;">Merci, ${escapeHtml(plainName)}.</h3>
        <p style="line-height: 1.6;">Nous avons bien reçu votre demande pour : <strong>${escapeHtml(typeLabels[type] || type)}</strong>.</p>
        <p style="line-height: 1.6;">Notre équipe vérifie la disponibilité et vous recontacte rapidement pour confirmer votre réservation et discuter des options de paiement.</p>
        <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin: 24px 0;">
          <p style="margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748b;">Détails de la réservation</p>
          <p style="margin: 0; font-size: 14px;"><strong>ID :</strong> ${reservation.id}</p>
          <p style="margin: 8px 0 0 0; font-size: 14px;"><strong>Type :</strong> ${escapeHtml(typeLabels[type] || type)}</p>
          ${type === "room" ? `<p style="margin: 8px 0 0 0; font-size: 14px;"><strong>Dates :</strong> ${e(checkin)} → ${e(checkout)}</p>` : ""}
          <p style="margin: 8px 0 0 0; font-size: 14px;"><strong>Personnes :</strong> ${guestCount}</p>
        </div>
        <p style="line-height: 1.6; color: #64748b; font-size: 14px;">
          <strong>Informations de paiement :</strong><br>
          Une fois votre réservation confirmée, notre équipe vous communiquera les options de paiement disponibles, notamment le mobile money (M-Pesa, Airtel Money, Orange Money) et les coordonnées bancaires.
        </p>
        <hr style="margin: 28px 0; border: none; border-top: 1px solid #e2e8f0;">
        <p style="color: #64748b; font-size: 13px;">
          <strong>Archanges Hôtel</strong><br>
          Minova — Budondo, route Bulenga, Sud-Kivu, RDC<br>
          Tél. : +243 997 721 582 / +243 991 570 543<br>
          Email : reservations@archangeshotel.com
        </p>
      </div>
    `;

      await transporter.sendMail({
        from: `"Archanges Hôtel" <${process.env.SMTP_USER}>`,
        to: email.trim(),
        subject: isEn
          ? "We received your request — Archanges Hôtel"
          : "Accusé de réception — Archanges Hôtel",
        html: clientEmailContent,
      });
    } catch (mailError) {
      emailSent = false;
      console.error("[reservation POST] email failed:", mailError);
    }

    return NextResponse.json({
      success: true,
      message: "Réservation envoyée avec succès",
      id: reservation.id,
      emailSent,
    });
  } catch (error) {
    console.error("[reservation POST]", error);
    return NextResponse.json(
      { success: false, message: "Erreur lors de l'envoi de la réservation" },
      { status: 500 }
    );
  }
}
