import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminCardByToken } from "@/lib/cards";
import {
  BUSINESS_CONFIG,
  MAX_STAMPS,
  MID_MILESTONE_STAMP,
} from "@/lib/config";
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

      if (existing.stamps >= MAX_STAMPS) {
        return { status: "ALREADY_FULL" as const };
      }

      const updated = await tx.loyaltyCard.updateMany({
        where: {
          id: existing.id,
          stamps: existing.stamps,
        },
        data: {
          stamps: { increment: 1 },
        },
      });

      if (updated.count === 0) {
        return { status: "CONFLICT" as const };
      }

      const newStampNum = existing.stamps + 1;
      await tx.stampEvent.create({
        data: {
          cardId: existing.id,
          type: "STAMP",
          stampNum: newStampNum,
        },
      });

      return { status: "OK" as const, stampNum: newStampNum };
    });

    if (outcome.status === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Tarjeta no encontrada." },
        { status: 404 }
      );
    }

    if (outcome.status === "ALREADY_FULL") {
      return NextResponse.json(
        {
          error: `La tarjeta ya tiene ${MAX_STAMPS}/${MAX_STAMPS} sellos. Canjea la ${BUSINESS_CONFIG.finalReward} primero.`,
        },
        { status: 409 }
      );
    }

    if (outcome.status === "CONFLICT") {
      return NextResponse.json(
        { error: "La tarjeta se actualizó simultáneamente. Intenta de nuevo." },
        { status: 409 }
      );
    }

    const card = await getAdminCardByToken(token);
    let message = `Sello #${outcome.stampNum} agregado correctamente.`;
    if (outcome.stampNum === MID_MILESTONE_STAMP) {
      message = `¡Sello #5 agregado! Desbloqueó: ${BUSINESS_CONFIG.midReward}.`;
    } else if (outcome.stampNum === MAX_STAMPS) {
      message = `¡Sello #10 agregado! Tarjeta completa para canjear: ${BUSINESS_CONFIG.finalReward}.`;
    }

    return NextResponse.json({
      card,
      message,
    });
  } catch (error) {
    console.error("Error adding stamp:", error);
    return NextResponse.json(
      { error: "Error interno al agregar el sello." },
      { status: 500 }
    );
  }
}
