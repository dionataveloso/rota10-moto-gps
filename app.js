(function () {
  "use strict";

  var CHAVE_LOJA = "rota10_loja_v1";
  var CHAVE_RASCUNHO = "rota10_rascunho_v1";

  var NOMES_REGIAO = { norte: "Norte", sul: "Sul", leste: "Leste", oeste: "Oeste", centro: "Centro" };
  var CONFIG = window.ROTA10_CONFIG || { grupos: {} };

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

    [end, bairro, obs].forEach(function (el) {
      el.addEventListener("input", function () {
        el.classList.remove("campo-erro");
        salvarRascunho();
      });
    });
    end.addEventListener("paste", function () { aviso.hidden = true; });

    lista.appendChild(frag);
    renumerar();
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

  function coletarEntregas() {
    return Array.prototype.map.call(lista.querySelectorAll(".entrega"), function (c) {
      return {
        endereco: c.querySelector(".ent-endereco").value,
        bairro: c.querySelector(".ent-bairro").value,
        obs: c.querySelector(".ent-obs").value
      };
    });
  }

  function salvarRascunho() { gravar(CHAVE_RASCUNHO, coletarEntregas()); }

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
  function montarMensagem(loja, entregas) {
    var linhas = [
      "🛵 *CHAMADA DE MOTOBOY*",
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
  var mensagemAtual = "";

  function linkDoGrupo(regiao) {
    var url = (CONFIG.grupos && CONFIG.grupos[regiao] || "").trim();
    return /^https:\/\/chat\.whatsapp\.com\/\S+/i.test(url) ? url : "";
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

    mensagemAtual = montarMensagem(loja, coletarEntregas());
    var grupo = linkDoGrupo(loja.regiao);
    var url = grupo || "https://wa.me/?text=" + encodeURIComponent(mensagemAtual);
    var nomeRegiao = NOMES_REGIAO[loja.regiao];

    // Abre o modal (com link de reserva, caso o navegador bloqueie a nova aba)
    $("modal-preview").textContent = mensagemAtual;
    $("modal-abrir").href = url;
    if (grupo) {
      $("modal-titulo").textContent = "✅ Mensagem copiada!";
      $("modal-instrucao").innerHTML = "";
      $("modal-instrucao").append(
        "Abrimos o grupo da ",
        negrito("Região " + nomeRegiao),
        ". Segure o dedo na caixa de mensagem, toque em ",
        negrito("Colar"),
        " e envie."
      );
      $("modal-abrir").textContent = "Abrir grupo da Região " + nomeRegiao;
    } else {
      $("modal-titulo").textContent = "✅ Mensagem pronta!";
      $("modal-instrucao").innerHTML = "";
      $("modal-instrucao").append(
        "O WhatsApp vai abrir com a mensagem já escrita. ",
        negrito("Escolha o grupo de motoboys"),
        " e envie. (A mensagem também foi copiada.)"
      );
      $("modal-abrir").textContent = "Abrir WhatsApp";
    }
    $("modal-envio").hidden = false;

    var copia = copiar(mensagemAtual);
    var aba = window.open(url, "_blank");
    if (aba) { try { aba.opener = null; } catch (e) {} }

    copia.then(function (ok) {
      if (!ok) {
        $("modal-titulo").textContent = grupo ? "⚠️ Toque em \"Copiar de novo\"" : "✅ Mensagem pronta!";
      }
    });
    if (!aba) {
      // Navegador bloqueou a nova aba: o botão verde do modal resolve.
      toast("Toque no botão verde para abrir o WhatsApp");
    }
  });

  function negrito(txt) {
    var b = document.createElement("strong");
    b.textContent = txt;
    return b;
  }

  $("modal-copiar").addEventListener("click", function () {
    copiar(mensagemAtual).then(function (ok) {
      toast(ok ? "Mensagem copiada ✅" : "Não foi possível copiar. Selecione o texto acima.");
      if (ok && $("modal-titulo").textContent.indexOf("⚠️") === 0) $("modal-titulo").textContent = "✅ Mensagem copiada!";
    });
  });

  $("modal-enviado").addEventListener("click", function () {
    $("modal-envio").hidden = true;
    limparEntregas();
    window.scrollTo(0, 0);
    toast("Pronto! Entregas limpas para o próximo chamado 🛵");
  });

  $("modal-voltar").addEventListener("click", function () { $("modal-envio").hidden = true; });
  $("modal-envio").addEventListener("click", function (ev) {
    if (ev.target === ev.currentTarget) ev.currentTarget.hidden = true;
  });

  // ---------------------------------------------------------------
  // Início
  // ---------------------------------------------------------------
  if (lojaValida(ler(CHAVE_LOJA))) mostrarPedido();
  else mostrarCadastro(false);
})();
