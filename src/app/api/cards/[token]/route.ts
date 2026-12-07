import { NextResponse } from "next/server";
import { getPublicCardByToken } from "@/lib/cards";
import { extractTokenFromInput } from "@/lib/tokens";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: { token: string } }
) {
  const token = extractTokenFromInput(context.params.token);
  if (!token) {
    return NextResponse.json(
      { error: "Código de tarjeta inválido." },
      { status: 400 }
    );
  }

  const card = await getPublicCardByToken(token);
  if (!card) {
    return NextResponse.json(
      { error: "Tarjeta no encontrada." },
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
