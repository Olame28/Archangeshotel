import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isGestionAuthenticated, gestionUnauthorized } from "@/lib/gestion-auth";
import { writeFile, mkdir, unlink } from "fs/promises";
import { join, normalize, extname } from "path";
import { existsSync } from "fs";
import crypto from "node:crypto";

const UPLOAD_DIR = join(process.cwd(), "public", "uploads");
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 Mo

const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const ALLOWED_CATEGORIES = new Set([
  "hero",
  "gallery",
  "restaurant",
  "rooms",
  "halls",
  "events",
  "lake",
  "excursion",
  "activities",
  "hotel",
  "photoshoot",
]);

export async function GET(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const where = category ? { category } : {};

    const images = await prisma.image.findMany({
      where,
      orderBy: { order: "asc" },
    });

    return NextResponse.json({ success: true, images });
  } catch (error) {
    console.error("[gestion/images GET]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const category = String(formData.get("category") || "").trim();
    const alt = String(formData.get("alt") || "").trim().slice(0, 200);
    const order = parseInt(String(formData.get("order") || "0"), 10) || 0;

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, message: "Fichier requis" }, { status: 400 });
    }
    if (!ALLOWED_CATEGORIES.has(category)) {
      return NextResponse.json({ success: false, message: "Catégorie invalide" }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ success: false, message: "Fichier trop volumineux (max 5 Mo)" }, { status: 400 });
    }

    const ext = ALLOWED_MIME[file.type];
    if (!ext) {
      return NextResponse.json(
        { success: false, message: "Format non supporté (JPG, PNG, WebP ou GIF uniquement)" },
        { status: 400 }
      );
    }
    // Garde-fou : l'extension du nom d'origine doit correspondre au type déclaré
    if (extname(file.name).toLowerCase() !== ext && file.type !== "image/jpeg") {
      // jpeg peut être .jpg ou .jpeg
      if (!(file.type === "image/jpeg" && [".jpg", ".jpeg"].includes(extname(file.name).toLowerCase()))) {
        return NextResponse.json({ success: false, message: "Extension de fichier invalide" }, { status: 400 });
      }
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true });
    }

    const filename = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    const filepath = join(UPLOAD_DIR, filename);

    // Sécurité supplémentaire : le chemin résolu doit rester dans UPLOAD_DIR
    if (!normalize(filepath).startsWith(normalize(UPLOAD_DIR))) {
      return NextResponse.json({ success: false, message: "Chemin invalide" }, { status: 400 });
    }

    await writeFile(filepath, buffer);

    const image = await prisma.image.create({
      data: {
        filename,
        url: `/uploads/${filename}`,
        category,
        alt: alt || undefined,
        order,
      },
    });

    return NextResponse.json({ success: true, image });
  } catch (error) {
    console.error("[gestion/images POST]", error);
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

    const image = await prisma.image.findUnique({ where: { id } });
    await prisma.image.delete({ where: { id } });

    // Supprime aussi le fichier physique s'il s'agit d'un upload local
    if (image?.url?.startsWith("/uploads/")) {
      const filename = image.url.replace("/uploads/", "");
      const filepath = join(UPLOAD_DIR, filename);
      if (normalize(filepath).startsWith(normalize(UPLOAD_DIR)) && existsSync(filepath)) {
        await unlink(filepath).catch(() => {});
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[gestion/images DELETE]", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}
