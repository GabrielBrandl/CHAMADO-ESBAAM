import { NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "unknown").toLowerCase();
  const rl = rateLimit(`login:${ip}:${email}`, 8, 5 * 60_000);

  if (!rl.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: `Muitas tentativas de login. Aguarde ${rl.retryAfterSec}s.`,
        retryAfterSec: rl.retryAfterSec,
      },
      { status: 429 }
    );
  }

  return NextResponse.json({ ok: true });
}
