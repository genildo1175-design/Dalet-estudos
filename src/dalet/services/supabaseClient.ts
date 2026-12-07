import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface PublicSupabaseConfig {
  url: string;
  anonKey: string;
}

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey = '';

/**
 * Lê apenas as variáveis públicas do Supabase configuradas no ambiente do navegador.
 * Nunca utiliza service_role ou credenciais administrativas.
 */
export function getPublicSupabaseConfig(): PublicSupabaseConfig | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return {
    url: url.replace(/\/+$/, ''),
    anonKey,
  };
}

export function isSupabaseClientConfigured(): boolean {
  return getPublicSupabaseConfig() !== null;
}

/**
 * Cliente Supabase único e compartilhado (somente leitura pública via políticas RLS).
 * Evita duplicação de instâncias entre leitor e micronúcleos.
 */
export function getSupabaseClient(): SupabaseClient | null {
  const config = getPublicSupabaseConfig();
  if (!config) {
    return null;
  }

  const nextKey = `${config.url}::${config.anonKey}`;
  if (cachedClient && cachedConfigKey === nextKey) {
    return cachedClient;
  }

  cachedClient = createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  cachedConfigKey = nextKey;
  return cachedClient;
}
