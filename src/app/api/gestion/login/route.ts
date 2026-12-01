import { NextRequest, NextResponse } from "next/server";
import { isGestionAuthenticated, verifyGestionPassword } from "@/lib/gestion-auth";
import { setSessionCookie } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  if (!rateLimit(`gestion-login:${clientIp(req)}`, 10, 5 * 60_000)) {
    return NextResponse.json({ success: false, message: "Trop de tentatives" }, { status: 429 });
  }

  try {
    const { password } = await req.json();

    if (!verifyGestionPassword(password)) {
      return NextResponse.json({ success: false, message: "Mot de passe incorrect" }, { status: 401 });
    }

    const response = NextResponse.json({ success: true });
    setSessionCookie(response, "gestion");
    return response;
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  return NextResponse.json({ authenticated: isGestionAuthenticated(req) });
}
