import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isGestionAuthenticated, gestionUnauthorized } from "@/lib/gestion-auth";

const str = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;

export async function GET(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const services = await prisma.service.findMany({
      orderBy: { order: "asc" },
    });

    return NextResponse.json({ success: true, services });
  } catch (error) {
    console.error("[gestion/services GET]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { icon, title, description, order } = await req.json();

    const iconStr = str(icon, 60);
    const titleStr = str(title, 200);
    const descStr = str(description, 1000);
    if (!iconStr || !titleStr || !descStr) {
      return NextResponse.json({ success: false, message: "Icône, titre et description requis" }, { status: 400 });
    }

    const service = await prisma.service.create({
      data: {
        icon: iconStr,
        title: titleStr,
        description: descStr,
        order: typeof order === "number" ? order : 0,
      },
    });

    return NextResponse.json({ success: true, service });
  } catch (error) {
    console.error("[gestion/services POST]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { id, icon, title, description, order } = await req.json();

    if (typeof id !== "number") {
      return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });
    }

    const service = await prisma.service.update({
      where: { id },
      data: {
        ...(icon !== undefined && { icon: str(icon, 60) }),
        ...(title !== undefined && { title: str(title, 200) }),
        ...(description !== undefined && { description: str(description, 1000) }),
        ...(order !== undefined && { order: typeof order === "number" ? order : 0 }),
      },
    });

    return NextResponse.json({ success: true, service });
  } catch (error) {
    console.error("[gestion/services PATCH]", error);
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

    await prisma.service.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[gestion/services DELETE]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}
