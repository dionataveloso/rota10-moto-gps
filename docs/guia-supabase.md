# Guia para configurar o Supabase

Este guia liga as páginas novas de cadastro e aprovação. O site da loja continua igual até outra etapa.

## 1. Criar o projeto

1. Abra [supabase.com/dashboard](https://supabase.com/dashboard) e entre ou crie sua conta.
2. Escolha sua organização. Clique em **New project** (ou **Create a new project**).
3. Nome: `Rota 10 Moto GPS`.
4. Crie uma senha forte para o banco e guarde-a em um gerenciador de senhas. Ela não é a chave que vai no site.
5. Em região, escolha **South America (São Paulo)**. A região do projeto não pode ser trocada depois sem migrar para outro projeto.
6. Clique em **Create new project** e espere o painel indicar que o banco está pronto.

## 2. Criar as tabelas e as regras de segurança

1. No menu do projeto, abra **SQL Editor**.
2. Clique em **New query**.
3. No computador, abra o arquivo `supabase/migrations/001_perfis.sql` deste projeto, copie todo o conteúdo e cole na consulta.
4. Revise se está no projeto **Rota 10 Moto GPS** e clique em **Run**.
5. Confirme que a consulta terminou sem erro. Ela cria as tabelas e regras RLS; RLS é o filtro do banco que limita quais linhas cada conta pode ler ou alterar.

O arquivo inclui o campo `recusado` para o botão **Recusar** registrar a decisão sem apagar a conta. O trigger do banco impede que uma conta comum mude seu tipo ou sua aprovação.

## 3. Copiar o endereço e a chave pública

1. No painel do projeto, abra **Connect** (em algumas versões do painel, use **Project Settings → API Keys**).
2. Copie o **Project URL**.
3. Copie a chave pública **Publishable** (começa com `sb_publishable_`) ou a chave legada **anon**. Ambas são próprias para o navegador e continuam protegidas pelas regras RLS.
4. Nunca copie a chave **Secret** nem a `service_role` para o site, para este repositório ou para o chat.
5. Abra `supabase-config.js` no computador e cole os valores entre as aspas vazias de `SUPABASE_URL` e `SUPABASE_ANON_KEY`.

## 4. Configurar confirmação de e-mail e endereços

1. No menu do Supabase, abra **Authentication → URL Configuration**.
2. Em **Site URL**, coloque o endereço oficial da Vercel, por exemplo `https://rota10-moto-gps.vercel.app` (confirme o endereço correto do projeto antes de salvar).
3. Em **Redirect URLs**, adicione o endereço oficial com `/**`, por exemplo `https://rota10-moto-gps.vercel.app/**`.
4. Para endereços temporários de Preview da Vercel, adicione `https://*-<equipe-ou-conta>.vercel.app/**`, trocando `<equipe-ou-conta>` pelo slug mostrado nos endereços Preview da sua Vercel.
5. Se for testar localmente, adicione `http://localhost:8000/**`.
6. Clique em **Save**.
7. Em **Authentication → Sign In / Providers → Email**, confira que o acesso por e-mail e senha está habilitado e que a confirmação de e-mail está ligada. O cadastro mostra uma mensagem para a pessoa conferir o e-mail antes de entrar.

## 5. Tornar o dono administrador

1. Faça o primeiro cadastro de dono em `entrar.html` usando o e-mail real que será administrador.
2. Confirme o e-mail pelo link recebido e entre uma vez para o perfil ser criado.
3. No Supabase, abra **SQL Editor → New query**.
4. Cole o SQL abaixo e troque somente `dono@exemplo.com` pelo e-mail usado no cadastro:

```sql
insert into public.admins (user_id)
select id
from auth.users
where lower(email) = lower('dono@exemplo.com')
on conflict (user_id) do nothing;
```

5. Clique em **Run**. O resultado deve indicar uma linha inserida (ou nenhuma, se já era administrador).
6. Saia de `entrar.html` e entre de novo. O painel `/painel.html` deve abrir para essa conta.

Essa promoção é manual no SQL Editor. O site não permite que uma conta se torne administradora.

## 6. Verificar e publicar

1. Confira que `supabase-config.js` tem apenas a URL e a chave **pública**.
2. Depois que esta branch for revisada e aprovada e a alteração for publicada na Vercel, abra `entrar.html` no endereço publicado.
3. Cadastre uma conta de teste, confirme o e-mail e entre. Ela deve aparecer em **Aguardando aprovação** no painel.
4. Como administrador, clique em **Aprovar** ou **Recusar** e confira a mudança na lista.
5. A página `aguardando.html` mostra o estado da conta. A integração da tela principal da loja e a tela de operação do motoboy ficam para próximas etapas.

## Referências oficiais

- [Regiões disponíveis](https://supabase.com/docs/guides/platform/regions)
- [Chaves de API](https://supabase.com/docs/guides/getting-started/api-keys)
- [URLs de redirecionamento](https://supabase.com/docs/guides/auth/redirect-urls)
- [Configuração geral do Auth](https://supabase.com/docs/guides/auth/general-configuration)
