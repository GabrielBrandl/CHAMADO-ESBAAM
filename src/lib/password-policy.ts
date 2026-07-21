import { z } from "zod";

export const passwordPolicySchema = z
  .string()
  .min(8, "Senha deve ter ao menos 8 caracteres")
  .regex(/[A-Z]/, "Inclua ao menos uma letra maiúscula")
  .regex(/[a-z]/, "Inclua ao menos uma letra minúscula")
  .regex(/[0-9]/, "Inclua ao menos um número")
  .regex(/[^A-Za-z0-9]/, "Inclua ao menos um caractere especial");

/** Dias para expiração de senha (0 = desabilitado) */
export const PASSWORD_EXPIRY_DAYS = Number(
  process.env.PASSWORD_EXPIRY_DAYS || 90
);

export function isPasswordExpired(passwordChangedAt: Date | string | null) {
  if (!PASSWORD_EXPIRY_DAYS || PASSWORD_EXPIRY_DAYS <= 0) return false;
  if (!passwordChangedAt) return true;
  const changed = new Date(passwordChangedAt).getTime();
  const limit = PASSWORD_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() - changed > limit;
}

export const PASSWORD_HINT =
  "Mín. 8 caracteres, com maiúscula, minúscula, número e símbolo";
