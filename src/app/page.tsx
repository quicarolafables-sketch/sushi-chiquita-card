import Link from "next/link";
import { ArrowRight, QrCode, ShieldCheck } from "lucide-react";
import {
  BUSINESS_CONFIG,
  MAX_STAMPS,
  MID_MILESTONE_STAMP,
} from "@/lib/config";
import {
  HandrollIcon,
  HashiIcon,
  MakiStampIcon,
  NigiriIcon,
  SodaCanIcon,
} from "@/components/SushiIcons";

export default function HomePage() {
  return (
    <main className="min-h-[100dvh] flex flex-col justify-between px-4 py-6 max-w-md mx-auto">
      <div className="space-y-5 my-auto">
        {/* Badge de marca */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-surface border border-brand-border text-xs font-bold tracking-wider text-zinc-200 uppercase">
          <HashiIcon className="w-3.5 h-3.5 text-brand-accent" />
          {BUSINESS_CONFIG.tagline}
        </div>

        {/* Hero */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tight text-white leading-[1.05]">
              {BUSINESS_CONFIG.name}
            </h1>
            <p className="text-sm text-brand-muted leading-relaxed">
              Activa tu{" "}
              <span className="text-white font-semibold">
                Mini Card de Sushi
              </span>{" "}
              sin bajar apps, junta{" "}
              <span className="text-white font-semibold">
                {MAX_STAMPS} sellos
              </span>{" "}
              y desbloquea dos premios en cada ciclo.
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-red-900 border border-red-400/40 flex items-center justify-center shrink-0 shadow-[0_0_24px_var(--brand-accent-glow)]">
            <NigiriIcon className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Tarjeta de Doble Premio */}
        <div className="rounded-3xl bg-brand-surface sushi-card-pattern border border-brand-border p-4 space-y-3 shadow-2xl">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-brand-bg/90 border border-brand-border">
            <div className="w-11 h-11 rounded-xl bg-brand-accent/15 border border-brand-accent/40 flex items-center justify-center shrink-0">
              <SodaCanIcon className="w-6 h-6 text-brand-accent" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-red-400">
                Hito Casilla {MID_MILESTONE_STAMP}/{MAX_STAMPS}
              </p>
              <p className="text-sm font-extrabold text-white truncate">
                {BUSINESS_CONFIG.midReward}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-red-950/70 to-brand-bg/90 border border-brand-accent/50">
            <div className="w-11 h-11 rounded-xl bg-brand-accent flex items-center justify-center shrink-0 shadow">
              <HandrollIcon className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-red-300">
                Meta Final {MAX_STAMPS}/{MAX_STAMPS}
              </p>
              <p className="text-base font-black text-white truncate">
                {BUSINESS_CONFIG.finalReward}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="p-2 rounded-xl bg-brand-elevated/70">
              <MakiStampIcon className="w-4 h-4 text-brand-accent mx-auto mb-1" />
              <p className="text-[11px] font-medium text-brand-muted">
                10 Sellos
              </p>
            </div>
            <div className="p-2 rounded-xl bg-brand-elevated/70">
              <QrCode className="w-4 h-4 text-white mx-auto mb-1" />
              <p className="text-[11px] font-medium text-brand-muted">
                QR Propio
              </p>
            </div>
            <div className="p-2 rounded-xl bg-brand-elevated/70">
              <HashiIcon className="w-4 h-4 text-brand-accent mx-auto mb-1" />
              <p className="text-[11px] font-medium text-brand-muted">
                2 Premios
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/registro"
          className="w-full min-h-[56px] rounded-2xl bg-brand-accent hover:bg-brand-accent-hover active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-base font-extrabold text-white shadow-[0_0_28px_var(--brand-accent-glow)]"
        >
          Crear mi Mini Card
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>

      <footer className="pt-8 pb-2 flex items-center justify-between text-xs text-brand-muted border-t border-brand-border/50">
        <span className="inline-flex items-center gap-1.5">
          <MakiStampIcon className="w-3.5 h-3.5 text-brand-accent" />
          {BUSINESS_CONFIG.name} • {MAX_STAMPS} sellos
        </span>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-brand-muted hover:text-white transition-colors py-1.5 px-2.5 rounded-lg bg-brand-surface border border-brand-border"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-brand-accent" />
          Panel Admin
        </Link>
      </footer>
    </main>
  );
}
