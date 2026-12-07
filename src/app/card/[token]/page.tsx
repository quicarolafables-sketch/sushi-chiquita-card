import Link from "next/link";
import type { Metadata } from "next";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { BUSINESS_CONFIG } from "@/lib/config";
import { getPublicCardByToken } from "@/lib/cards";
import { extractTokenFromInput } from "@/lib/tokens";
import { MiniCardClient } from "@/components/MiniCardClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { token: string };
}): Promise<Metadata> {
  const token = extractTokenFromInput(params.token);
  const card = token ? await getPublicCardByToken(token) : null;
  return {
    title: card
      ? `${card.clientName} — ${BUSINESS_CONFIG.name}`
      : `Mini Card — ${BUSINESS_CONFIG.name}`,
  };
}

export default async function CardPage({
  params,
  searchParams,
}: {
  params: { token: string };
  searchParams: { new?: string };
}) {
  const token = extractTokenFromInput(params.token);
  const card = token ? await getPublicCardByToken(token) : null;

  if (!card) {
    return (
      <main className="min-h-[100dvh] flex flex-col items-center justify-center px-5 text-center max-w-md mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-brand-accent/15 border border-brand-accent/40 flex items-center justify-center mb-4">
          <AlertCircle className="w-7 h-7 text-brand-accent" />
        </div>
        <h1 className="text-2xl font-extrabold text-white">
          Tarjeta no encontrada
        </h1>
        <p className="text-sm text-brand-muted mt-2 mb-6">
          El enlace de esta Mini Card no es válido o ya no existe. Puedes crear una nueva tarjeta en segundos.
        </p>
        <Link
          href="/registro"
          className="w-full min-h-[52px] rounded-2xl bg-brand-accent hover:bg-brand-accent-hover text-white font-bold flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Ir al Registro
        </Link>
      </main>
    );
  }

  return (
    <MiniCardClient
      initialCard={card}
      isNewRegistration={searchParams.new === "1"}
    />
  );
}
