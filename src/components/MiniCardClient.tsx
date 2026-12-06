"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Award,
  BookmarkPlus,
  Check,
  Copy,
  Maximize2,
  RefreshCw,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import {
  BUSINESS_CONFIG,
  MAX_STAMPS,
  MID_MILESTONE_STAMP,
} from "@/lib/config";
import type { PublicCardDTO } from "@/lib/types";
import { QrCodeImage } from "@/components/QrCodeImage";
import {
  HandrollIcon,
  HashiIcon,
  MakiStampIcon,
  NigiriIcon,
  SodaCanIcon,
} from "@/components/SushiIcons";

interface MiniCardClientProps {
  initialCard: PublicCardDTO;
  isNewRegistration: boolean;
}

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function MiniCardClient({
  initialCard,
  isNewRegistration,
}: MiniCardClientProps) {
  const [card, setCard] = useState<PublicCardDTO>(initialCard);
  const [cardUrl, setCardUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [showQrZoom, setShowQrZoom] = useState(false);
  const [showSaveTip, setShowSaveTip] = useState(isNewRegistration);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    setCardUrl(`${window.location.origin}/card/${card.token}`);
  }, [card.token]);

  const refreshCard = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch(`/api/cards/${card.token}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { card?: PublicCardDTO };
        if (data.card) {
          setCard(data.card);
        }
      }
    } catch {
      // Ignoramos fallos transitorios en polling en segundo plano
    } finally {
      setIsRefreshing(false);
    }
  }, [card.token]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshCard();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [refreshCard]);

  async function handleCopyLink() {
    const targetUrl = cardUrl || window.location.href;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback silencioso
    }
  }

  async function handleShareOrSave() {
    const targetUrl = cardUrl || window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Mini Card ${BUSINESS_CONFIG.name}`,
          text: `Mi tarjeta de fidelización de ${BUSINESS_CONFIG.name}`,
          url: targetUrl,
        });
        return;
      } catch {
        // Usuario canceló o no soportado
      }
    }
    setShowSaveTip(true);
    await handleCopyLink();
  }

  const isComplete = card.stamps >= MAX_STAMPS;
  const reachedMid = card.stamps >= MID_MILESTONE_STAMP;

  const slots = Array.from({ length: MAX_STAMPS }, (_, i) => {
    const number = i + 1;
    const isFilled = number <= card.stamps;
    const isMidMilestone = number === MID_MILESTONE_STAMP;
    const isFinalMilestone = number === MAX_STAMPS;
    const stampMeta = card.cycleStamps[i];
    return {
      number,
      isFilled,
      isMidMilestone,
      isFinalMilestone,
      dateLabel: stampMeta ? formatShortDate(stampMeta.createdAt) : null,
    };
  });

  return (
    <>
      <main className="min-h-[100dvh] flex flex-col justify-between px-3.5 py-3.5 max-w-md mx-auto gap-3">
        {/* Aviso compacto para guardar el enlace */}
        {showSaveTip && (
          <div className="rounded-2xl bg-brand-surface border border-brand-accent/50 px-3.5 py-2.5 flex items-start gap-2.5 shadow-lg">
            <BookmarkPlus className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0 text-xs leading-snug">
              <p className="font-bold text-white">
                ¡Guarda tu Mini Card de {BUSINESS_CONFIG.name}!
              </p>
              <p className="text-brand-muted mt-0.5">
                Copia este enlace o usa{" "}
                <span className="text-white font-medium">
                  &ldquo;Agregar a pantalla de inicio&rdquo;
                </span>{" "}
                para no perder tus sellos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSaveTip(false)}
              className="text-brand-muted hover:text-white p-1"
              aria-label="Cerrar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TARJETA DIGITAL SUSHIQUITA (2 FILAS x 5 CASILLAS = 10) */}
        <section
          aria-label="Mini Card de Fidelización Sushiquita"
          className={`relative overflow-hidden rounded-[26px] border p-4 shadow-2xl transition-all sushi-card-pattern ${
            isComplete
              ? "bg-gradient-to-br from-[#2a070b] via-[#120b0e] to-[#070709] border-brand-accent shadow-[0_0_34px_var(--brand-accent-glow)]"
              : "bg-gradient-to-br from-[#15151b] via-[#0d0d11] to-[#060608] border-brand-border"
          }`}
        >
          {/* Halo rojo sutil */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 w-44 h-44 rounded-full bg-brand-accent/25 blur-3xl"
          />

          {/* Cabecera con estética sushi */}
          <div className="relative flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-brand-accent/20 border border-brand-accent/45 flex items-center justify-center shrink-0">
                <NigiriIcon className="w-5 h-5 text-brand-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-red-400 flex items-center gap-1">
                  <HashiIcon className="w-3 h-3" />
                  {BUSINESS_CONFIG.tagline}
                </p>
                <h1 className="text-lg font-black text-white tracking-tight truncate leading-tight">
                  {BUSINESS_CONFIG.name}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {card.completedCards > 0 && (
                <span
                  title="Handrolls canjeados"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-white"
                >
                  <Award className="w-3.5 h-3.5 text-brand-accent" />
                  {card.completedCards}
                </span>
              )}
              <button
                type="button"
                onClick={() => void refreshCard()}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-brand-muted hover:text-white transition-colors"
                aria-label="Actualizar sellos"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    isRefreshing ? "animate-spin text-brand-accent" : ""
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Titular + Progreso */}
          <div className="relative flex items-end justify-between gap-2 pt-3 pb-2">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-brand-muted font-semibold">
                Cliente
              </p>
              <p className="text-base font-extrabold text-white truncate">
                {card.clientName}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-lg font-black text-white leading-none">
                {card.stamps}{" "}
                <span className="text-xs font-semibold text-brand-muted">
                  / {MAX_STAMPS} sellos
                </span>
              </p>
            </div>
          </div>

          {/* Barra de progreso con marca de hito en 50% (5/10) */}
          <div className="relative w-full h-2 rounded-full bg-white/10 overflow-hidden mb-3">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-700 via-red-600 to-red-500 transition-all duration-500"
              style={{ width: `${(card.stamps / MAX_STAMPS) * 100}%` }}
            />
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/40"
            />
          </div>

          {/* CUADRÍCULA DE 10 CASILLAS: 2 FILAS x 5 COLUMNAS */}
          <div className="grid grid-cols-5 gap-1.5">
            {slots.map((slot) => {
              const isSpecialEmpty =
                !slot.isFilled && (slot.isMidMilestone || slot.isFinalMilestone);

              return (
                <div
                  key={slot.number}
                  className={`relative aspect-square rounded-xl flex flex-col items-center justify-center p-1 transition-all ${
                    slot.isFilled
                      ? slot.isMidMilestone || slot.isFinalMilestone
                        ? "bg-gradient-to-br from-red-500 to-red-800 border-2 border-white/80 shadow-[0_4px_14px_rgba(220,38,38,0.5)] animate-stamp-pop"
                        : "bg-gradient-to-br from-red-600 to-red-800 border border-red-400/60 shadow-[0_3px_10px_rgba(220,38,38,0.35)] animate-stamp-pop"
                      : isSpecialEmpty
                      ? "bg-red-950/25 border border-dashed border-red-500/70"
                      : "bg-black/50 border border-dashed border-zinc-700/90"
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1.5 text-[9px] font-extrabold leading-none ${
                      slot.isFilled
                        ? "text-white/90"
                        : isSpecialEmpty
                        ? "text-red-400"
                        : "text-zinc-500"
                    }`}
                  >
                    {slot.number}
                  </span>

                  {slot.isFilled ? (
                    <>
                      <MakiStampIcon className="w-5 h-5 text-white mt-1.5" />
                      {slot.dateLabel && (
                        <span className="text-[8px] font-bold text-white/90 mt-0.5 leading-none tracking-tight">
                          {slot.dateLabel}
                        </span>
                      )}
                    </>
                  ) : slot.isMidMilestone ? (
                    <div className="flex flex-col items-center mt-1.5">
                      <SodaCanIcon className="w-4 h-4 text-red-400" />
                      <span className="text-[7px] font-extrabold uppercase text-red-300 leading-none mt-0.5">
                        350ml
                      </span>
                    </div>
                  ) : slot.isFinalMilestone ? (
                    <div className="flex flex-col items-center mt-1.5">
                      <HandrollIcon className="w-4 h-4 text-red-400" />
                      <span className="text-[7px] font-extrabold uppercase text-red-300 leading-none mt-0.5">
                        Roll
                      </span>
                    </div>
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-zinc-800 mt-1" />
                  )}
                </div>
              );
            })}
          </div>

          {/* ESTADO DE DOBLE PREMIO (5/10 y 10/10) */}
          {isComplete ? (
            <div className="mt-3 rounded-2xl bg-brand-accent px-3.5 py-2.5 flex items-center gap-2.5 text-white shadow-lg">
              <HandrollIcon className="w-6 h-6 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-black leading-tight">
                  ¡Tarjeta completa 10/10! Ganaste: {BUSINESS_CONFIG.finalReward}
                </p>
                <p className="text-[11px] text-red-100 leading-tight mt-0.5">
                  {card.midRewardClaimed
                    ? "Muestra tu QR en caja para canjear."
                    : `Muestra tu QR en caja (también tienes tu ${BUSINESS_CONFIG.midReward} pendiente).`}
                </p>
              </div>
            </div>
          ) : reachedMid ? (
            <div className="mt-3 space-y-1.5">
              {!card.midRewardClaimed ? (
                <div className="rounded-2xl bg-red-950/75 border border-brand-accent px-3 py-2 flex items-center gap-2.5">
                  <SodaCanIcon className="w-5 h-5 text-red-400 shrink-0 animate-pulse" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-white leading-tight">
                      ¡Hito 5/10! Ganaste: {BUSINESS_CONFIG.midReward}
                    </p>
                    <p className="text-[10px] text-red-200 leading-tight mt-0.5">
                      Pídela en caja • Faltan {MAX_STAMPS - card.stamps} para{" "}
                      {BUSINESS_CONFIG.finalReward}
                    </p>
                  </div>
                  <Sparkles className="w-4 h-4 text-red-400 shrink-0" />
                </div>
              ) : (
                <div className="rounded-xl bg-black/40 border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-emerald-400 font-semibold truncate">
                    ✓ {BUSINESS_CONFIG.midReward} canjeada
                  </span>
                  <span className="text-white font-bold shrink-0">
                    Faltan {MAX_STAMPS - card.stamps} → {BUSINESS_CONFIG.finalReward}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-3 pt-2.5 border-t border-white/10 grid grid-cols-2 gap-2 text-[10px]">
              <div className="flex items-center gap-1.5 text-zinc-300 min-w-0">
                <SodaCanIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                <span className="truncate">
                  <strong className="text-white">5/10:</strong>{" "}
                  {BUSINESS_CONFIG.midReward}
                </span>
              </div>
              <div className="flex items-center justify-end gap-1.5 text-zinc-300 min-w-0">
                <HandrollIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                <span className="truncate">
                  <strong className="text-white">10/10:</strong>{" "}
                  {BUSINESS_CONFIG.finalReward}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* QR DIRECTO EN PANTALLA PARA ESCANEO EN CAJA */}
        <section className="rounded-3xl bg-brand-surface border border-brand-border p-3.5 flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setShowQrZoom(true)}
            className="relative bg-white rounded-2xl p-2 shrink-0 active:scale-95 transition-transform"
            aria-label="Ampliar código QR"
          >
            {cardUrl ? (
              <QrCodeImage
                value={cardUrl}
                size={108}
                alt={`QR de ${card.clientName}`}
              />
            ) : (
              <div className="w-[108px] h-[108px] bg-zinc-200 rounded-xl animate-pulse" />
            )}
            <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-brand-accent text-white flex items-center justify-center shadow">
              <Maximize2 className="w-3 h-3" />
            </span>
          </button>

          <div className="flex-1 min-w-0 space-y-2">
            <div>
              <p className="text-xs font-bold text-white">
                {isComplete
                  ? "Muestra tu QR para tu Handroll"
                  : reachedMid && !card.midRewardClaimed
                  ? "Muestra tu QR por tu bebida"
                  : "Muestra este QR en caja"}
              </p>
              <p className="text-[11px] text-brand-muted leading-snug mt-0.5">
                Toca el QR para ampliarlo al máximo brillo.
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-bg border border-brand-border">
              <span className="text-[10px] text-brand-muted uppercase">
                Código:
              </span>
              <span className="text-xs font-mono font-bold tracking-wider text-white">
                {card.token}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="flex-1 min-h-[36px] px-2.5 rounded-xl bg-brand-elevated hover:bg-zinc-800 border border-brand-border text-xs font-semibold text-white flex items-center justify-center gap-1.5"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copiar link
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => void handleShareOrSave()}
                className="min-h-[36px] px-3 rounded-xl bg-brand-elevated hover:bg-zinc-800 border border-brand-border text-xs font-semibold text-white flex items-center justify-center gap-1.5"
                aria-label="Compartir o guardar enlace"
              >
                <Share2 className="w-3.5 h-3.5 text-brand-accent" />
                Guardar
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Modal QR ampliado a máximo contraste */}
      {showQrZoom && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Código QR ampliado"
          onClick={() => setShowQrZoom(false)}
        >
          <div
            className="w-full max-w-xs bg-white rounded-3xl p-6 flex flex-col items-center gap-3 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs font-black uppercase tracking-widest text-red-600">
              {BUSINESS_CONFIG.name}
            </p>
            <p className="text-lg font-black text-zinc-950 -mt-2">
              {card.clientName} • {card.stamps}/{MAX_STAMPS}
            </p>

            {cardUrl && (
              <QrCodeImage
                value={cardUrl}
                size={250}
                alt={`QR ampliado de ${card.clientName}`}
              />
            )}

            <p className="text-sm font-mono font-bold tracking-widest text-zinc-800 bg-zinc-100 px-3 py-1 rounded-lg">
              {card.token}
            </p>

            <button
              type="button"
              onClick={() => setShowQrZoom(false)}
              className="w-full min-h-[46px] mt-1 rounded-xl bg-zinc-950 text-white font-bold text-sm"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
