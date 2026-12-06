import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateCardToken } from "@/lib/tokens";
import { serializePublicCard } from "@/lib/cards";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      clientName?: unknown;
      contact?: unknown;
    } | null;

    if (!body || typeof body.clientName !== "string") {
      return NextResponse.json(
        { error: "Ingresa tu nombre o apodo para crear tu tarjeta Sushiquita." },
        { status: 400 }
      );
    }

    const clientName = body.clientName.trim().replace(/\s+/g, " ");
    if (clientName.length < 2 || clientName.length > 40) {
      return NextResponse.json(
        { error: "El nombre debe tener entre 2 y 40 caracteres." },
        { status: 400 }
      );
    }

    let contact: string | null = null;
    if (typeof body.contact === "string") {
      const cleaned = body.contact.trim();
      if (cleaned.length > 0) {
        if (cleaned.length > 80) {
          return NextResponse.json(
            { error: "El teléfono o correo es demasiado largo." },
            { status: 400 }
          );
        }
        contact = cleaned;
      }
    }

    for (let attempt = 0; attempt < 5; attempt++) {
      const token = generateCardToken();
      try {
        const created = await prisma.loyaltyCard.create({
          data: {
            token,
            clientName,
            contact,
            stamps: 0,
            midRewardClaimed: false,
            completedCards: 0,
          },
          include: {
            events: {
              orderBy: { createdAt: "desc" },
              take: 40,
            },
          },
        });

        return NextResponse.json(
          { card: serializePublicCard(created) },
          { status: 201 }
        );
      } catch (err: unknown) {
        const prismaErr = err as { code?: string };
        if (prismaErr?.code === "P2002") {
          continue;
        }
        throw err;
      }
    }

    return NextResponse.json(
      { error: "No se pudo generar un código único. Intenta de nuevo." },
      { status: 500 }
    );
  } catch (error) {
    console.error("Error creating loyalty card:", error);
    return NextResponse.json(
      { error: "Error interno al crear la tarjeta." },
      { status: 500 }
    );
  }
}
