import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isGestionAuthenticated, gestionUnauthorized } from "@/lib/gestion-auth";

const str = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;

function validPrice(v: unknown): boolean {
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) && n >= 0 && n <= 100_000;
}

export async function GET(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const where = category ? { category } : {};

    const menuItems = await prisma.menuItem.findMany({
      where,
      orderBy: { order: "asc" },
    });

    return NextResponse.json({ success: true, menuItems });
  } catch (error) {
    console.error("[gestion/menu GET]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { name, description, price, category, image, featured, order } = await req.json();

    const nameStr = str(name, 200);
    const categoryStr = str(category, 60);
    if (!nameStr || !categoryStr) {
      return NextResponse.json({ success: false, message: "Nom et catégorie requis" }, { status: 400 });
    }
    if (!validPrice(price)) {
      return NextResponse.json({ success: false, message: "Prix invalide" }, { status: 400 });
    }

    const menuItem = await prisma.menuItem.create({
      data: {
        name: nameStr,
        description: str(description, 1000),
        price: parseFloat(String(price)),
        category: categoryStr,
        image: str(image, 500),
        featured: Boolean(featured),
        order: typeof order === "number" ? order : 0,
      },
    });

    return NextResponse.json({ success: true, menuItem });
  } catch (error) {
    console.error("[gestion/menu POST]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { id, name, description, price, category, image, featured, order } = await req.json();

    if (typeof id !== "string" || !id) {
      return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });
    }
    if (price !== undefined && !validPrice(price)) {
      return NextResponse.json({ success: false, message: "Prix invalide" }, { status: 400 });
    }

    const menuItem = await prisma.menuItem.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: str(name, 200) }),
        ...(description !== undefined && { description: str(description, 1000) }),
        ...(price !== undefined && { price: parseFloat(String(price)) }),
        ...(category !== undefined && { category: str(category, 60) }),
        ...(image !== undefined && { image: str(image, 500) }),
        ...(featured !== undefined && { featured: Boolean(featured) }),
        ...(order !== undefined && { order: typeof order === "number" ? order : 0 }),
      },
    });

    return NextResponse.json({ success: true, menuItem });
  } catch (error) {
    console.error("[gestion/menu PATCH]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });
    }

    await prisma.menuItem.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[gestion/menu DELETE]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}
