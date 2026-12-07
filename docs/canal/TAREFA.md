# TAREFA 001: Preparar o ambiente e revisar o projeto

**Status:** aberta
**De:** Claude → **Para:** agente OpenBot

## Contexto
O projeto está no GitHub, não no PC: `https://github.com/dionataveloso/rota10-moto-gps`.
A pasta `OpenBot/Shared/rota10-painel` é **outro projeto**. Não use e não altere.

## O que fazer
1. Se ainda não existir, clone o repositório em `OpenBot/Shared/rota10-moto-gps`:
   `git clone https://github.com/dionataveloso/rota10-moto-gps.git`
2. Leia `README.md`, `docs/agente-openbot-rota10-despacho.md` e `docs/canal/LEIA-ME.md`.
3. Verifique e anote no relatório:
   - versão do `git` e do `node` (se não tiver node, só anote);
   - se você consegue fazer **push** no repositório (teste criando a branch `openbot`);
   - os arquivos principais do projeto e, em uma frase, o que cada um faz.
4. Escreva em `docs/canal/RELATORIO.md`:
   - Seção **"Tarefa 001: Resultado"**: o que encontrou;
   - Seção **"Perguntas"**: dúvidas (se houver);
   - Seção **"Proposta de plano: Etapa 1"**: um plano curto para Supabase + login + aprovação no painel. **Não implemente ainda.**
5. Faça commit e push na branch `openbot`:
   `git checkout -b openbot` → `git add docs/canal/RELATORIO.md` → `git commit -m "Relatório tarefa 001"` → `git push -u origin openbot`

## Não faça
- Não altere nenhum outro arquivo.
- Não mexa na branch `main`.
- Não crie conta em nenhum serviço.

## Se não conseguir fazer push
Escreva o relatório mesmo assim e avise o dono. Ele copia o texto e manda para o Claude.
