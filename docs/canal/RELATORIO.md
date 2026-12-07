# Tarefa 002: Resultado

Implementada na branch `openbot`, sem alterar `index.html`, `app.js`, `rotas.js`, `config.js` ou a configuração de publicação.

## Arquivos criados

- `entrar.html`: cadastro de loja/motoboy e login por e-mail e senha.
- `aguardando.html`: informa se o cadastro está em análise, aprovado ou recusado.
- `painel.html`: exige a função de administrador e lista cadastros pendentes, aprovados e recusados; permite aprovar ou recusar.
- `supabase-config.js`: URL e chave pública vazias, sem segredos.
- `supabase-client.js`: carrega Supabase JS ESM, versão fixa `2.120.0`, somente quando a configuração está preenchida.
- `supabase/migrations/001_perfis.sql`: cria perfis, administradores, lojas e motoboys; inclui o trigger de perfil, função de administrador e RLS. Foi adicionado `recusado` para registrar a ação pedida pelo botão Recusar.
- `docs/guia-supabase.md`: passo a passo para criar o projeto em São Paulo, rodar o SQL, configurar o Auth e promover o dono manualmente.

## O que foi testado

- Páginas servidas localmente com URL/chave Supabase vazias: as três mostram “Sistema em configuração”, escondem o formulário quando aplicável e não registraram erros no navegador.
- Teste responsivo em viewport móvel de 375 × 844: a página de entrada não teve rolagem horizontal. Captura anexada na conversa.
- Fluxo atual da loja: cadastrei dados temporários, salvei, confirmei a tela de pedido, adicionei entrega e verifiquei o botão “Chamar motoboy”. Removi os dados temporários do armazenamento do navegador. Não cliquei no botão de chamar, pois ele abre o WhatsApp.
- `node --check` passou em `supabase-client.js` e `supabase-config.js`; `git diff --check` passou.
- Revisei o SQL manualmente. Ele ainda não foi executado num projeto Supabase real.

## Perguntas

- Nenhuma para esta tarefa.

## Riscos ou pendências

- O dono precisa criar o projeto Supabase, executar a migração, configurar os endereços do Auth, inserir seu usuário em `admins` pelo SQL Editor e preencher a URL/chave pública em `supabase-config.js`.
- O painel e o ciclo de autenticação com Supabase configurado dependem dessa configuração e não foram testados contra um banco real. A chave permanece vazia.
- A tela principal da loja ainda não exige login, e a operação de motoboy ainda não foi integrada, conforme o escopo desta parte A.
- A criação e o push da branch `openbot` serão confirmados pelo estado remoto após o envio deste relatório.
