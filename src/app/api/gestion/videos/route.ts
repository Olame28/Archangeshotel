import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isGestionAuthenticated, gestionUnauthorized } from "@/lib/gestion-auth";

const str = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;

export async function GET(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const where = category ? { category } : {};

    const videos = await prisma.video.findMany({
      where,
      orderBy: { order: "asc" },
    });

    return NextResponse.json({ success: true, videos });
  } catch (error) {
    console.error("[gestion/videos GET]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { title, url, category, thumbnail, order } = await req.json();

    const titleStr = str(title, 200);
    const urlStr = str(url, 1000);
    const categoryStr = str(category, 60);
    if (!titleStr || !urlStr || !categoryStr) {
      return NextResponse.json({ success: false, message: "Titre, URL et catégorie requis" }, { status: 400 });
    }

    const video = await prisma.video.create({
      data: {
        title: titleStr,
        url: urlStr,
        category: categoryStr,
        thumbnail: str(thumbnail, 1000),
        order: typeof order === "number" ? order : 0,
      },
    });

    return NextResponse.json({ success: true, video });
  } catch (error) {
    console.error("[gestion/videos POST]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { id, title, url, category, thumbnail, order } = await req.json();

    if (typeof id !== "string" || !id) {
      return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });
    }

    const video = await prisma.video.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: str(title, 200) }),
        ...(url !== undefined && { url: str(url, 1000) }),
        ...(category !== undefined && { category: str(category, 60) }),
        ...(thumbnail !== undefined && { thumbnail: str(thumbnail, 1000) }),
        ...(order !== undefined && { order: typeof order === "number" ? order : 0 }),
      },
    });

    return NextResponse.json({ success: true, video });
  } catch (error) {
    console.error("[gestion/videos PATCH]", error);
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

    await prisma.video.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[gestion/videos DELETE]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}
