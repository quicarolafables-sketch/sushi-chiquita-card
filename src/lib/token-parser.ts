/**
 * Extrae y normaliza el token de una tarjeta desde:
 * - Una URL completa (ej: https://miapp.com/card/AB34CD56EF?new=1)
 * - Una ruta relativa (/card/AB34CD56EF)
 * - Un token escrito manualmente (ab34cd56ef o AB34-CD56-EF)
 *
 * Seguro para ejecutarse tanto en el navegador como en el servidor.
 */
export function extractTokenFromInput(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  let candidate = trimmed;

  if (trimmed.includes("/card/")) {
    const afterCard = trimmed.split("/card/").pop() ?? "";
    candidate = afterCard.split(/[?#]/)[0]?.split("/")[0] ?? "";
  } else if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      const parts = url.pathname.split("/").filter(Boolean);
      const cardIndex = parts.indexOf("card");
      if (cardIndex !== -1 && parts[cardIndex + 1]) {
        candidate = parts[cardIndex + 1];
      } else if (parts.length > 0) {
        candidate = parts[parts.length - 1];
      }
    } catch {
      return null;
    }
  }

  const normalized = candidate.replace(/[\s-]+/g, "").toUpperCase();

  if (!/^[A-Z0-9]{6,32}$/.test(normalized)) {
    return null;
  }

  return normalized;
}
