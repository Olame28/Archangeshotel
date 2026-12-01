import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req, "admin")) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  if (!rateLimit(`admin-reply:${clientIp(req)}`, 20, 60_000)) {
    return NextResponse.json({ success: false, message: "Trop de requêtes" }, { status: 429 });
  }

  try {
    const { reservationId, to, subject, message } = await req.json();

    if (typeof reservationId !== "string" || !reservationId) {
      return NextResponse.json({ success: false, message: "Réservation requise" }, { status: 400 });
    }
    if (typeof to !== "string" || !EMAIL_RE.test(to) || to.length > 254) {
      return NextResponse.json({ success: false, message: "Destinataire invalide" }, { status: 400 });
    }
    if (typeof subject !== "string" || !subject.trim() || subject.length > 200) {
      return NextResponse.json({ success: false, message: "Sujet invalide" }, { status: 400 });
    }
    if (typeof message !== "string" || !message.trim() || message.length > 10_000) {
      return NextResponse.json({ success: false, message: "Message invalide" }, { status: 400 });
    }

    const reservation = await prisma.reservation.findUnique({ where: { id: reservationId } });
    if (!reservation) {
      return NextResponse.json({ success: false, message: "Réservation introuvable" }, { status: 404 });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.zoho.com",
      port: parseInt(process.env.SMTP_PORT || "465", 10),
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");
    const safeSubject = escapeHtml(subject.replace(/^RE:\s*/i, ""));

    await transporter.sendMail({
      from: `"Archanges Hôtel — Direction" <${process.env.SMTP_USER}>`,
      to,
      subject: `RE: ${safeSubject}`,
      html: `
        <div style="font-family: 'Playfair Display', serif; color: #060f1b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; padding: 40px; border-radius: 16px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #1a365d; margin: 0;">Archanges Hôtel</h2>
            <p style="color: #c5a059; font-size: 12px; text-transform: uppercase; letter-spacing: 2px;">Notre différence, votre référence</p>
          </div>
          <div style="line-height: 1.6; color: #334155;">
            ${safeMessage}
          </div>
          <hr style="margin: 40px 0; border: none; border-top: 1px solid #f1f5f9;">
          <div style="color: #64748b; font-size: 13px;">
            <p><strong>Direction Archanges Hôtel</strong><br>
            Minova — Budondo, route Bulenga, Sud-Kivu<br>
            Tél: +243 997 721 582</p>
          </div>
        </div>
      `,
    });

    await prisma.reservation.update({
      where: { id: reservationId },
      data: { repliedAt: new Date() },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[admin/reply POST]", error);
    return NextResponse.json({ success: false, message: "Erreur lors de l'envoi" }, { status: 500 });
  }
}
