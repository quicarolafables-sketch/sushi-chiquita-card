"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Camera, CameraOff, Loader2, RefreshCw } from "lucide-react";

interface QrScannerProps {
  active: boolean;
  onScan: (decodedText: string) => void;
  onToggleActive: () => void;
}

export function QrScanner({
  active,
  onScan,
  onToggleActive,
}: QrScannerProps) {
  const rawId = useId();
  const containerId = `qr-reader-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const scannerRef = useRef<{
    stop: () => Promise<void>;
    clear: () => void;
  } | null>(null);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  const [status, setStatus] = useState<
    "idle" | "starting" | "scanning" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let hasTriggeredScan = false;

    async function stopExisting() {
      const instance = scannerRef.current;
      scannerRef.current = null;
      if (!instance) return;
      try {
        await instance.stop();
      } catch {
        // Ignorar si ya estaba detenido
      }
      try {
        instance.clear();
      } catch {
        // Ignorar errores de limpieza del DOM
      }
    }

    async function startScanner() {
      if (!active) {
        await stopExisting();
        if (!cancelled) {
          setStatus("idle");
          setErrorMsg(null);
        }
        return;
      }

      setStatus("starting");
      setErrorMsg(null);

      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;

        const html5QrCode = new Html5Qrcode(containerId, {
          verbose: false,
        });
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 220, height: 220 },
            aspectRatio: 1,
          },
          (decodedText) => {
            if (cancelled || hasTriggeredScan) return;
            hasTriggeredScan = true;
            if (typeof navigator !== "undefined" && navigator.vibrate) {
              navigator.vibrate(80);
            }
            onScanRef.current(decodedText);
          },
          () => {
            // Frame sin QR detectado: comportamiento normal
          }
        );

        if (!cancelled) {
          setStatus("scanning");
        } else {
          await stopExisting();
        }
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : String(err);
        let friendly =
          "No se pudo abrir la cámara. Verifica los permisos del navegador o usa el ingreso manual abajo.";
        if (
          typeof window !== "undefined" &&
          !window.isSecureContext &&
          window.location.hostname !== "localhost"
        ) {
          friendly =
            "La cámara en celulares requiere HTTPS (o localhost). Usa un túnel HTTPS o ingresa el código manualmente abajo.";
        } else if (message.toLowerCase().includes("permission")) {
          friendly =
            "Permiso de cámara denegado. Habilita el acceso a la cámara en tu navegador.";
        }
        setErrorMsg(friendly);
        setStatus("error");
      }
    }

    void startScanner();

    return () => {
      cancelled = true;
      void stopExisting();
    };
  }, [active, containerId, retryTick]);

  return (
    <div className="rounded-3xl bg-brand-surface border border-brand-border p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              status === "scanning"
                ? "bg-emerald-400 animate-pulse"
                : status === "error"
                ? "bg-brand-accent"
                : "bg-zinc-600"
            }`}
          />
          <h2 className="text-sm font-bold text-white">Escáner QR de Cámara</h2>
        </div>

        <button
          type="button"
          onClick={onToggleActive}
          className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
            active
              ? "bg-brand-elevated border border-brand-border text-white hover:bg-zinc-800"
              : "bg-brand-accent hover:bg-brand-accent-hover text-white"
          }`}
        >
          {active ? (
            <>
              <CameraOff className="w-4 h-4" />
              Pausar cámara
            </>
          ) : (
            <>
              <Camera className="w-4 h-4" />
              Activar cámara
            </>
          )}
        </button>
      </div>

      {/* Visor de cámara */}
      <div className="relative overflow-hidden rounded-2xl bg-black border border-brand-border min-h-[250px] flex items-center justify-center">
        <div id={containerId} className="w-full" />

        {status === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center gap-3 bg-brand-bg/95">
            <div className="w-12 h-12 rounded-2xl bg-brand-accent/15 border border-brand-accent/40 flex items-center justify-center">
              <Camera className="w-6 h-6 text-brand-accent" />
            </div>
            <p className="text-xs text-brand-muted max-w-[230px]">
              Presiona <strong className="text-white">Activar cámara</strong>{" "}
              para escanear la Mini Card del cliente.
            </p>
          </div>
        )}

        {status === "starting" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/80 text-white">
            <Loader2 className="w-6 h-6 animate-spin text-brand-accent" />
            <p className="text-xs font-medium">Iniciando cámara...</p>
          </div>
        )}

        {status === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center gap-3 bg-zinc-950/95">
            <p className="text-xs text-red-300 font-medium leading-relaxed">
              {errorMsg}
            </p>
            <button
              type="button"
              onClick={() => setRetryTick((t) => t + 1)}
              className="min-h-[40px] px-4 rounded-xl bg-brand-elevated border border-brand-border text-xs font-bold text-white inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reintentar cámara
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
