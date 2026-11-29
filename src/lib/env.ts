import { z } from "zod";

/** Variáveis públicas (vão para o navegador). Referência literal para o Next embutir no build. */
export const publicEnv = z
  .object({
    NEXT_PUBLIC_SUPABASE_URL: z.url(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(20),
    NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  })
  .parse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  });

const serverSchema = z.object({
  SUPABASE_SECRET_KEY: z.string().min(20),
  AZURE_FOUNDRY_RESOURCE: z.string().min(1).optional(),
  AZURE_FOUNDRY_API_KEY: z.string().min(20).optional(),
});

/** Segredos: só no servidor. Avaliado sob demanda para não quebrar o build do cliente. */
export function serverEnv() {
  if (typeof window !== "undefined") throw new Error("serverEnv() chamado no navegador.");
  return serverSchema.parse(process.env);
}
