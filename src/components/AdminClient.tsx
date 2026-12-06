"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  History,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  BUSINESS_CONFIG,
  MAX_STAMPS,
  MID_MILESTONE_STAMP,
} from "@/lib/config";
import { extractTokenFromInput } from "@/lib/token-parser";
import type { AdminCardDTO } from "@/lib/types";
import { QrScanner } from "@/components/QrScanner";
import {
  HandrollIcon,
  MakiStampIcon,
  NigiriIcon,
  SodaCanIcon,
} from "@/components/SushiIcons";

interface AdminClientProps {
  initialAuthenticated: boolean;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminClient({ initialAuthenticated }: AdminClientProps) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuthenticated);

  // Login PIN
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Escáner y tarjeta activa
  const [scannerActive, setScannerActive] = useState(true);
  const [manualInput, setManualInput] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [activeCard, setActiveCard] = useState<AdminCardDTO | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmRedeem, setConfirmRedeem] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (loginLoading) return;
    setLoginError(null);
    setLoginLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setLoginError(data.error || "PIN incorrecto.");
        setLoginLoading(false);
        return;
      }

      setPin("");
      setIsAuthenticated(true);
      setLoginLoading(false);
      router.refresh();
    } catch {
      setLoginError("Error de red al validar el PIN.");
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setIsAuthenticated(false);
    setActiveCard(null);
    setFeedback(null);
    router.refresh();
  }

  async function loadCardByRawInput(raw: string) {
    const token = extractTokenFromInput(raw);
    if (!token) {
      setFeedback({
        type: "error",
        text: "Código o QR inválido. Verifica e intenta nuevamente.",
      });
      return;
    }

    setLookupLoading(true);
    setFeedback(null);
    setConfirmRedeem(false);

    try {
      const res = await fetch(`/api/admin/cards/${token}`, {
        cache: "no-store",
      });

      if (res.status === 401) {
        setIsAuthenticated(false);
        setActiveCard(null);
        setLookupLoading(false);
        return;
      }

      const data = (await res.json()) as {
        card?: AdminCardDTO;
        error?: string;
      };

      if (!res.ok || !data.card) {
        setFeedback({
          type: "error",
          text: data.error || "No se encontró esa tarjeta.",
        });
        setLookupLoading(false);
        return;
      }

      setActiveCard(data.card);
      setScannerActive(false);
      setManualInput("");
    } catch {
      setFeedback({
        type: "error",
        text: "Error de conexión al consultar la tarjeta.",
      });
    } finally {
      setLookupLoading(false);
    }
  }

  async function handleAddStamp() {
    if (!activeCard || actionLoading) return;
    setActionLoading(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/cards/${activeCard.token}/stamp`, {
        method: "POST",
      });

      if (res.status === 401) {
        setIsAuthenticated(false);
        setActiveCard(null);
        setActionLoading(false);
        return;
      }

      const data = (await res.json()) as {
        card?: AdminCardDTO;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.card) {
        setFeedback({
          type: "error",
          text: data.error || "No se pudo agregar el sello.",
        });
        setActionLoading(false);
        return;
      }

      setActiveCard(data.card);
      setFeedback({
        type: "success",
        text: data.message || "Sello agregado correctamente.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Error de conexión al agregar sello.",
      });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleRedeemMid() {
    if (!activeCard || actionLoading) return;
    setActionLoading(true);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/admin/cards/${activeCard.token}/redeem-mid`,
        {
          method: "POST",
        }
      );

      if (res.status === 401) {
        setIsAuthenticated(false);
        setActiveCard(null);
        setActionLoading(false);
        return;
      }

      const data = (await res.json()) as {
        card?: AdminCardDTO;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.card) {
        setFeedback({
          type: "error",
          text: data.error || "No se pudo registrar la entrega de bebida.",
        });
        setActionLoading(false);
        return;
      }

      setActiveCard(data.card);
      setFeedback({
        type: "success",
        text: data.message || "Bebida de 350 ml registrada como entregada.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Error de conexión al registrar la bebida.",
      });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleRedeemFinal() {
    if (!activeCard || actionLoading) return;
    setActionLoading(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/cards/${activeCard.token}/redeem`, {
        method: "POST",
      });

      if (res.status === 401) {
        setIsAuthenticated(false);
        setActiveCard(null);
        setActionLoading(false);
        return;
      }

      const data = (await res.json()) as {
        card?: AdminCardDTO;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.card) {
        setFeedback({
          type: "error",
          text: data.error || "No se pudo canjear la promo.",
        });
        setActionLoading(false);
        return;
      }

      setActiveCard(data.card);
      setConfirmRedeem(false);
      setFeedback({
        type: "success",
        text: data.message || "¡Promo de Handroll canjeada y tarjeta reiniciada!",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Error de conexión al canjear el premio.",
      });
    } finally {
      setActionLoading(false);
    }
  }

  function handleResetToScanner() {
    setActiveCard(null);
    setFeedback(null);
    setConfirmRedeem(false);
    setScannerActive(true);
  }

  // PANTALLA DE LOGIN PIN
  if (!isAuthenticated) {
    return (
      <main className="min-h-[100dvh] flex flex-col justify-center px-4 py-8 max-w-md mx-auto">
        <div className="rounded-3xl bg-brand-surface sushi-card-pattern border border-brand-border p-6 space-y-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-accent/20 border border-brand-accent/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-brand-accent" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-brand-accent">
                Caja Protegida
              </p>
              <h1 className="text-xl font-black text-white">
                Admin • {BUSINESS_CONFIG.name}
              </h1>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-pin"
                className="block text-sm font-semibold text-white"
              >
                PIN o contraseña de administrador
              </label>
              <div className="relative">
                <KeyRound className="w-5 h-5 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-pin"
                  type={showPin ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Ingresa el PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full min-h-[56px] pl-11 pr-12 rounded-2xl bg-brand-bg border border-brand-border text-white text-lg font-mono tracking-widest placeholder:font-sans placeholder:tracking-normal placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-brand-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-white"
                  aria-label={showPin ? "Ocultar PIN" : "Mostrar PIN"}
                >
                  {showPin ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-950/70 border border-red-700 text-red-200 text-sm font-semibold"
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full min-h-[56px] rounded-2xl bg-brand-accent hover:bg-brand-accent-hover disabled:opacity-60 text-white font-bold text-base flex items-center justify-center gap-2 shadow-[0_0_24px_var(--brand-accent-glow)]"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verificando...
                </>
              ) : (
                "Entrar al Panel"
              )}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // PANEL ADMIN AUTENTICADO
  const stamps = activeCard?.stamps ?? 0;
  const isFull = stamps >= MAX_STAMPS;
  const reachedMid = stamps >= MID_MILESTONE_STAMP;

  return (
    <main className="min-h-[100dvh] px-4 py-4 max-w-md mx-auto space-y-4 pb-10">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-2 pb-2 border-b border-brand-border">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-brand-accent/20 border border-brand-accent/40 flex items-center justify-center shrink-0">
            <NigiriIcon className="w-5 h-5 text-brand-accent" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent">
              Panel Caja
            </p>
            <h1 className="text-lg font-black text-white truncate leading-tight">
              {BUSINESS_CONFIG.name}
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="min-h-[40px] px-3 rounded-xl bg-brand-surface border border-brand-border text-xs font-semibold text-brand-muted hover:text-white flex items-center gap-1.5 shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Salir
        </button>
      </header>

      {/* Mensajes de estado */}
      {feedback && (
        <div
          role="status"
          className={`rounded-2xl p-4 border flex items-start gap-3 ${
            feedback.type === "success"
              ? "bg-emerald-950/75 border-emerald-500/70 text-emerald-100"
              : "bg-red-950/80 border-red-600 text-red-100"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
          )}
          <p className="text-sm font-bold leading-snug">{feedback.text}</p>
        </div>
      )}

      {/* TARJETA ESCANEADA */}
      {activeCard ? (
        <section className="space-y-4">
          <div className="rounded-3xl bg-brand-surface sushi-card-pattern border border-brand-border p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-brand-muted font-bold">
                  Cliente identificado
                </p>
                <h2 className="text-2xl font-black text-white truncate mt-0.5">
                  {activeCard.clientName}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-brand-bg border border-brand-border text-zinc-300">
                    {activeCard.token}
                  </span>
                  {activeCard.contact && (
                    <span className="text-xs text-brand-muted truncate">
                      {activeCard.contact}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-elevated border border-brand-border text-xs font-bold text-white">
                  <Award className="w-3.5 h-3.5 text-brand-accent" />
                  {activeCard.completedCards} ciclos
                </span>
              </div>
            </div>

            {/* Progreso 10 casillas (2 filas x 5 columnas) */}
            <div className="rounded-2xl bg-brand-bg border border-brand-border p-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                  Sellos actuales
                </span>
                <span className="text-3xl font-black text-white">
                  {activeCard.stamps}{" "}
                  <span className="text-base font-bold text-brand-muted">
                    / {MAX_STAMPS}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {Array.from({ length: MAX_STAMPS }, (_, i) => {
                  const num = i + 1;
                  const filled = num <= activeCard.stamps;
                  const isMid = num === MID_MILESTONE_STAMP;
                  const isFinal = num === MAX_STAMPS;
                  return (
                    <div
                      key={num}
                      className={`h-11 rounded-xl flex flex-col items-center justify-center font-bold text-[10px] ${
                        filled
                          ? "bg-brand-accent text-white shadow border border-red-400/50"
                          : isMid || isFinal
                          ? "bg-red-950/30 text-red-300 border border-dashed border-red-500/70"
                          : "bg-brand-elevated text-zinc-500 border border-zinc-800"
                      }`}
                    >
                      {filled ? (
                        <MakiStampIcon className="w-4 h-4 text-white" />
                      ) : isMid ? (
                        <SodaCanIcon className="w-4 h-4 text-red-400" />
                      ) : isFinal ? (
                        <HandrollIcon className="w-4 h-4 text-red-400" />
                      ) : (
                        num
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ESTADO DEL HITO 5/10: BEBIDA DE 350 ML (LATA) */}
            {reachedMid && (
              <div
                className={`rounded-2xl p-3.5 border space-y-2.5 ${
                  activeCard.midRewardClaimed
                    ? "bg-brand-bg border-emerald-700/50"
                    : "bg-red-950/60 border-brand-accent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      activeCard.midRewardClaimed
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-brand-accent text-white"
                    }`}
                  >
                    {activeCard.midRewardClaimed ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <SodaCanIcon className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-white">
                      {activeCard.midRewardClaimed
                        ? `✓ ${BUSINESS_CONFIG.midReward} entregada (5/10)`
                        : `¡Hito 5/10! Premio disponible: ${BUSINESS_CONFIG.midReward}`}
                    </p>
                    <p className="text-[11px] text-brand-muted">
                      {activeCard.midRewardClaimed
                        ? "Ya fue marcada en este ciclo."
                        : "Marca la entrega si se la das ahora (no reinicia sellos)."}
                    </p>
                  </div>
                </div>

                {!activeCard.midRewardClaimed && (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => void handleRedeemMid()}
                    className="w-full min-h-[46px] rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-60 text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-2"
                  >
                    <SodaCanIcon className="w-4 h-4 text-red-600" />
                    Marcar Bebida 350 ml Entregada
                  </button>
                )}
              </div>
            )}

            {/* ACCIÓN PRINCIPAL: SUMAR SELLO (+1) O CANJEAR PROMO DE HANDROLL (10/10) */}
            {!isFull ? (
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => void handleAddStamp()}
                className="w-full min-h-[68px] rounded-2xl bg-brand-accent hover:bg-brand-accent-hover disabled:opacity-60 active:scale-[0.99] transition-all text-white font-black text-lg flex items-center justify-center gap-2.5 shadow-[0_0_28px_var(--brand-accent-glow)]"
              >
                {actionLoading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Guardando sello...
                  </>
                ) : (
                  <>
                    <Plus className="w-6 h-6 stroke-[3]" />
                    Agregar Sello (+1)
                  </>
                )}
              </button>
            ) : (
              <div className="space-y-3">
                <div className="rounded-2xl bg-red-950/70 border border-brand-accent p-3.5 flex items-center gap-3">
                  <HandrollIcon className="w-7 h-7 text-brand-accent shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-black text-white">
                      ¡10/10 Tarjeta Completa!
                    </p>
                    <p className="text-xs text-red-200 truncate">
                      Premio final: {BUSINESS_CONFIG.finalReward}
                    </p>
                  </div>
                </div>

                {!confirmRedeem ? (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => setConfirmRedeem(true)}
                    className="w-full min-h-[68px] rounded-2xl bg-white hover:bg-zinc-200 text-zinc-950 font-black text-base flex items-center justify-center gap-2 shadow-xl active:scale-[0.99] transition-all px-3"
                  >
                    <RotateCcw className="w-5 h-5 shrink-0" />
                    Canjear {BUSINESS_CONFIG.finalReward} y Reiniciar
                  </button>
                ) : (
                  <div className="rounded-2xl bg-brand-bg border border-white/30 p-3.5 space-y-2.5">
                    <p className="text-xs font-bold text-white text-center">
                      ¿Confirmas la entrega de la{" "}
                      <span className="text-red-400">
                        {BUSINESS_CONFIG.finalReward}
                      </span>
                      ? La tarjeta volverá a 0/10.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => setConfirmRedeem(false)}
                        className="min-h-[48px] rounded-xl bg-brand-elevated text-white font-bold text-sm"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => void handleRedeemFinal()}
                        className="min-h-[48px] rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white font-black text-sm flex items-center justify-center gap-1.5"
                      >
                        {actionLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          "Sí, Canjear"
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Historial reciente */}
          {activeCard.recentEvents.length > 0 && (
            <div className="rounded-2xl bg-brand-surface border border-brand-border p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-muted">
                <History className="w-4 h-4 text-brand-accent" />
                Últimos movimientos
              </div>
              <ul className="space-y-1.5">
                {activeCard.recentEvents.slice(0, 6).map((ev) => (
                  <li
                    key={ev.id}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-brand-border/50 last:border-0"
                  >
                    <span className="font-semibold text-white">
                      {ev.type === "REDEEM"
                        ? `🍣 ${BUSINESS_CONFIG.finalReward} canjeada (reinicio)`
                        : ev.type === "REDEEM_MID"
                        ? `🥤 ${BUSINESS_CONFIG.midReward} entregada`
                        : `✓ Sello #${ev.stampNum}`}
                    </span>
                    <span className="font-mono text-brand-muted">
                      {formatDateTime(ev.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={handleResetToScanner}
            className="w-full min-h-[54px] rounded-2xl bg-brand-elevated hover:bg-zinc-800 border border-brand-border text-white font-bold text-base flex items-center justify-center gap-2"
          >
            <QrCode className="w-5 h-5 text-brand-accent" />
            Escanear Otro Cliente
          </button>
        </section>
      ) : (
        /* ESCÁNER + INGRESO MANUAL */
        <section className="space-y-4">
          <QrScanner
            active={scannerActive}
            onToggleActive={() => setScannerActive((v) => !v)}
            onScan={(text) => {
              void loadCardByRawInput(text);
            }}
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadCardByRawInput(manualInput);
            }}
            className="rounded-3xl bg-brand-surface border border-brand-border p-4 space-y-3"
          >
            <label
              htmlFor="manual-token"
              className="block text-sm font-bold text-white"
            >
              Ingreso manual (código o enlace)
            </label>
            <div className="flex gap-2">
              <input
                id="manual-token"
                type="text"
                placeholder="Ej. AB34CD56EF"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                className="flex-1 min-w-0 min-h-[52px] px-4 rounded-xl bg-brand-bg border border-brand-border text-white font-mono text-sm uppercase placeholder:normal-case placeholder:font-sans placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
              <button
                type="submit"
                disabled={lookupLoading || !manualInput.trim()}
                className="min-h-[52px] px-5 rounded-xl bg-brand-accent hover:bg-brand-accent-hover disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-1.5 shrink-0"
              >
                {lookupLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Buscar
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      )}
    </main>
  );
}
