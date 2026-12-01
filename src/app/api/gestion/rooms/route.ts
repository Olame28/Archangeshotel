import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isGestionAuthenticated, gestionUnauthorized } from "@/lib/gestion-auth";

const str = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;

function validPrice(v: unknown): v is number {
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) && n >= 0 && n <= 10_000_000;
}

export async function GET(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const rooms = await prisma.room.findMany({
      orderBy: { price: "asc" },
    });

    return NextResponse.json({ success: true, rooms });
  } catch (error) {
    console.error("[gestion/rooms GET]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { name, type, price, description, image, amenities } = await req.json();

    const nameStr = str(name, 120);
    const typeStr = str(type, 40);
    if (!nameStr || !typeStr) {
      return NextResponse.json({ success: false, message: "Nom et type requis" }, { status: 400 });
    }
    if (!validPrice(price)) {
      return NextResponse.json({ success: false, message: "Prix invalide" }, { status: 400 });
    }

    const room = await prisma.room.create({
      data: {
        name: nameStr,
        type: typeStr,
        price: parseFloat(String(price)),
        description: str(description, 2000),
        image: str(image, 500),
        amenities: str(amenities, 2000),
      },
    });

    return NextResponse.json({ success: true, room });
  } catch (error) {
    console.error("[gestion/rooms POST]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { id, name, type, price, description, image, amenities } = await req.json();

    if (typeof id !== "number") {
      return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });
    }
    if (price !== undefined && !validPrice(price)) {
      return NextResponse.json({ success: false, message: "Prix invalide" }, { status: 400 });
    }

    const room = await prisma.room.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: str(name, 120) }),
        ...(type !== undefined && { type: str(type, 40) }),
        ...(price !== undefined && { price: parseFloat(String(price)) }),
        ...(description !== undefined && { description: str(description, 2000) }),
        ...(image !== undefined && { image: str(image, 500) }),
        ...(amenities !== undefined && { amenities: str(amenities, 2000) }),
      },
    });

    return NextResponse.json({ success: true, room });
  } catch (error) {
    console.error("[gestion/rooms PATCH]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { searchParams } = new URL(req.url);
    const id = parseInt(searchParams.get("id") || "", 10);

    if (Number.isNaN(id)) {
      return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });
    }

    await prisma.room.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[gestion/rooms DELETE]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}
