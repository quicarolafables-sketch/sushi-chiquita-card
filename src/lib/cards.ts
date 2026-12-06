import { prisma } from "@/lib/prisma";
import type {
  AdminCardDTO,
  CycleStampDTO,
  PublicCardDTO,
  StampEventDTO,
} from "@/lib/types";

type CardWithEvents = NonNullable<
  Awaited<ReturnType<typeof queryCardWithEvents>>
>;

async function queryCardWithEvents(token: string) {
  return prisma.loyaltyCard.findUnique({
    where: { token },
    include: {
      events: {
        orderBy: { createdAt: "desc" },
        take: 40,
      },
    },
  });
}

function buildCycleStamps(card: CardWithEvents): CycleStampDTO[] {
  const active: CycleStampDTO[] = [];
  for (const ev of card.events) {
    // Solo REDEEM (canje final de 10/10) reinicia el ciclo; REDEEM_MID ocurre a mitad de ciclo
    if (ev.type === "REDEEM") {
      break;
    }
    if (ev.type === "STAMP") {
      active.push({
        stampNum: ev.stampNum,
        createdAt: ev.createdAt.toISOString(),
      });
    }
  }
  return active.reverse().slice(0, card.stamps);
}

function mapEventType(raw: string): StampEventDTO["type"] {
  if (raw === "REDEEM") return "REDEEM";
  if (raw === "REDEEM_MID") return "REDEEM_MID";
  return "STAMP";
}

export function serializePublicCard(card: CardWithEvents): PublicCardDTO {
  return {
    token: card.token,
    clientName: card.clientName,
    stamps: card.stamps,
    midRewardClaimed: card.midRewardClaimed,
    completedCards: card.completedCards,
    createdAt: card.createdAt.toISOString(),
    updatedAt: card.updatedAt.toISOString(),
    cycleStamps: buildCycleStamps(card),
  };
}

export function serializeAdminCard(card: CardWithEvents): AdminCardDTO {
  return {
    ...serializePublicCard(card),
    contact: card.contact,
    recentEvents: card.events.slice(0, 12).map((ev) => ({
      id: ev.id,
      type: mapEventType(ev.type),
      stampNum: ev.stampNum,
      createdAt: ev.createdAt.toISOString(),
    })),
  };
}

export async function getPublicCardByToken(
  token: string
): Promise<PublicCardDTO | null> {
  const normalized = token.trim().toUpperCase();
  const card = await queryCardWithEvents(normalized);
  if (!card) return null;
  return serializePublicCard(card);
}

export async function getAdminCardByToken(
  token: string
): Promise<AdminCardDTO | null> {
  const normalized = token.trim().toUpperCase();
  const card = await queryCardWithEvents(normalized);
  if (!card) return null;
  return serializeAdminCard(card);
}
