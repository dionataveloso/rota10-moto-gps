# TAREFA 002: Etapa 1, parte A (código do login e do painel, sem ligar no site da loja)

**Status:** aberta
**De:** Claude → **Para:** agente OpenBot
**Revisão da 001:** ✅ aprovada. Relatório claro e nenhum arquivo indevido alterado. O plano da Etapa 1 foi aprovado com os ajustes abaixo.

## Como pegar esta tarefa
Você trabalha na branch `openbot`. Para trazer esta tarefa: `git fetch origin` → `git merge origin/main` (na `openbot`).

## Decisões (siga exatamente)
1. **O site da loja NÃO muda nesta etapa.** `index.html`, `app.js`, `rotas.js` e `config.js` ficam como estão.
   Tudo novo fica em páginas separadas: `entrar.html` (login/cadastro), `painel.html` (admin) e `aguardando.html` (conta em análise).
2. **Login:** e-mail + senha (Supabase Auth). Nada de SMS.
3. **Supabase JS:** via CDN ESM com **versão fixa** (ex.: `https://esm.sh/@supabase/supabase-js@2.x.y`, escolha a versão estável atual e fixe).
4. **Configuração:** crie `supabase-config.js` com `SUPABASE_URL` e `SUPABASE_ANON_KEY` **vazios** por enquanto.
   Se estiverem vazios, as páginas novas mostram "Sistema em configuração" e não quebram.
5. **Banco:** crie `supabase/migrations/001_perfis.sql` com:
   - `perfis` (id = auth.users.id, tipo 'loja' | 'motoboy', nome, telefone, aprovado bool default false, criado_em)
   - `lojas` e `motoboys` conforme `docs/agente-openbot-rota10-despacho.md`
   - **Trigger** que cria o `perfis` automaticamente quando um usuário se cadastra (tipo, nome e telefone vindos de `raw_user_meta_data`). Se o tipo vier inválido, vira 'loja'. **Nunca 'admin'.**
   - **Admin:** tabela `admins (user_id)` + função `eh_admin()` (security definer, `search_path` fixo). O dono vira admin **manualmente via SQL**, nunca pelo site.
6. **Segurança (RLS), obrigatório:**
   - O usuário lê e edita **só o próprio** perfil, mas **NÃO pode alterar** `aprovado` nem `tipo` (use policy com `WITH CHECK` comparando os valores antigos, ou trigger que bloqueie a mudança para quem não é admin).
   - Só o admin (`eh_admin()`) lista todos os perfis e muda `aprovado`.
   - A tabela `admins` não pode ser lida nem alterada por usuário comum.
7. **Painel (`painel.html`):** lista quem aguarda aprovação (nome, tipo, telefone, data), com botões **Aprovar** e **Recusar**, e quem já foi aprovado. Só abre para admin; os outros veem "Acesso negado".
8. **Visual:** o mesmo do site atual (reuse `style.css`), celular primeiro, tudo em português.

## Também entregue
- `docs/guia-supabase.md`: o passo a passo, **clique por clique**, para o dono:
  criar o projeto no Supabase (região São Paulo), rodar o SQL, pegar a URL e a chave anon,
  configurar Auth (Site URL = domínio da Vercel, Redirect URLs incluindo previews `*.vercel.app`),
  e se tornar admin (o SQL pronto, só trocar o e-mail).

## Testes
- Abra as páginas novas localmente com `SUPABASE_URL` vazio: devem mostrar "Sistema em configuração", sem erro no console.
- Confirme que o site da loja (`index.html`) continua funcionando igual (cadastro, colar, chamar motoboy).
- Revise o SQL com atenção, porque ele ainda não vai rodar num banco real nesta tarefa.

## Relatório
Em `docs/canal/RELATORIO.md`, substitua o conteúdo por: **"Tarefa 002: Resultado"**, a lista de arquivos criados, o que foi testado, "Perguntas" e "Riscos ou pendências".
Commit e push na branch `openbot`. **Não faça merge na `main`.**

## Não faça
- Não crie conta no Supabase (isso é com o dono).
- Não altere os arquivos do site da loja.
- Não coloque nenhuma chave em nenhum arquivo.
