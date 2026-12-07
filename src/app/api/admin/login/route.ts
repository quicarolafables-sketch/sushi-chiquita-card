import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionToken,
  recordFailedLogin,
  verifyAdminPin,
} from "@/lib/auth";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "local";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkLoginRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Demasiados intentos. Espera ${rate.retryAfterSeconds ?? 60} segundos.`,
      },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    pin?: unknown;
  } | null;

  if (!body || typeof body.pin !== "string" || !body.pin.trim()) {
    return NextResponse.json(
      { error: "Ingresa el PIN de administrador." },
      { status: 400 }
    );
  }

  const result = verifyAdminPin(body.pin);
  if (result.misconfigured) {
    return NextResponse.json(
      {
        error:
          "El servidor no tiene configurado ADMIN_PIN en las variables de entorno.",
      },
      { status: 500 }
    );
  }

  if (!result.ok) {
    recordFailedLogin(ip);
    return NextResponse.json(
      { error: "PIN incorrecto." },
      { status: 401 }
    );
  }

  clearFailedLogins(ip);
  const sessionToken = createSessionToken();

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
  });

  return response;
}
