import type { Metadata } from "next";
import { isAdminAuthenticated } from "@/lib/auth";
import { BUSINESS_CONFIG } from "@/lib/config";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Admin — ${BUSINESS_CONFIG.name}`,
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  const authenticated = isAdminAuthenticated();
  return <AdminClient initialAuthenticated={authenticated} />;
}
