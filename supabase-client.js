import { SUPABASE_ANON_KEY, SUPABASE_URL, supabaseConfigurado } from "./supabase-config.js";

export async function criarClienteSupabase() {
  if (!supabaseConfigurado) return null;

  const { createClient } = await import(
    "https://esm.sh/@supabase/supabase-js@2.120.0"
  );
  return createClient(SUPABASE_URL.trim(), SUPABASE_ANON_KEY.trim());
}

export function mostrarConfiguracao(status, formularios = []) {
  status.textContent = "Sistema em configuração. O acesso será liberado quando o Supabase for configurado.";
  status.hidden = false;
  for (const formulario of formularios) formulario.hidden = true;
}

export async function obterPerfil(supabase, userId) {
  const { data, error } = await supabase
    .from("perfis")
    .select("id, tipo, nome, telefone, aprovado, recusado, criado_em")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function encerrarSessao(supabase) {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  window.location.href = "entrar.html";
}
