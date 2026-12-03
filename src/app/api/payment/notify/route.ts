import { NextRequest, NextResponse } from "next/server";
import { settleCinetPayTransaction } from "@/lib/payment-settle";

/**
 * Webhook CinetPay — appelé à chaque changement de statut.
 * Le statut est toujours revérifié via l'API CinetPay
 * (le notify seul n'est pas une preuve suffisante).
 */
async function handle(req: NextRequest) {
  try {
    let transId: string | null = null;
    let siteId: string | null = null;

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      transId = form.get("cpm_trans_id") as string | null;
      siteId = form.get("cpm_site_id") as string | null;
    } else {
      const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
      transId = (body?.cpm_trans_id as string | undefined) ?? null;
      siteId = (body?.cpm_site_id as string | undefined) ?? null;
    }

    if (siteId && process.env.CINETPAY_SITE_ID && siteId !== process.env.CINETPAY_SITE_ID) {
      return NextResponse.json({ ok: false }, { status: 403 });
    }
    if (!transId) return NextResponse.json({ ok: true });

    await settleCinetPayTransaction(transId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[payment notify]", error);
    // Toujours 200 pour ne pas déclencher de retry infini côté CinetPay
    return NextResponse.json({ ok: true });
  }
}

export async function POST(req: NextRequest) {
  return handle(req);
}

export async function GET(req: NextRequest) {
  return handle(req);
}
