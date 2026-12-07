import crypto from "crypto";
export { extractTokenFromInput } from "@/lib/token-parser";

const TOKEN_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const TOKEN_LENGTH = 10;

export function generateCardToken(): string {
  let token = "";
  for (let i = 0; i < TOKEN_LENGTH; i++) {
    const idx = crypto.randomInt(0, TOKEN_ALPHABET.length);
    token += TOKEN_ALPHABET[idx];
  }
  return token;
}
