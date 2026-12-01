import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated, setSessionCookie, verifyPassword } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  if (!rateLimit(`admin-login:${clientIp(req)}`, 10, 5 * 60_000)) {
    return NextResponse.json({ success: false, message: "Trop de tentatives" }, { status: 429 });
  }

  try {
    const { password } = await req.json();

    if (!verifyPassword("admin", password)) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    const response = NextResponse.json({ success: true });
    setSessionCookie(response, "admin");
    return response;
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  return NextResponse.json({ authenticated: isAuthenticated(req, "admin") });
}
