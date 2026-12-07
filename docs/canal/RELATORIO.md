# Tarefa 001: Resultado

- Repositório clonado em `OpenBot/Shared/rota10-moto-gps`; branch de trabalho `openbot` criada a partir de `main`. A pasta `rota10-painel` não foi alterada.
- Git: `2.56.0.windows.4`. Node.js: `v26.13.0`.
- O teste de acesso remoto `git ls-remote --heads origin openbot` não encontrou uma branch remota `openbot`; a capacidade de push será confirmada pelo envio desta branch.
- O projeto atual é um site estático que chama motoboys via WhatsApp. O cadastro da loja fica no aparelho (`localStorage`); não há servidor ou banco no fluxo atual.
- Arquivos principais:
  - `index.html`: estrutura da tela da loja.
  - `style.css`: aparência responsiva, priorizando celular.
  - `app.js`: cadastro local, entregas, composição e cópia da mensagem para o WhatsApp.
  - `rotas.js`: localização e agrupamento/ordenação de entregas por proximidade.
  - `dados/franca.json`: base local de endereços de Franca derivada do CNEFE/IBGE.
  - `config.js`: links dos grupos por região e parâmetros de agrupamento.
  - `sw.js`, `manifest.webmanifest`, `icones/`: instalação e recursos da PWA.
  - `vercel.json`: configuração de hospedagem/roteamento na Vercel.
  - `scripts/gerar_base.py`: geração da base de endereços a partir do arquivo do IBGE.
- Nenhum recurso Supabase/login/aprovação foi implementado nesta tarefa.

## Perguntas

- Nenhuma para esta tarefa.

## Proposta de plano: Etapa 1

1. Preparar um projeto Supabase e guardar URL e chave pública (`anon`) na configuração do site, sem incluir segredos no repositório.
2. Criar migração SQL para perfis, lojas e motoboys, com políticas RLS que limitem dados por usuário e bloqueiem recursos até aprovação.
3. Implementar cadastro e login por e-mail, além das telas `/painel` para o administrador aprovar lojas e motoboys.
4. Testar cadastro, login, bloqueio antes da aprovação e aprovação no painel em ambiente de teste, mantendo o fluxo atual da loja intacto.
5. Orientar o dono, com passos de clique, na criação/configuração do Supabase e validação com uma loja e um motoboy.

Esta é somente uma proposta. Nenhuma parte da Etapa 1 foi implementada; aguardar aprovação do dono antes de iniciá-la.
