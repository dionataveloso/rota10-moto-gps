/*
 * ============================================================
 *  ROTA 10 MOTO GPS — CONFIGURAÇÃO DOS GRUPOS DE WHATSAPP
 * ============================================================
 *
 *  Cole entre as aspas o link de convite de cada grupo.
 *  Exemplo:
 *    norte: "https://chat.whatsapp.com/AbCdEfGhIjK123456",
 *
 *  Onde pegar o link: no WhatsApp, abra o grupo > toque no nome
 *  do grupo > "Convidar via link" > "Copiar link".
 *
 *  Se um link ficar vazio (""), a loja daquela região vai abrir
 *  o WhatsApp com a mensagem pronta e escolher o grupo na mão.
 *
 *  Depois de editar, salve o arquivo e faça o commit no GitHub.
 *  A Vercel publica sozinha em cerca de 1 minuto.
 * ============================================================
 */
window.ROTA10_CONFIG = {
  grupos: {
    norte: "",
    sul: "",
    leste: "",
    oeste: "",
    centro: ""
  },

  /*
   *  SEPARAÇÃO DE ROTAS
   *  Quando a loja tem várias entregas, o sistema separa em mais de um
   *  chamado se as entregas ficarem longe umas das outras.
   */
  rotas: {
    agruparAutomatico: true,   // false = sempre um chamado só
    maxEntregasPorMotoboy: 4,  // máximo de entregas num mesmo chamado
    distanciaMaxKm: 2.5        // distância máxima (em linha reta) entre entregas do mesmo chamado
  }
};
