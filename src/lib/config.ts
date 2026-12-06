export const MID_MILESTONE_STAMP = 5;
export const MAX_STAMPS = 10;

export const BUSINESS_CONFIG = {
  name: process.env.NEXT_PUBLIC_BUSINESS_NAME?.trim() || "Sushiquita",
  tagline:
    process.env.NEXT_PUBLIC_BUSINESS_TAGLINE?.trim() ||
    "Sushi Club • Fidelización",
  midReward:
    process.env.NEXT_PUBLIC_MID_REWARD_NAME?.trim() ||
    "Bebida de 350 ml (lata)",
  finalReward:
    process.env.NEXT_PUBLIC_FINAL_REWARD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_REWARD_NAME?.trim() ||
    "Promo de Handroll",
} as const;
