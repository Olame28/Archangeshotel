import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";

const RESERVATION_STATUSES = ["PENDING", "CONFIRMED", "CANCELLED"] as const;

function unauthorized() {
  return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
}

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req, "admin")) return unauthorized();

  try {
    const reservations = await prisma.reservation.findMany({
      include: {
        room: true,
        hall: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ success: true, reservations });
  } catch (error) {
    console.error("[admin/reservations GET]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthenticated(req, "admin")) return unauthorized();

  try {
    const { id, status } = await req.json();

    if (typeof id !== "string" || !id) {
      return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });
    }
    if (!RESERVATION_STATUSES.includes(status)) {
      return NextResponse.json({ success: false, message: "Statut invalide" }, { status: 400 });
    }

    const updated = await prisma.reservation.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json({ success: true, reservation: updated });
  } catch (error) {
    console.error("[admin/reservations PATCH]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthenticated(req, "admin")) return unauthorized();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });
    }

    await prisma.reservation.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[admin/reservations DELETE]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}
