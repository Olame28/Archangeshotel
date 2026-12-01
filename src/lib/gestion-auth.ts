import type { NextRequest } from "next/server";
import { isAuthenticated, verifyPassword } from "@/lib/auth";

export function isGestionAuthenticated(req: NextRequest): boolean {
  return isAuthenticated(req, "gestion");
}

export function verifyGestionPassword(password: unknown): boolean {
  return verifyPassword("gestion", password);
}

export function gestionUnauthorized() {
  return Response.json({ success: false, message: "Unauthorized" }, { status: 401 });
}
