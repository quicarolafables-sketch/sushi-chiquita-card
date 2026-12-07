import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminCardByToken } from "@/lib/cards";
import { BUSINESS_CONFIG, MID_MILESTONE_STAMP } from "@/lib/config";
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
        select: { id: true, stamps: true, midRewardClaimed: true },
      });

      if (!existing) {
        return { status: "NOT_FOUND" as const };
      }

      if (existing.stamps < MID_MILESTONE_STAMP) {
        return { status: "NOT_READY" as const, stamps: existing.stamps };
      }

      if (existing.midRewardClaimed) {
        return { status: "ALREADY_CLAIMED" as const };
      }

      const updated = await tx.loyaltyCard.updateMany({
        where: {
          id: existing.id,
          stamps: { gte: MID_MILESTONE_STAMP },
          midRewardClaimed: false,
        },
        data: {
          midRewardClaimed: true,
        },
      });

      if (updated.count === 0) {
        return { status: "CONFLICT" as const };
      }

      await tx.stampEvent.create({
        data: {
          cardId: existing.id,
          type: "REDEEM_MID",
          stampNum: MID_MILESTONE_STAMP,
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
          error: `Aún no alcanza los ${MID_MILESTONE_STAMP} sellos (${outcome.stamps}/${MID_MILESTONE_STAMP}).`,
        },
        { status: 409 }
      );
    }

    if (outcome.status === "ALREADY_CLAIMED") {
      return NextResponse.json(
        {
          error: `La ${BUSINESS_CONFIG.midReward} de este ciclo ya fue entregada.`,
        },
        { status: 409 }
      );
    }

    if (outcome.status === "CONFLICT") {
      return NextResponse.json(
        { error: "El canje intermedio ya fue procesado." },
        { status: 409 }
      );
    }

    const card = await getAdminCardByToken(token);
    return NextResponse.json({
      card,
      message: `¡${BUSINESS_CONFIG.midReward} marcada como entregada! El cliente continúa hacia los 10 sellos.`,
    });
  } catch (error) {
    console.error("Error redeeming mid milestone:", error);
    return NextResponse.json(
      { error: "Error interno al registrar el premio de 5 sellos." },
      { status: 500 }
    );
  }
}
