/*
 * Rota 10 Moto GPS — localização de endereços e separação de rotas.
 * Usa a base dados/franca.json (IBGE, CNEFE Censo 2022). Funciona sem Google.
 */
(function (global) {
  "use strict";

  var GENERICOS = {
    JARDIM: 1, JD: 1, JDM: 1, VILA: 1, VL: 1, PARQUE: 1, PQ: 1, PQE: 1, RESIDENCIAL: 1, RES: 1,
    CONJUNTO: 1, CJ: 1, HABITACIONAL: 1, NUCLEO: 1, BAIRRO: 1, LOTEAMENTO: 1, CONDOMINIO: 1,
    CHACARA: 1, CHACARAS: 1, RECANTO: 1, DE: 1, DA: 1, DO: 1, DAS: 1, DOS: 1, E: 1
  };

  var base = null;
  var bairrosIdx = []; // {nome, lat, lon, chave, sig: [tokens]}
  var ruasChaves = []; // nomes de rua ordenados do maior para o menor
  var freq = {};       // em quantos bairros cada palavra aparece

  function norm(s) {
    return String(s || "")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toUpperCase()
      .replace(/[^A-Z0-9 ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function significativos(txt) {
    return norm(txt).split(" ").filter(function (t) { return t && !GENERICOS[t]; });
  }

  function carregar(dados) {
    base = dados;
    bairrosIdx = dados.b.map(function (b) {
      var sig = significativos(b[0]);
      return { nome: b[0], lat: b[1], lon: b[2], chave: norm(b[0]), sig: sig, frase: sig.join(" ") };
    });
    freq = {};
    bairrosIdx.forEach(function (b) { b.sig.forEach(function (t) { freq[t] = (freq[t] || 0) + 1; }); });
    ruasChaves = Object.keys(dados.r).sort(function (a, b) { return b.length - a.length; });
  }

  function pronto() { return !!base; }

  function listaBairros() { return bairrosIdx.map(function (b) { return b.nome; }); }

  function contemFrase(texto, frase) {
    return frase && (" " + texto + " ").indexOf(" " + frase + " ") !== -1;
  }

  /* Acha o bairro pelo que a loja digitou no campo "Bairro". */
  function bairroPorCampo(txt) {
    var n = norm(txt);
    if (!n) return null;
    var exato = null, melhor = null, melhorPts = 0;
    var sigIn = significativos(txt);
    var fraseIn = sigIn.join(" ");
    bairrosIdx.forEach(function (b) {
      if (b.chave === n) exato = exato || b;
      if (!b.frase) return;
      var pts = 0;
      if (b.frase === fraseIn) pts = 100;
      else if (contemFrase(fraseIn, b.frase)) pts = 50 + b.frase.length;      // "angelo scarabucci" contém "scarabucci"
      else if (fraseIn && contemFrase(b.frase, fraseIn)) pts = 30 + fraseIn.length - b.frase.length / 10;
      if (pts > melhorPts) { melhorPts = pts; melhor = b; }
    });
    if (exato || melhor) return exato || melhor;

    // Último recurso: palavra rara em comum ("Sitio Petropolis" -> "City Petropolis")
    var melhorPeso = 0;
    bairrosIdx.forEach(function (b) {
      var peso = 0, rara = false;
      b.sig.forEach(function (t) {
        if (t.length >= 4 && sigIn.indexOf(t) !== -1) {
          peso += t.length / freq[t];
          if (freq[t] <= 3) rara = true;
        }
      });
      if (rara && peso > melhorPeso) { melhorPeso = peso; melhor = b; }
    });
    return melhor;
  }

  /* Procura um nome de bairro dentro do endereço colado. */
  function bairroNoTexto(textoNorm) {
    var melhor = null;
    bairrosIdx.forEach(function (b) {
      if (b.frase.length < 4) return;
      if (contemFrase(textoNorm, b.chave) || contemFrase(textoNorm, b.frase)) {
        var tam = contemFrase(textoNorm, b.chave) ? b.chave.length + 100 : b.frase.length;
        if (!melhor || tam > melhor.tam) melhor = { b: b, tam: tam };
      }
    });
    return melhor && melhor.b;
  }

  function numeroDepois(texto, pos) {
    var m = texto.slice(pos).match(/(?:^|\s)(\d{1,5})(?:\s|$)/);
    return m ? parseInt(m[1], 10) : -1;
  }

  function idxBairro(b) { return bairrosIdx.indexOf(b); }

  function melhorTrecho(trechos, numero) {
    if (numero < 0) {
      var meio = trechos.slice().sort(function (a, b) { return a[1] - b[1]; });
      return meio[Math.floor(meio.length / 2)];
    }
    var faixa = Math.floor(numero / base.faixa);
    var melhor = null, dif = Infinity;
    trechos.forEach(function (t) {
      var d = t[1] < 0 ? 999 : Math.abs(t[1] - faixa);
      if (d < dif) { dif = d; melhor = t; }
    });
    return melhor;
  }

  /*
   * Localiza um endereço. Retorna:
   *   { lat, lon, precisao: "rua" | "bairro", bairro, rua }  ou  null
   */
  function localizar(endereco, bairroDigitado) {
    if (!base) return null;
    var texto = norm(endereco);
    var bairroCampo = bairroPorCampo(bairroDigitado);
    var bairro = bairroCampo || bairroNoTexto(texto);

    // Rua: o nome mais longo da base que aparece no texto
    var achadas = [];
    for (var i = 0; i < ruasChaves.length && achadas.length < 6; i++) {
      var k = ruasChaves[i];
      if (k.length < 4) continue;
      var pos = (" " + texto + " ").indexOf(" " + k + " ");
      if (pos !== -1) achadas.push({ chave: k, pos: pos + k.length });
    }

    for (var j = 0; j < achadas.length; j++) {
      var a = achadas[j];
      var trechos = base.r[a.chave];
      if (bairro) {
        var bi = idxBairro(bairro);
        var doBairro = trechos.filter(function (t) { return t[0] === bi; });
        if (doBairro.length) trechos = doBairro;
        else if (bairroCampo) continue; // rua não existe no bairro que a loja informou
      }
      var t = melhorTrecho(trechos, numeroDepois(texto, a.pos));
      if (!t) continue;
      return {
        lat: t[2], lon: t[3], precisao: "rua",
        bairro: bairrosIdx[t[0]].nome, rua: a.chave
      };
    }

    if (bairro) return { lat: bairro.lat, lon: bairro.lon, precisao: "bairro", bairro: bairro.nome, rua: "" };
    return null;
  }

  function distanciaKm(a, b) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /*
   * Separa entregas em chamados.
   *   itens: [{ id, local }]  (local = resultado de localizar ou null)
   *   origem: local da loja (ou null)
   *   cfg: { maxEntregas, distanciaMaxKm }
   * Retorna: [[id, id, ...], ...] na ordem sugerida de entrega.
   */
  function agrupar(itens, origem, cfg) {
    var max = Math.max(1, cfg.maxEntregas || 4);
    var lim = cfg.distanciaMaxKm || 2.5;
    var comLocal = itens.filter(function (i) { return i.local; });
    var semLocal = itens.filter(function (i) { return !i.local; });
    var grupos = [];

    var livres = comLocal.slice();
    while (livres.length) {
      // começa pela entrega mais distante da loja (a que "puxa" a rota)
      livres.sort(function (a, b) {
        return origem ? distanciaKm(origem, b.local) - distanciaKm(origem, a.local) : 0;
      });
      var grupo = [livres.shift()];
      while (grupo.length < max) {
        var melhor = -1, melhorD = Infinity;
        livres.forEach(function (c, idx) {
          var pior = 0;
          grupo.forEach(function (g) { pior = Math.max(pior, distanciaKm(g.local, c.local)); });
          if (pior <= lim && pior < melhorD) { melhorD = pior; melhor = idx; }
        });
        if (melhor < 0) break;
        grupo.push(livres.splice(melhor, 1)[0]);
      }
      grupos.push(ordenar(grupo, origem));
    }

    semLocal.forEach(function (i) { grupos.push([i]); });
    return grupos.map(function (g) { return g.map(function (i) { return i.id; }); });
  }

  /* Ordem de entrega: sempre a mais próxima de onde o motoboy está. */
  function ordenar(grupo, origem) {
    if (!origem) return grupo;
    var resto = grupo.slice(), atual = origem, ordem = [];
    while (resto.length) {
      var idx = 0, d = Infinity;
      resto.forEach(function (c, i) {
        var x = distanciaKm(atual, c.local);
        if (x < d) { d = x; idx = i; }
      });
      atual = resto[idx].local;
      ordem.push(resto.splice(idx, 1)[0]);
    }
    return ordem;
  }

  global.Rota10Rotas = {
    carregar: carregar, pronto: pronto, listaBairros: listaBairros,
    localizar: localizar, agrupar: agrupar, distanciaKm: distanciaKm, norm: norm
  };
})(typeof window !== "undefined" ? window : globalThis);
