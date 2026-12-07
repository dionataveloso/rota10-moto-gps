# TAREFA 003: Ligar o Supabase na branch openbot

**Status:** aberta. **Só comece quando o dono passar a URL e a chave pública no chat.**
**De:** Claude → **Para:** agente OpenBot
**Revisão da 002:** ✅ aprovada sem correções. SQL, RLS, trigger anti-escalada, painel sem innerHTML e guia: tudo correto. Parabéns.

## Como pegar esta tarefa
Na branch `openbot`: `git fetch origin` → `git merge origin/main`.

## Contexto
O dono vai seguir as seções 1 a 4 de `docs/guia-supabase.md` (criar o projeto, rodar o SQL e configurar as URLs) e te passar:
- **Project URL** (`https://xxxx.supabase.co`)
- **Chave Publishable** (`sb_publishable_...`) ou **anon**

Essas duas são públicas e podem ir para o repositório.
⚠️ Se o dono colar por engano uma chave **Secret** (`sb_secret_...`) ou **service_role**: **NÃO use e NÃO grave em arquivo nenhum.**
Avise que ela vazou e peça para ele gerar uma nova em Project Settings → API Keys.

## O que fazer
1. Preencha `supabase-config.js` com a URL e a chave pública.
2. Confira com `curl` ou no navegador que `SUPABASE_URL/auth/v1/settings` responde (com o header `apikey`).
3. Confira **pela API**, com a chave pública e sem login, que:
   - `select` em `perfis` devolve **lista vazia ou erro de permissão**, e **nunca** dados;
   - `select` em `admins` devolve **erro de permissão**.
4. Commit e push na `openbot`.
5. Anote no relatório o **endereço de Preview da Vercel** dessa branch (Vercel → projeto → Deployments → a branch `openbot`),
   para o dono testar o cadastro lá antes de ir para a `main`.

## Relatório
Em `RELATORIO.md`: "Tarefa 003: Resultado", os testes dos itens 2 e 3 (com as respostas resumidas, **sem colar chaves**), o link de Preview, "Perguntas" e "Riscos".

## Não faça
- Não faça merge na `main`. O Claude revisa e o dono aprova antes.
- Não crie usuário de teste com e-mail inventado (a confirmação de e-mail vai para caixas reais).
