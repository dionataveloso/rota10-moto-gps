(function () {
  "use strict";

  var CHAVE_LOJA = "rota10_loja_v1";
  var CHAVE_RASCUNHO = "rota10_rascunho_v1";

  var NOMES_REGIAO = { norte: "Norte", sul: "Sul", leste: "Leste", oeste: "Oeste", centro: "Centro" };
  var CONFIG = window.ROTA10_CONFIG || { grupos: {} };
  var CFG_ROTAS = CONFIG.rotas || {};
  var Rotas = window.Rota10Rotas;
  var proximoId = 1;

  var $ = function (id) { return document.getElementById(id); };

  // ---------------------------------------------------------------
  // Armazenamento local
  // ---------------------------------------------------------------
  function ler(chave) {
    try { return JSON.parse(localStorage.getItem(chave)); } catch (e) { return null; }
  }
  function gravar(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) { /* modo anônimo etc. */ }
  }
  function apagar(chave) {
    try { localStorage.removeItem(chave); } catch (e) {}
  }

  function lojaValida(l) {
    return l && l.nome && l.rua && l.numero && l.bairro && NOMES_REGIAO[l.regiao];
  }

  function enderecoLoja(l) {
    var txt = l.rua + ", " + l.numero + " - " + l.bairro;
    if (l.complemento) txt += " (" + l.complemento + ")";
    return txt;
  }

  function limpa(txt) {
    return String(txt || "")
      .replace(/\r/g, "")
      .split("\n").map(function (s) { return s.trim(); }).filter(Boolean).join(", ")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  // ---------------------------------------------------------------
  // Toast
  // ---------------------------------------------------------------
  var toastTimer;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3000);
  }

  // ---------------------------------------------------------------
  // Telas
  // ---------------------------------------------------------------
  function mostrarCadastro(editando) {
    var l = ler(CHAVE_LOJA) || {};
    $("titulo-cadastro").textContent = editando ? "Editar cadastro" : "Cadastro da loja";
    $("cad-nome").value = l.nome || "";
    $("cad-rua").value = l.rua || "";
    $("cad-numero").value = l.numero || "";
    $("cad-bairro").value = l.bairro || "";
    $("cad-complemento").value = l.complemento || "";
    document.querySelectorAll('input[name="regiao"]').forEach(function (r) {
      r.checked = r.value === l.regiao;
    });
    $("btn-cancelar-cadastro").hidden = !editando;
    $("cad-erro").hidden = true;
    limparErros($("form-cadastro"));
    $("tela-pedido").hidden = true;
    $("tela-cadastro").hidden = false;
    window.scrollTo(0, 0);
  }

  function mostrarPedido() {
    var l = ler(CHAVE_LOJA);
    $("loja-nome").textContent = l.nome;
    $("loja-endereco").textContent = enderecoLoja(l);
    $("loja-regiao").textContent = "Região " + NOMES_REGIAO[l.regiao];
    $("tela-cadastro").hidden = true;
    $("tela-pedido").hidden = false;
    if (!$("lista-entregas").children.length) restaurarRascunho();
    window.scrollTo(0, 0);
  }

  function limparErros(raiz) {
    raiz.querySelectorAll(".campo-erro").forEach(function (el) { el.classList.remove("campo-erro"); });
  }

  // ---------------------------------------------------------------
  // Cadastro
  // ---------------------------------------------------------------
  $("form-cadastro").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var form = ev.currentTarget;
    limparErros(form);

    var regiaoSel = form.querySelector('input[name="regiao"]:checked');
    var dados = {
      nome: $("cad-nome").value.trim(),
      rua: $("cad-rua").value.trim(),
      numero: $("cad-numero").value.trim(),
      bairro: $("cad-bairro").value.trim(),
      complemento: $("cad-complemento").value.trim(),
      regiao: regiaoSel ? regiaoSel.value : ""
    };

    var faltando = [];
    var primeiro = null;
    [["cad-nome", "nome da loja"], ["cad-rua", "rua"], ["cad-numero", "número"], ["cad-bairro", "bairro"]]
      .forEach(function (p) {
        var el = $(p[0]);
        if (!el.value.trim()) { el.classList.add("campo-erro"); faltando.push(p[1]); primeiro = primeiro || el; }
      });
    if (!dados.regiao) { $("cad-regioes").classList.add("campo-erro"); faltando.push("região"); }

    if (faltando.length) {
      var erro = $("cad-erro");
      erro.textContent = "Preencha: " + faltando.join(", ") + ".";
      erro.hidden = false;
      if (primeiro) primeiro.focus(); else $("cad-regioes").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    gravar(CHAVE_LOJA, dados);
    toast("Cadastro salvo ✅");
    mostrarPedido();
  });

  $("cad-regioes").addEventListener("change", function () { $("cad-regioes").classList.remove("campo-erro"); });
  $("btn-cancelar-cadastro").addEventListener("click", mostrarPedido);
  $("btn-editar-cadastro").addEventListener("click", function () { mostrarCadastro(true); });

  // ---------------------------------------------------------------
  // Entregas
  // ---------------------------------------------------------------
  var lista = $("lista-entregas");

  function criarEntrega(dados, focar) {
    var frag = $("modelo-entrega").content.cloneNode(true);
    var card = frag.querySelector(".entrega");
    var end = card.querySelector(".ent-endereco");
    var bairro = card.querySelector(".ent-bairro");
    var obs = card.querySelector(".ent-obs");
    var aviso = card.querySelector(".aviso-colar");
    card.dataset.id = String(proximoId++);

    if (dados) {
      end.value = dados.endereco || "";
      bairro.value = dados.bairro || "";
      obs.value = dados.obs || "";
    }

    card.querySelector(".btn-colar").addEventListener("click", function () {
      aviso.hidden = true;
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        falhaColar();
        return;
      }
      navigator.clipboard.readText().then(function (txt) {
        txt = (txt || "").trim();
        if (!txt) { toast("A área de transferência está vazia"); end.focus(); return; }
        end.value = txt;
        end.classList.remove("campo-erro");
        atualizarLocal(card);
        salvarRascunho();
        toast("Endereço colado ✅");
      }).catch(falhaColar);

      function falhaColar() {
        aviso.hidden = false;
        end.focus();
      }
    });

    card.querySelector(".btn-remover").addEventListener("click", function () {
      var temTexto = end.value.trim() || bairro.value.trim() || obs.value.trim();
      if (temTexto && !confirm("Remover esta entrega?")) return;
      card.remove();
      if (!lista.children.length) criarEntrega();
      renumerar();
      salvarRascunho();
    });

    card.querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var t = chip.getAttribute("data-obs");
        var atual = obs.value.trim();
        if (atual.toLowerCase().indexOf(t.trim().toLowerCase()) !== -1) return;
        obs.value = atual ? atual + ", " + t : t;
        obs.focus();
        var fim = obs.value.length;
        try { obs.setSelectionRange(fim, fim); } catch (e) {}
        salvarRascunho();
      });
    });

    var timerLocal;
    [end, bairro, obs].forEach(function (el) {
      el.addEventListener("input", function () {
        el.classList.remove("campo-erro");
        salvarRascunho();
        if (el !== obs) {
          clearTimeout(timerLocal);
          timerLocal = setTimeout(function () { atualizarLocal(card); }, 400);
        }
      });
    });
    end.addEventListener("paste", function () { aviso.hidden = true; });

    lista.appendChild(frag);
    renumerar();
    atualizarLocal(card);
    if (focar) {
      card.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return card;
  }

  function renumerar() {
    var cards = lista.querySelectorAll(".entrega");
    cards.forEach(function (c, i) {
      c.querySelector(".entrega-titulo").textContent = "Entrega " + (i + 1);
      c.querySelector(".btn-remover").hidden = cards.length === 1;
    });
  }

  function titulo(txt) {
    return String(txt || "").toLowerCase().replace(/(^|\s)\S/g, function (l) { return l.toUpperCase(); });
  }

  function localDoCard(card) {
    if (!Rotas || !Rotas.pronto()) return undefined;
    var end = card.querySelector(".ent-endereco").value;
    var bairro = card.querySelector(".ent-bairro").value;
    if (!end.trim() && !bairro.trim()) return undefined;
    return Rotas.localizar(end, bairro);
  }

  function atualizarLocal(card) {
    var p = card.querySelector(".ent-local");
    var l = localDoCard(card);
    p.className = "ent-local";
    if (l === undefined) { p.textContent = ""; return; }
    if (!l) {
      p.textContent = "⚠️ Não localizado. Confira o bairro (essa entrega vai num chamado separado).";
      p.classList.add("nao");
    } else if (l.precisao === "rua") {
      p.textContent = "📍 Localizado: " + titulo(l.rua) + " — " + l.bairro;
      p.classList.add("ok-rua");
    } else {
      p.textContent = "📍 Localizado pelo bairro: " + l.bairro;
      p.classList.add("ok-bairro");
    }
  }

  function coletarEntregas() {
    return Array.prototype.map.call(lista.querySelectorAll(".entrega"), function (c) {
      return {
        id: c.dataset.id,
        endereco: c.querySelector(".ent-endereco").value,
        bairro: c.querySelector(".ent-bairro").value,
        obs: c.querySelector(".ent-obs").value
      };
    });
  }

  function salvarRascunho() {
    gravar(CHAVE_RASCUNHO, coletarEntregas().map(function (e) {
      return { endereco: e.endereco, bairro: e.bairro, obs: e.obs };
    }));
  }

  function restaurarRascunho() {
    var r = ler(CHAVE_RASCUNHO);
    lista.innerHTML = "";
    if (Array.isArray(r) && r.length) r.forEach(function (d) { criarEntrega(d); });
    else criarEntrega();
  }

  function limparEntregas() {
    apagar(CHAVE_RASCUNHO);
    lista.innerHTML = "";
    criarEntrega();
  }

  $("btn-adicionar").addEventListener("click", function () {
    var card = criarEntrega(null, true);
    salvarRascunho();
    setTimeout(function () { card.querySelector(".btn-colar").focus({ preventScroll: true }); }, 300);
  });

  // ---------------------------------------------------------------
  // Mensagem
  // ---------------------------------------------------------------
  function montarMensagem(loja, entregas, num, total) {
    var linhas = [
      "🛵 *CHAMADA DE MOTOBOY*" + (total > 1 ? " (" + num + " de " + total + ")" : ""),
      "",
      "*Loja:* " + loja.nome,
      "*Retirada:* " + enderecoLoja(loja),
      "*Região:* " + NOMES_REGIAO[loja.regiao],
      ""
    ];
    entregas.forEach(function (e, i) {
      var txt = limpa(e.endereco);
      var b = limpa(e.bairro);
      if (b) txt += " - " + b;
      var o = limpa(e.obs);
      if (o) txt += " — " + o;
      linhas.push("*Entrega " + (i + 1) + ":* " + txt);
    });
    linhas.push("");
    linhas.push("Total: " + entregas.length + (entregas.length === 1 ? " entrega" : " entregas"));
    return linhas.join("\n");
  }

  // ---------------------------------------------------------------
  // Copiar
  // ---------------------------------------------------------------
  function copiarSincrono(texto) {
    var ta = document.createElement("textarea");
    ta.value = texto;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.opacity = "0";
    ta.style.fontSize = "16px"; // evita zoom no iPhone
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { ta.setSelectionRange(0, texto.length); } catch (e) {}
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copiar(texto) {
    // Tenta a API moderna e a forma antiga ao mesmo tempo, ainda dentro do toque do usuário.
    var okAntigo = copiarSincrono(texto);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).then(
        function () { return true; },
        function () { return okAntigo; }
      );
    }
    return Promise.resolve(okAntigo);
  }

  // ---------------------------------------------------------------
  // Chamar motoboy
  // ---------------------------------------------------------------
  var envio = null; // { loja, entregas: {id: entrega}, chamados: [{ ids, enviado }] }

  function linkDoGrupo(regiao) {
    var url = (CONFIG.grupos && CONFIG.grupos[regiao] || "").trim();
    return /^https:\/\/chat\.whatsapp\.com\/\S+/i.test(url) ? url : "";
  }

  function separarChamados(loja, entregas) {
    var max = CFG_ROTAS.maxEntregasPorMotoboy || 4;
    var todos = entregas.map(function (e) { return e.id; });
    if (CFG_ROTAS.agruparAutomatico === false || !Rotas || !Rotas.pronto() || entregas.length < 2) {
      return [todos];
    }
    var origem = Rotas.localizar(loja.rua + ", " + loja.numero, loja.bairro);
    return Rotas.agrupar(
      entregas.map(function (e) { return { id: e.id, local: e.local }; }),
      origem,
      { maxEntregas: max, distanciaMaxKm: CFG_ROTAS.distanciaMaxKm || 2.5 }
    );
  }

  $("btn-chamar").addEventListener("click", function () {
    var loja = ler(CHAVE_LOJA);
    if (!lojaValida(loja)) { mostrarCadastro(false); return; }

    var erro = $("pedido-erro");
    erro.hidden = true;
    limparErros(lista);

    var cards = lista.querySelectorAll(".entrega");
    var vazio = null;
    cards.forEach(function (c) {
      var end = c.querySelector(".ent-endereco");
      if (!end.value.trim()) { end.classList.add("campo-erro"); vazio = vazio || end; }
    });
    if (vazio) {
      erro.textContent = "Preencha o endereço de todas as entregas (ou remova a que estiver vazia).";
      erro.hidden = false;
      vazio.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    var entregas = coletarEntregas();
    var mapa = {};
    entregas.forEach(function (e, i) {
      e.local = localDoCard(cards[i]) || null;
      mapa[e.id] = e;
    });

    envio = {
      loja: loja,
      entregas: mapa,
      chamados: separarChamados(loja, entregas).map(function (ids) { return { ids: ids, enviado: false }; })
    };

    renderChamados();
    $("modal-envio").hidden = false;
    $("modal-envio").querySelector(".modal-caixa").scrollTop = 0;

    // Um chamado só: já copia e abre o WhatsApp, como antes.
    if (envio.chamados.length === 1) enviarChamado(0);
  });

  function negrito(txt) {
    var b = document.createElement("strong");
    b.textContent = txt;
    return b;
  }

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }

  function mensagemDo(i) {
    var ch = envio.chamados[i];
    return montarMensagem(
      envio.loja,
      ch.ids.map(function (id) { return envio.entregas[id]; }),
      i + 1,
      envio.chamados.length
    );
  }

  function renderChamados() {
    var total = envio.chamados.length;
    var grupo = linkDoGrupo(envio.loja.regiao);
    var nomeRegiao = NOMES_REGIAO[envio.loja.regiao];
    var resumo = $("modal-resumo");
    resumo.innerHTML = "";

    $("modal-titulo").textContent = total > 1 ? "🛵 " + total + " chamados" : "🛵 Chamado pronto";
    if (total > 1) {
      resumo.append(
        "As entregas ficam longe umas das outras, então separamos em ",
        negrito(total + " chamados"),
        " (um motoboy para cada). Envie um de cada vez. Se quiser, mova uma entrega de chamado. "
      );
    }
    if (grupo) {
      resumo.append(
        "Ao tocar em Enviar, a mensagem é copiada e abre o grupo da ",
        negrito("Região " + nomeRegiao),
        ". Lá, segure o dedo na caixa de mensagem, toque em ",
        negrito("Colar"),
        " e envie."
      );
    } else {
      resumo.append(
        "Ao tocar em Enviar, o WhatsApp abre com a mensagem pronta. ",
        negrito("Escolha o grupo de motoboys"),
        " e envie."
      );
    }

    var cont = $("lista-chamados");
    cont.innerHTML = "";
    envio.chamados.forEach(function (ch, i) {
      var box = el("div", "chamado" + (ch.enviado ? " enviado" : ""));
      var topo = el("div", "chamado-topo");
      topo.appendChild(el("h3", null, (ch.enviado ? "✅ " : "") + "Chamado " + (i + 1) + (total > 1 ? " de " + total : "")));
      topo.appendChild(el("span", "chamado-qtd", ch.ids.length + (ch.ids.length === 1 ? " entrega" : " entregas")));
      box.appendChild(topo);

      var ol = el("ol");
      ch.ids.forEach(function (id) {
        var e = envio.entregas[id];
        var li = el("li");
        li.appendChild(el("span", "chamado-end", limpa(e.endereco) + (limpa(e.bairro) ? " - " + limpa(e.bairro) : "")));
        if (limpa(e.obs)) li.appendChild(el("span", "chamado-info", "Obs.: " + limpa(e.obs)));
        if (Rotas && Rotas.pronto()) {
          li.appendChild(e.local
            ? el("span", "chamado-info", "📍 " + e.local.bairro)
            : el("span", "chamado-info nao", "⚠️ Não localizado no mapa"));
        }
        if (total > 1 || ch.ids.length > 1) li.appendChild(seletorMover(id, i));
        ol.appendChild(li);
      });
      box.appendChild(ol);

      var det = el("details");
      det.appendChild(el("summary", null, "Ver mensagem"));
      det.appendChild(el("pre", "preview", mensagemDo(i)));
      box.appendChild(det);

      var btn = el("button", "btn btn-whatsapp",
        ch.enviado ? "📋 Copiar e abrir de novo" : "🛵 Enviar chamado " + (total > 1 ? (i + 1) : ""));
      btn.type = "button";
      btn.addEventListener("click", function () { enviarChamado(i); });
      box.appendChild(btn);

      cont.appendChild(box);
    });
  }

  function seletorMover(id, atual) {
    var lab = el("label", "mover", "Mover para: ");
    var sel = el("select");
    envio.chamados.forEach(function (_, k) {
      var o = el("option", null, "Chamado " + (k + 1));
      o.value = String(k);
      if (k === atual) o.selected = true;
      sel.appendChild(o);
    });
    var novo = el("option", null, "Novo chamado");
    novo.value = "novo";
    sel.appendChild(novo);
    sel.addEventListener("change", function () {
      var origem = envio.chamados[atual];
      origem.ids = origem.ids.filter(function (x) { return x !== id; });
      origem.enviado = false;
      if (sel.value === "novo") {
        envio.chamados.push({ ids: [id], enviado: false });
      } else {
        var destino = envio.chamados[+sel.value];
        destino.ids.push(id);
        destino.enviado = false;
      }
      envio.chamados = envio.chamados.filter(function (c) { return c.ids.length; });
      renderChamados();
      toast("Entrega movida");
    });
    lab.appendChild(sel);
    return lab;
  }

  function enviarChamado(i) {
    var msg = mensagemDo(i);
    var grupo = linkDoGrupo(envio.loja.regiao);
    var url = grupo || "https://wa.me/?text=" + encodeURIComponent(msg);

    var copia = copiar(msg);
    var aba = window.open(url, "_blank");
    if (aba) { try { aba.opener = null; } catch (e) {} }

    envio.chamados[i].enviado = true;
    renderChamados();

    copia.then(function (ok) {
      if (grupo && !ok) toast("Não consegui copiar. Abra \"Ver mensagem\" e copie o texto.");
      else toast(envio.chamados.length > 1 ? "Chamado " + (i + 1) + " copiado ✅" : "Mensagem copiada ✅");
    });
    if (!aba) window.location.href = url; // navegador bloqueou a nova aba
  }

  $("modal-enviado").addEventListener("click", function () {
    var faltam = envio ? envio.chamados.filter(function (c) { return !c.enviado; }).length : 0;
    if (faltam && !confirm("Ainda falta" + (faltam > 1 ? "m " + faltam + " chamados" : " 1 chamado") + " sem enviar. Limpar mesmo assim?")) return;
    $("modal-envio").hidden = true;
    envio = null;
    limparEntregas();
    window.scrollTo(0, 0);
    toast("Pronto! Entregas limpas para o próximo chamado 🛵");
  });

  $("modal-voltar").addEventListener("click", function () { $("modal-envio").hidden = true; });
  $("modal-envio").addEventListener("click", function (ev) {
    if (ev.target === ev.currentTarget) ev.currentTarget.hidden = true;
  });

  // ---------------------------------------------------------------
  // Base de endereços (IBGE) — carrega em segundo plano
  // ---------------------------------------------------------------
  function carregarBase() {
    if (!Rotas || !window.fetch) return;
    fetch("dados/franca.json")
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (dados) {
        Rotas.carregar(dados);
        var dl = $("lista-bairros");
        Rotas.listaBairros().forEach(function (nome) {
          var o = document.createElement("option");
          o.value = nome;
          dl.appendChild(o);
        });
        lista.querySelectorAll(".entrega").forEach(atualizarLocal);
      })
      .catch(function () { /* sem base: tudo vai num chamado só */ });
  }

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  // ---------------------------------------------------------------
  // Início
  // ---------------------------------------------------------------
  if (lojaValida(ler(CHAVE_LOJA))) mostrarPedido();
  else mostrarCadastro(false);
  carregarBase();
})();
