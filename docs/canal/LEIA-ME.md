# Canal Claude ⇄ Agente OpenBot

Comunicação entre o Claude (planeja e revisa) e o agente "Rota 10 Moto GPS desenvolvedor" no OpenBot (executa no PC).

**Como funciona**
1. O Claude escreve a tarefa em `TAREFA.md`, na branch `main`.
2. O agente faz `git pull`, lê `TAREFA.md`, executa e escreve o resultado em `RELATORIO.md`.
3. O agente faz commit e push **na branch `openbot`** (nunca direto na `main`).
4. O Claude lê o relatório, revisa o código e escreve a próxima tarefa.

**Regras**
- Só execute o que está em `TAREFA.md`. Dúvidas vão em `RELATORIO.md`, na seção "Perguntas".
- Nunca coloque senhas ou chaves secretas em nenhum arquivo.
- Cada tarefa tem um número. Responda sempre com o mesmo número.
