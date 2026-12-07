import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminCardByToken } from "@/lib/cards";
import { extractTokenFromInput } from "@/lib/tokens";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: { token: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { error: "Sesión de administrador no autorizada." },
      { status: 401 }
    );
  }

  const token = extractTokenFromInput(context.params.token);
  if (!token) {
    return NextResponse.json(
      { error: "Código de tarjeta inválido." },
      { status: 400 }
    );
  }

  const card = await getAdminCardByToken(token);
  if (!card) {
    return NextResponse.json(
      { error: "No existe ninguna Mini Card con ese código." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    { card },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
