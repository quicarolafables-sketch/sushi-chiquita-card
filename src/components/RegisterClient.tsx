"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Download,
  Loader2,
  Printer,
  QrCode,
  X,
} from "lucide-react";
import QRCode from "qrcode";
import {
  BUSINESS_CONFIG,
  MAX_STAMPS,
  MID_MILESTONE_STAMP,
} from "@/lib/config";
import { QrCodeImage } from "@/components/QrCodeImage";
import {
  HandrollIcon,
  HashiIcon,
  NigiriIcon,
  SodaCanIcon,
} from "@/components/SushiIcons";

export function RegisterClient() {
  const router = useRouter();
  const [clientName, setClientName] = useState("");
  const [contact, setContact] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showQrModal, setShowQrModal] = useState(false);
  const [registroUrl, setRegistroUrl] = useState("");

  useEffect(() => {
    setRegistroUrl(`${window.location.origin}/registro`);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = clientName.trim();
    if (trimmedName.length < 2) {
      setError("Escribe tu nombre o apodo (mínimo 2 letras).");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: trimmedName,
          contact: contact.trim() || undefined,
        }),
      });

      const data = (await res.json()) as {
        card?: { token: string };
        error?: string;
      };

      if (!res.ok || !data.card?.token) {
        setError(data.error || "No se pudo crear tu Mini Card.");
        setIsSubmitting(false);
        return;
      }

      router.push(`/card/${data.card.token}?new=1`);
    } catch {
      setError("Error de conexión. Verifica tu internet e intenta de nuevo.");
      setIsSubmitting(false);
    }
  }

  async function handleDownloadPosterPng() {
    if (!registroUrl) return;
    try {
      const qrDataUrl = await QRCode.toDataURL(registroUrl, {
        width: 720,
        margin: 2,
        errorCorrectionLevel: "H",
        color: { dark: "#09090b", light: "#ffffff" },
      });

      const canvas = document.createElement("canvas");
      canvas.width = 900;
      canvas.height = 1280;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Barra superior rojo sangre
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(0, 0, canvas.width, 30);

      // Nombre del negocio
      ctx.fillStyle = "#09090b";
      ctx.font = "bold 60px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(BUSINESS_CONFIG.name.toUpperCase(), canvas.width / 2, 125);

      ctx.fillStyle = "#dc2626";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText("ESCANEA Y ACTIVA TU MINI CARD", canvas.width / 2, 178);

      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 140, 220, 620, 620);

        // Caja negra con doble premio (5 y 10 sellos)
        ctx.fillStyle = "#09090b";
        ctx.beginPath();
        ctx.roundRect(80, 880, 740, 275, 26);
        ctx.fill();

        ctx.fillStyle = "#ef4444";
        ctx.font = "bold 23px sans-serif";
        ctx.fillText(
          `AL COMPLETAR ${MID_MILESTONE_STAMP} SELLOS:`,
          canvas.width / 2,
          940
        );
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 32px sans-serif";
        ctx.fillText(BUSINESS_CONFIG.midReward, canvas.width / 2, 985);

        ctx.strokeStyle = "#27272a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(150, 1018);
        ctx.lineTo(750, 1018);
        ctx.stroke();

        ctx.fillStyle = "#ef4444";
        ctx.font = "bold 23px sans-serif";
        ctx.fillText(
          `AL COMPLETAR ${MAX_STAMPS} SELLOS:`,
          canvas.width / 2,
          1066
        );
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 36px sans-serif";
        ctx.fillText(BUSINESS_CONFIG.finalReward, canvas.width / 2, 1114);

        ctx.fillStyle = "#71717a";
        ctx.font = "22px monospace";
        ctx.fillText(registroUrl, canvas.width / 2, 1220);

        const link = document.createElement("a");
        link.download = `qr-registro-${BUSINESS_CONFIG.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
      };
      img.src = qrDataUrl;
    } catch (err) {
      console.error("Failed to generate PNG poster:", err);
    }
  }

  return (
    <>
      <main className="no-print min-h-[100dvh] flex flex-col justify-between px-4 py-5 max-w-md mx-auto">
        <div className="space-y-4 my-auto">
          {/* Encabezado temático Sushiquita */}
          <div className="space-y-2 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-accent/15 border border-brand-accent/40 text-xs font-bold text-red-400 uppercase tracking-wider">
              <HashiIcon className="w-3.5 h-3.5" />
              {BUSINESS_CONFIG.tagline}
            </div>
            <div className="flex items-center justify-center gap-2.5">
              <NigiriIcon className="w-7 h-7 text-brand-accent" />
              <h1 className="text-3xl font-black tracking-tight text-white">
                {BUSINESS_CONFIG.name}
              </h1>
            </div>
            <p className="text-sm text-brand-muted">
              Crea tu Mini Card en 10 segundos y suma sellos en cada pedido.
            </p>
          </div>

          {/* Doble premio: casilla 5 y casilla 10 */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-brand-surface border border-brand-border p-3 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-accent/15 border border-brand-accent/40 flex items-center justify-center shrink-0">
                <SodaCanIcon className="w-5 h-5 text-brand-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-red-400">
                  {MID_MILESTONE_STAMP} Sellos
                </p>
                <p className="text-xs font-bold text-white leading-tight">
                  {BUSINESS_CONFIG.midReward}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-red-950/60 to-brand-surface border border-brand-accent/50 p-3 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-accent flex items-center justify-center shrink-0">
                <HandrollIcon className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-red-300">
                  {MAX_STAMPS} Sellos
                </p>
                <p className="text-xs font-extrabold text-white leading-tight">
                  {BUSINESS_CONFIG.finalReward}
                </p>
              </div>
            </div>
          </div>

          {/* Formulario rápido */}
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-brand-surface sushi-card-pattern border border-brand-border p-5 space-y-4 shadow-2xl"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="clientName"
                className="block text-sm font-semibold text-white"
              >
                Tu nombre o apodo <span className="text-brand-accent">*</span>
              </label>
              <input
                id="clientName"
                name="clientName"
                type="text"
                required
                maxLength={40}
                autoComplete="name"
                placeholder="Ej. Camila o Cami"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full min-h-[52px] px-4 rounded-xl bg-brand-bg border border-brand-border text-white placeholder:text-zinc-500 text-base focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact"
                className="block text-sm font-medium text-brand-muted"
              >
                Teléfono o correo{" "}
                <span className="text-xs text-zinc-500">(opcional)</span>
              </label>
              <input
                id="contact"
                name="contact"
                type="text"
                maxLength={80}
                placeholder="Ej. +56 9 1234 5678 o tu@correo.com"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-brand-bg border border-brand-border text-white placeholder:text-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-950/70 border border-red-700/70 text-red-200 text-sm font-medium"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[56px] rounded-2xl bg-brand-accent hover:bg-brand-accent-hover disabled:opacity-60 active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-base font-extrabold text-white shadow-[0_0_24px_var(--brand-accent-glow)]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creando tu Mini Card...
                </>
              ) : (
                <>
                  Obtener mi Mini Card
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Botón para mostrar / descargar / imprimir el QR fijo del local */}
        <div className="pt-5 text-center">
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-surface hover:bg-brand-elevated border border-brand-border text-xs font-semibold text-brand-muted hover:text-white transition-colors"
          >
            <QrCode className="w-4 h-4 text-brand-accent" />
            Mostrar / Imprimir QR de Registro del Local
          </button>
        </div>
      </main>

      {/* Modal QR imprimible para el mostrador */}
      {showQrModal && (
        <div
          className="no-print fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="QR de Registro del Local"
        >
          <div className="w-full max-w-sm rounded-3xl bg-brand-surface border border-brand-border p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">
                  QR Público — {BUSINESS_CONFIG.name}
                </h2>
                <p className="text-xs text-brand-muted">
                  Ponlo en tu mostrador para nuevos clientes
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="w-9 h-9 rounded-full bg-brand-elevated flex items-center justify-center text-brand-muted hover:text-white"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white rounded-2xl p-4 flex flex-col items-center gap-2">
              {registroUrl && (
                <QrCodeImage
                  value={registroUrl}
                  size={220}
                  alt="Código QR para registro de clientes"
                />
              )}
              <p className="text-[11px] font-mono text-zinc-600 break-all text-center">
                {registroUrl}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadPosterPng}
                className="min-h-[48px] rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Descargar PNG
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[48px] rounded-xl bg-brand-elevated hover:bg-zinc-800 border border-brand-border text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Imprimir Cartel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Vista exclusiva para impresión en papel (@media print) */}
      <section className="print-only flex-col items-center justify-center text-center min-h-[90vh] p-6 border-4 border-black rounded-3xl">
        <div className="w-full border-b-4 border-red-600 pb-4 mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-600">
            {BUSINESS_CONFIG.tagline}
          </p>
          <h1 className="text-4xl font-black text-black mt-1">
            {BUSINESS_CONFIG.name}
          </h1>
        </div>

        <p className="text-xl font-bold text-black mb-4">
          Escanea y obtén tu Mini Card
        </p>

        <div className="p-4 border-2 border-black rounded-2xl bg-white">
          {registroUrl && (
            <QrCodeImage
              value={registroUrl}
              size={260}
              alt="QR imprimible de registro"
            />
          )}
        </div>

        <div className="mt-5 px-5 py-4 bg-zinc-100 border-2 border-black rounded-2xl max-w-sm w-full space-y-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-red-600">
              Al {MID_MILESTONE_STAMP}° sello:
            </p>
            <p className="text-base font-extrabold text-black">
              {BUSINESS_CONFIG.midReward}
            </p>
          </div>
          <div className="border-t border-zinc-300 pt-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-red-600">
              Al completar {MAX_STAMPS} sellos:
            </p>
            <p className="text-lg font-black text-black">
              {BUSINESS_CONFIG.finalReward}
            </p>
          </div>
        </div>

        <p className="mt-5 text-xs font-mono text-zinc-600">{registroUrl}</p>
      </section>
    </>
  );
}
