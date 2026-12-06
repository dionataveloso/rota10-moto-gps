# Rota 10 Moto GPS — Chamar Motoboy (versão zero)

Página simples para estabelecimentos de Franca/SP chamarem motoboy pelo WhatsApp.
Sem servidor, sem banco de dados e sem API do WhatsApp: a loja sempre dá o último toque em "enviar".

## Como funciona
1. **Primeiro acesso:** a loja cadastra o nome, o endereço de retirada e a região. Os dados ficam salvos no próprio aparelho (localStorage).
2. **Pedido:** a loja cola o endereço do cliente, coloca uma observação e adiciona quantas entregas quiser.
3. **Chamar motoboy:** a mensagem é copiada e o grupo da região abre no WhatsApp. A loja cola e envia.
   Se o grupo da região ainda não tiver link, abre o WhatsApp com a mensagem pronta para escolher o grupo.
4. Depois que a loja confirma que enviou, as entregas são limpas e o cadastro continua salvo.

## Separação de rotas (várias entregas)
- Cada entrega é localizada no mapa pela **base oficial do IBGE** (CNEFE, Censo 2022), sem Google e sem internet extra.
  Embaixo de cada entrega aparece "📍 Localizado…" ou "⚠️ Não localizado".
- Ao chamar, entregas **próximas** vão no mesmo chamado (até 4) e as que ficam **longe** viram outro chamado, com outro motoboy.
- A loja vê "Chamado 1 de 2", "Chamado 2 de 2", pode **mover** uma entrega de chamado e envia um de cada vez.
- As entregas de cada chamado já saem na **ordem sugerida**, começando pela mais próxima da loja.
- Ajustes em `config.js` → `rotas`:
  - `maxEntregasPorMotoboy` (padrão 4)
  - `distanciaMaxKm` (padrão 2,5 km em linha reta)
  - `agruparAutomatico: false` desliga a separação

### Atualizar a base de endereços
1. Baixe `3516200_FRANCA.zip` em
   https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/Municipio/35_SP/
2. Descompacte e rode: `python3 scripts/gerar_base.py 3516200_FRANCA.csv dados/franca.json`

## Instalar como app
- **Android (Chrome):** abra o site → menu ⋮ → **Instalar app** (ou "Adicionar à tela inicial").
- **iPhone (Safari):** botão Compartilhar → **Adicionar à Tela de Início**.
- **Computador (Chrome/Edge):** ícone de instalar na barra de endereço.

## Configurar os links dos grupos
Edite **`config.js`** e cole o link de convite de cada região:

```js
grupos: {
  norte: "https://chat.whatsapp.com/XXXXXXXX",
  sul: "",
  leste: "",
  oeste: "",
  centro: ""
}
```
No GitHub, abra o arquivo, toque no lápis ✏️, edite e clique em **Commit changes**. A Vercel publica sozinha em cerca de 1 minuto.

## Arquivos
- `index.html`: estrutura da página
- `style.css`: visual (pensado para celular)
- `app.js`: lógica (cadastro, entregas, mensagem, copiar e colar)
- `rotas.js`: localização dos endereços e separação de rotas
- `dados/franca.json`: base de endereços de Franca (IBGE)
- `scripts/gerar_base.py`: gera a base a partir do arquivo do IBGE
- `manifest.webmanifest`, `sw.js`, `icones/`: instalar como app
- `config.js`: links dos grupos e regras de rota ← **o único arquivo que você precisa editar**
- `vercel.json`: configuração de publicação

## Publicar na Vercel (grátis)
1. Entre em https://vercel.com e faça login com o GitHub.
2. Clique em **Add New… → Project**.
3. Em `rota10-moto-gps`, clique em **Import**.
4. Framework Preset: **Other**. Não precisa mudar mais nada.
5. Clique em **Deploy**. Vai sair um endereço do tipo `rota10-moto-gps.vercel.app`.

## Ligar o domínio rota10motogps.com.br
1. Na Vercel, abra o projeto e vá em **Settings → Domains**.
2. Adicione `rota10motogps.com.br` e `www.rota10motogps.com.br`.
3. No Registro.br, abra o domínio, vá em **DNS → Editar zona** e crie:
   - Tipo **A**, nome vazio (raiz), valor **76.76.21.21**
   - Tipo **CNAME**, nome **www**, valor **cname.vercel-dns.com**
   (Use os valores que a própria Vercel mostrar na tela, se forem diferentes.)
4. Espere a propagação, que pode levar algumas horas. A Vercel ativa o HTTPS sozinha.

## Observações importantes
- O botão "Colar endereço do cliente" precisa de HTTPS. Na Vercel isso já funciona.
  Se o navegador bloquear, a página avisa para segurar o dedo no campo e colar.
- O link de convite de grupo não aceita texto pronto. Por isso a mensagem é copiada antes.
- O celular da loja precisa já estar no grupo. Se não estiver, o WhatsApp mostra a tela "Entrar no grupo".
- O cadastro fica salvo por aparelho e por navegador. Se a loja limpar os dados do navegador, precisa cadastrar de novo.
