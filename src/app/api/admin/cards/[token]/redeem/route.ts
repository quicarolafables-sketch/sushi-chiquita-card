import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminCardByToken } from "@/lib/cards";
import { BUSINESS_CONFIG, MAX_STAMPS } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { extractTokenFromInput } from "@/lib/tokens";

export async function POST(
  _request: Request,
  context: { params: { token: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { error: "No autorizado. Inicia sesión como administrador." },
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

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const existing = await tx.loyaltyCard.findUnique({
        where: { token },
        select: { id: true, stamps: true },
      });

      if (!existing) {
        return { status: "NOT_FOUND" as const };
      }

      if (existing.stamps < MAX_STAMPS) {
        return { status: "NOT_READY" as const, stamps: existing.stamps };
      }

      const updated = await tx.loyaltyCard.updateMany({
        where: {
          id: existing.id,
          stamps: MAX_STAMPS,
        },
        data: {
          stamps: 0,
          midRewardClaimed: false,
          completedCards: { increment: 1 },
        },
      });

      if (updated.count === 0) {
        return { status: "CONFLICT" as const };
      }

      await tx.stampEvent.create({
        data: {
          cardId: existing.id,
          type: "REDEEM",
          stampNum: 0,
        },
      });

      return { status: "OK" as const };
    });

    if (outcome.status === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Tarjeta no encontrada." },
        { status: 404 }
      );
    }

    if (outcome.status === "NOT_READY") {
      return NextResponse.json(
        {
          error: `Faltan sellos para canjear la ${BUSINESS_CONFIG.finalReward} (${outcome.stamps}/${MAX_STAMPS}).`,
        },
        { status: 409 }
      );
    }

    if (outcome.status === "CONFLICT") {
      return NextResponse.json(
        { error: "El canje ya fue procesado simultáneamente." },
        { status: 409 }
      );
    }

    const card = await getAdminCardByToken(token);
    return NextResponse.json({
      card,
      message: `¡${BUSINESS_CONFIG.finalReward} canjeada y tarjeta reiniciada a 0/10!`,
    });
  } catch (error) {
    console.error("Error redeeming card:", error);
    return NextResponse.json(
      { error: "Error interno al procesar el canje." },
      { status: 500 }
    );
  }
}
