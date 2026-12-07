// Preencha estes dois campos depois de criar o projeto no Supabase.
// Use apenas a chave pública (anon/publishable), nunca a service_role.
export const SUPABASE_URL = "";
export const SUPABASE_ANON_KEY = "";

export const supabaseConfigurado = Boolean(
  SUPABASE_URL.trim() && SUPABASE_ANON_KEY.trim()
);
