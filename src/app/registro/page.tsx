import type { Metadata } from "next";
import { BUSINESS_CONFIG } from "@/lib/config";
import { RegisterClient } from "@/components/RegisterClient";

export const metadata: Metadata = {
  title: `Registro — ${BUSINESS_CONFIG.name}`,
  description: `Crea tu Mini Card digital de ${BUSINESS_CONFIG.name} en segundos.`,
};

export default function RegistroPage() {
  return <RegisterClient />;
}
