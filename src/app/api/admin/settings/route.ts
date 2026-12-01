import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";

function unauthorized() {
  return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
}

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req, "admin")) return unauthorized();

  try {
    const rooms = await prisma.room.findMany({ orderBy: { price: "asc" } });
    const halls = await prisma.hall.findMany({ orderBy: { capacity: "asc" } });
    return NextResponse.json({ success: true, rooms, halls });
  } catch (error) {
    console.error("[admin/settings GET]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthenticated(req, "admin")) return unauthorized();

  try {
    const { type, id, price } = await req.json();
    const parsedPrice = typeof price === "number" ? price : parseFloat(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > 10_000_000) {
      return NextResponse.json({ success: false, message: "Prix invalide" }, { status: 400 });
    }

    if (type === "room" && typeof id === "number") {
      await prisma.room.update({ where: { id }, data: { price: parsedPrice } });
    } else if (type === "hall" && typeof id === "number") {
      await prisma.hall.update({ where: { id }, data: { price: parsedPrice } });
    } else {
      return NextResponse.json({ success: false, message: "Requête invalide" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[admin/settings PATCH]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}
