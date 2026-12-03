import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isGestionAuthenticated, gestionUnauthorized } from "@/lib/gestion-auth";

function str(v: unknown, max = 200): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
}

export async function GET(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();
  const items = await prisma.paymentMethod.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ success: true, items });
}

export async function POST(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();
  const body = await req.json();
  const name = str(body.name, 80);
  if (!name) return NextResponse.json({ success: false, message: "Nom requis" }, { status: 400 });

  const slug =
    str(body.id, 60) ||
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const count = await prisma.paymentMethod.count();
  const item = await prisma.paymentMethod.create({
    data: {
      id: slug || `pm-${Date.now()}`,
      name,
      provider: str(body.provider, 80),
      icon: str(body.icon, 40) || "CreditCard",
      colorFrom: str(body.colorFrom, 20) || "#0d1117",
      colorTo: str(body.colorTo, 20) || "#1a2230",
      available: body.available !== false,
      description: str(body.description, 300) || "",
      order: typeof body.order === "number" ? body.order : count,
    },
  });
  return NextResponse.json({ success: true, item });
}

export async function PATCH(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();
  const body = await req.json();
  const id = str(body.id, 60);
  if (!id) return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });

  const data: Record<string, unknown> = {};
  for (const k of ["name", "provider", "icon", "colorFrom", "colorTo", "description"] as const) {
    const v = str(body[k], k === "description" ? 300 : 80);
    if (v !== undefined) data[k] = v;
  }
  if (typeof body.available === "boolean") data.available = body.available;
  if (typeof body.order === "number") data.order = body.order;

  const item = await prisma.paymentMethod.update({ where: { id }, data });
  return NextResponse.json({ success: true, item });
}

export async function DELETE(req: NextRequest) {
  if (!isGestionAuthenticated(req)) return gestionUnauthorized();
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ success: false, message: "ID requis" }, { status: 400 });
  await prisma.paymentMethod.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
