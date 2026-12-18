let state = {
  fluxos: [],
  activeFluxoId: null,
  tabelasSalvas: [],
  janelas: [],
  pastaScriptsPadrao: "",
  hasUnsavedChanges: false,
  appSettings: {
    tema: "claro",
    atalhoPadraoInicio: "Insert",
    sleepPadraoMs: 250,
    mouseDelayMs: 25,
    keyDelayMs: 25,
    autoSave: true,
    hudPadrao: true,
    pastaScripts: ""
  },
  tempCfgAtalhoPadrao: "Insert",
  tempCfgPastaScripts: "",
  insertIndex: 0,
  editingStepIndex: null,
  lastAddedStepIndex: null,
  lastAddedTabId: null,
  categoriaAtual: "clicar",
  tempCoords: { x: 0, y: 0, x2: 0, y2: 0 },
  tempAlvo: { elemento: "", janela: "" },
  tempPassoTecla: "Enter",
  tempPassoBotaoUsuario: "Space",
  tempColarColunas: [],
  tempColarTeclaEntre: "Tab",
  tabelaEmEdicao: null,
  contextTabId: null
};

let capturaAtiva = null;
let appInicializado = false;
let _timerFecharTema = null;

const ICONS = {
  plus: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
  bolt: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
  edit: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`,
  trash: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>`,
  clicar: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4.5l5.8 15 2.1-6.1 6.1-2.1-14-6.8z"></path></svg>`,
  digitar: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2.5"></rect><line x1="6.5" y1="9" x2="6.51" y2="9"></line><line x1="10.5" y1="9" x2="10.51" y2="9"></line><line x1="14.5" y1="9" x2="14.51" y2="9"></line><line x1="17.5" y1="9" x2="17.51" y2="9"></line><line x1="7" y1="15.5" x2="17" y2="15.5"></line></svg>`,
  colar: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1"></rect><line x1="9" y1="12" x2="15" y2="12"></line><line x1="9" y1="16" x2="13" y2="16"></line></svg>`,
  copiar: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
  deletar: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path><line x1="17.5" y1="9.5" x2="12.5" y2="14.5"></line><line x1="12.5" y1="9.5" x2="17.5" y2="14.5"></line></svg>`,
  janela: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2.5"></rect><line x1="3" y1="9" x2="21" y2="9"></line><circle cx="6.5" cy="6" r="0.8" fill="currentColor"></circle><circle cx="9.5" cy="6" r="0.8" fill="currentColor"></circle></svg>`,
  comando_vinculo: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>`
};

function resumirTexto(texto, limite = 22) {
  const limpo = String(texto || "").trim().replace(/\s+/g, " ");
  if (limpo.length <= limite) return limpo;
  return limpo.slice(0, limite).trimEnd() + "…";
}

function formatarEspera(ms) {
  const n = Number(ms) || 0;
  if (n >= 1000) {
    return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(".", ",")}s`;
  }
  return `${Math.round(n)}ms`;
}

function gerarNomeAutomaticoAcao(p) {
  const cat = p.categoria || "";
  const sub = p.subtipo || "";

  if (cat === "clicar") {
    const alvoElem = (p.elementoNome || "").trim();
    const alvoWin = (p.janelaAlvo || "").split(" - ").pop().trim();

    if (sub === "arrastar") {
      return alvoElem
        ? `Arrastar "${resumirTexto(alvoElem, 18)}"`
        : `Arrastar (${p.x}, ${p.y}) → (${p.x2}, ${p.y2})`;
    }
    if (sub === "loop") {
      if (p.loopModo === "tempo") return `Loop cliques (${p.loopTempoValor}${p.loopTempoUnidade})`;
      if (p.loopModo === "janela") return `Loop até "${resumirTexto(p.loopJanelaNome || "janela", 16)}"`;
      return `Loop ${p.loopQtdCliques || 10} cliques`;
    }

    const verbo = sub === "duplo"
      ? "Duplo clique"
      : sub === "direito"
        ? "Clique direito"
        : "Clicar";

    if (alvoElem) return `${verbo} em "${resumirTexto(alvoElem, 20)}"`;
    if (alvoWin) return `${verbo} em ${resumirTexto(alvoWin, 18)} (${p.x}, ${p.y})`;
    return `${verbo} em (${p.x}, ${p.y})`;
  }

  if (cat === "digitar") {
    if (sub === "coluna_tabela") {
      return p.colunaTabela ? `Digitar {${p.colunaTabela}}` : "Digitar coluna";
    }
    if (sub === "tecla") {
      return `Tecla [${p.tecla || "Enter"}]`;
    }
    const txt = String(p.texto || "").trim();
    return txt ? `Digitar "${resumirTexto(txt, 20)}"` : "Digitar texto";
  }

  if (cat === "colar") {
    if (sub === "clipboard") return "Colar clipboard (Ctrl+V)";
    if (sub === "coluna_via_clipboard") {
      const cols = (p.colunasTabela && p.colunasTabela.length)
        ? p.colunasTabela
        : (p.colunaTabela ? [p.colunaTabela] : []);
      return cols.length ? `Colar [${resumirTexto(cols.join(" → "), 22)}]` : "Colar célula CSV";
    }
    const txt = String(p.texto || "").trim();
    return txt ? `Colar "${resumirTexto(txt, 20)}"` : "Colar texto";
  }

  if (cat === "copiar") {
    return sub === "tudo_e_copiar" ? "Copiar tudo (Ctrl+A+C)" : "Copiar seleção (Ctrl+C)";
  }

  if (cat === "deletar") {
    if (sub === "selecionar_tudo_apagar") return "Apagar tudo (Ctrl+A)";
    const reps = Math.max(1, parseInt(p.repeticoes || "1", 10));
    return sub === "delete" ? `Delete (${reps}x)` : `Backspace (${reps}x)`;
  }

  if (cat === "janela") {
    const win = resumirTexto(p.janelaNome || "janela", 20);
    if (sub === "esperar_abrir") return `Aguardar "${win}"`;
    if (sub === "esperar_fechar") return `Abrir e fechar "${win}"`;
    return `Focar "${win}"`;
  }

  if (cat === "comando_vinculo") {
    if (p.gatilhoVinculo) return `Comando [${resumirTexto(p.gatilhoVinculo, 16)}]`;
    if (p.comandoVinculo) return `Comando: ${resumirTexto(p.comandoVinculo, 18)}`;
    return "Executar comando";
  }

  return "Ação";
}

function atualizarNomePassoSeAutomatico(extras = {}) {
  const inpNome = document.getElementById("inpNomePassoPersonalizado");
  if (!inpNome || inpNome.dataset.manual === "1") return;
  const sub = document.getElementById("subTipoAcao")?.value || "";
  const previa = {
    categoria: state.categoriaAtual,
    subtipo: sub,
    x: parseInt(document.getElementById("inpCoordX")?.value || state.tempCoords.x || "0", 10),
    y: parseInt(document.getElementById("inpCoordY")?.value || state.tempCoords.y || "0", 10),
    x2: parseInt(document.getElementById("inpCoordX2")?.value || state.tempCoords.x2 || "0", 10),
    y2: parseInt(document.getElementById("inpCoordY2")?.value || state.tempCoords.y2 || "0", 10),
    elementoNome: state.tempAlvo.elemento || "",
    janelaAlvo: state.tempAlvo.janela || "",
    tecla: state.tempPassoTecla,
    ...extras
  };
  inpNome.value = gerarNomeAutomaticoAcao(previa);
}

function mostrarToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.remove("show"), 2600);
}

if (typeof window.iniciarTutorial !== "function") {
  window.iniciarTutorial = function () {
    fecharTodosMenus();
    mostrarToast("Crie um script em '+ Novo Script' e use '+' para adicionar ações.");
  };
}

function escaparHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escaparJsArg(str) {
  return escaparHtml(
    String(str ?? "")
      .replaceAll("\\", "\\\\")
      .replaceAll("'", "\\'")
      .replaceAll("\r", "\\r")
      .replaceAll("\n", "\\n")
  );
}

function copiarTextoSeguro(texto, msgSucesso = "Copiado!", msgErro = "Não foi possível copiar.") {
  const copiarFallback = () => {
    try {
      const ta = document.createElement("textarea");
      ta.value = texto;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      mostrarToast(ok ? msgSucesso : msgErro);
    } catch (_) {
      mostrarToast(msgErro);
    }
  };

  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(texto)
      .then(() => mostrarToast(msgSucesso))
      .catch(copiarFallback);
  } else {
    copiarFallback();
  }
}

function copiarCodigoAhkGerado() {
  const codigo = document.getElementById("txtCodigoGerado")?.value || "";
  if (!codigo) {
    mostrarToast("Nenhum código gerado para copiar.");
    return;
  }
  copiarTextoSeguro(codigo, "Código copiado!");
}

function ativarAnimacaoRippleGlobal() {
  document.addEventListener("pointerdown", (e) => {
    const target = e.target.closest("button, .hotkey-pill");
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const wave = document.createElement("span");
    wave.className = "btn-ripple-wave";
    wave.style.width = size + "px";
    wave.style.height = size + "px";
    wave.style.left = (e.clientX - rect.left - size / 2) + "px";
    wave.style.top = (e.clientY - rect.top - size / 2) + "px";
    target.appendChild(wave);
    setTimeout(() => wave.remove(), 500);
  });
}

// ============================================================================
// CONTROLE DE SALVAMENTO AUTOMÁTICO E ALTERAÇÕES PENDENTES
// ============================================================================
function atualizarIndicadorSalvamento() {
  const pill = document.getElementById("saveStatePill");
  const btnSalvar = document.getElementById("btnSalvarSidebar");
  if (!pill) return;

  if (state.hasUnsavedChanges) {
    pill.textContent = "● Não salvo";
    pill.className = "save-state-pill unsaved";
    if (btnSalvar) btnSalvar.textContent = "Salvar*";
  } else {
    pill.textContent = "✓ Salvo";
    pill.className = "save-state-pill saved";
    if (btnSalvar) btnSalvar.textContent = "Salvar";
  }
}

function marcarAlteracoesPendentes(imediatoAutoSave = true) {
  state.hasUnsavedChanges = true;
  atualizarIndicadorSalvamento();
  window.pywebview?.api?.definir_alteracoes_pendentes(true);

  if (imediatoAutoSave && state.appSettings.autoSave !== false) {
    clearTimeout(state._debounceSaveTimer);
    state._debounceSaveTimer = setTimeout(() => {
      if (state.appSettings.autoSave !== false && state.hasUnsavedChanges) {
        persistirEstado();
      }
    }, 650);
  }
}

function iniciarAutoSavePeriodico() {
  setInterval(() => {
    if (state.appSettings.autoSave !== false && state.hasUnsavedChanges) {
      persistirEstado();
    }
  }, 12000);
}

function abrirModalConfirmarFechar() {
  document.getElementById("modalConfirmarFechar")?.classList.add("open");
}

function fecharModalConfirmarFechar() {
  document.getElementById("modalConfirmarFechar")?.classList.remove("open");
}

async function sairSemSalvarApp() {
  await window.pywebview.api.forcar_fechar_app();
}

async function salvarESairApp() {
  await persistirEstado();
  await window.pywebview.api.forcar_fechar_app();
}

// ============================================================================
// MENU 3 BARRINHAS + SUBMENU TEMA
// ============================================================================
function toggleMenuPrincipal(ev) {
  ev.stopPropagation();
  const menu = document.getElementById("appMainMenu");
  const btn = document.getElementById("btnHamburgerMenu");
  if (!menu || !btn) return;
  const estavaAberto = menu.classList.contains("open");

  fecharTodosMenus();
  if (!estavaAberto) {
    const rect = btn.getBoundingClientRect();
    menu.style.left = rect.left + "px";
    menu.style.top = (rect.bottom + 6) + "px";
    menu.classList.add("open");
    btn.classList.add("active");
  }
}

function abrirSubmenuTema() {
  cancelarFecharSubmenuTema();
  const itemTema = document.getElementById("menuItemTema");
  const sub = document.getElementById("themeSubmenu");
  if (!itemTema || !sub) return;

  const rect = itemTema.getBoundingClientRect();
  sub.style.top = (rect.top - 4) + "px";
  const espacoDireita = window.innerWidth - rect.right;
  if (espacoDireita > 180) {
    sub.style.left = (rect.right + 4) + "px";
  } else {
    sub.style.left = Math.max(8, rect.left - 180) + "px";
  }
  sub.classList.add("open");
}

function cancelarFecharSubmenuTema() {
  clearTimeout(_timerFecharTema);
}

function agendarFecharSubmenuTema() {
  clearTimeout(_timerFecharTema);
  _timerFecharTema = setTimeout(() => {
    document.getElementById("themeSubmenu")?.classList.remove("open");
  }, 150);
}

function fecharTodosMenus() {
  document.getElementById("appMainMenu")?.classList.remove("open");
  document.getElementById("themeSubmenu")?.classList.remove("open");
  document.getElementById("btnHamburgerMenu")?.classList.remove("active");
  document.getElementById("tabContextMenu")?.classList.remove("open");
}

function dispararFeixeLuminosoTema(tema, direcaoDireita) {
  document.querySelectorAll(".theme-sweep-beam").forEach(el => el.remove());

  const beam = document.createElement("div");
  beam.className = "theme-sweep-beam" + (tema === "escuro" ? " to-dark" : " to-light");
  document.body.appendChild(beam);

  const startX = direcaoDireita ? "-35vw" : "115vw";
  const endX = direcaoDireita ? "115vw" : "-35vw";

  const anim = beam.animate(
    [
      { transform: `translate3d(${startX}, 0, 0) skewX(-14deg)`, opacity: 0 },
      { transform: `translate3d(35vw, 0, 0) skewX(-14deg)`, opacity: 0.9, offset: 0.45 },
      { transform: `translate3d(${endX}, 0, 0) skewX(-14deg)`, opacity: 0 }
    ],
    {
      duration: 460,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards"
    }
  );

  anim.onfinish = () => beam.remove();
}

function aplicarTemaVisual(tema) {
  const t = tema === "escuro" ? "escuro" : "claro";
  state.appSettings.tema = t;
  try {
    localStorage.setItem("autoflow_tema", t);
  } catch (_) {}
  document.documentElement.setAttribute("data-theme", t);
  document.getElementById("checkTemaClaro")?.classList.toggle("visible", t === "claro");
  document.getElementById("checkTemaEscuro")?.classList.toggle("visible", t === "escuro");
}

function aplicarTemaComAnimacao(tema) {
  const t = tema === "escuro" ? "escuro" : "claro";
  state.appSettings.tema = t;
  const root = document.documentElement;
  const paraEscuro = t === "escuro";

  root.classList.add("no-theme-transitions");
  clearTimeout(root._themeLockTimer);

  const finalizar = () => {
    root.classList.remove("no-theme-transitions");
  };

  if (!document.startViewTransition) {
    aplicarTemaVisual(t);
    dispararFeixeLuminosoTema(t, paraEscuro);
    root._themeLockTimer = setTimeout(finalizar, 120);
    return;
  }

  try {
    const transition = document.startViewTransition(() => {
      aplicarTemaVisual(t);
    });

    transition.ready
      .then(() => {
        dispararFeixeLuminosoTema(t, paraEscuro);

        const clipFrames = paraEscuro
          ? [
              "polygon(0% 0%, 0% 0%, -14% 100%, 0% 100%)",
              "polygon(0% 0%, 116% 0%, 102% 100%, 0% 100%)"
            ]
          : [
              "polygon(100% 0%, 100% 0%, 100% 100%, 114% 100%)",
              "polygon(-16% 0%, 100% 0%, 100% 100%, -2% 100%)"
            ];

        root.animate(
          {
            clipPath: clipFrames,
            transform: ["scale(1.008)", "scale(1)"]
          },
          {
            duration: 430,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-new(root)"
          }
        );
      })
      .catch(() => {});

    transition.finished.finally(finalizar);
  } catch (_) {
    aplicarTemaVisual(t);
    finalizar();
  }
}

async function selecionarTemaApp(tema) {
  const t = tema === "escuro" ? "escuro" : "claro";
  state.appSettings.tema = t;
  fecharTodosMenus();
  aplicarTemaComAnimacao(t);

  await persistirEstado();
  mostrarToast(`Tema alterado para ${t === "escuro" ? "Escuro" : "Claro"}`);
}

// ============================================================================
// MODAL CONFIGURAÇÕES GERAIS
// ============================================================================
function abrirModalConfigGerais() {
  fecharTodosMenus();
  const s = state.appSettings;
  state.tempCfgAtalhoPadrao = s.atalhoPadraoInicio || "Insert";
  state.tempCfgPastaScripts = s.pastaScripts || state.pastaScriptsPadrao || "";

  document.getElementById("dispCfgAtalhoPadrao").textContent = state.tempCfgAtalhoPadrao;
  document.getElementById("inpCfgSleepPadrao").value = s.sleepPadraoMs ?? 250;
  document.getElementById("inpCfgMouseDelay").value = s.mouseDelayMs ?? 25;
  document.getElementById("inpCfgKeyDelay").value = s.keyDelayMs ?? 25;
  document.getElementById("chkCfgAutoSave").checked = s.autoSave !== false;
  document.getElementById("chkCfgHudPadrao").checked = s.hudPadrao !== false;
  document.getElementById("inpCfgPastaModelos").value = state.tempCfgPastaScripts;
  document.getElementById("modalConfigGerais")?.classList.add("open");
}

function fecharModalConfigGerais() {
  finalizarCapturaTecla();
  document.getElementById("modalConfigGerais")?.classList.remove("open");
}

async function selecionarPastaScripts() {
  const atual = state.tempCfgPastaScripts || state.appSettings.pastaScripts || "";
  try {
    const res = await window.pywebview.api.selecionar_pasta_scripts(atual);
    if (res && res.ok && res.pasta) {
      state.tempCfgPastaScripts = res.pasta;
      const inp = document.getElementById("inpCfgPastaModelos");
      if (inp) inp.value = res.pasta;
      mostrarToast(`Pasta selecionada: ${res.pasta}`);
    }
  } catch (err) {
    console.error("Erro ao selecionar pasta:", err);
    mostrarToast("Não foi possível selecionar a pasta.");
  }
}

async function salvarConfigGerais() {
  state.appSettings = {
    ...state.appSettings,
    atalhoPadraoInicio: state.tempCfgAtalhoPadrao || "Insert",
    sleepPadraoMs: Math.max(0, parseInt(document.getElementById("inpCfgSleepPadrao").value || "250", 10)),
    mouseDelayMs: Math.max(0, parseInt(document.getElementById("inpCfgMouseDelay").value || "25", 10)),
    keyDelayMs: Math.max(0, parseInt(document.getElementById("inpCfgKeyDelay").value || "25", 10)),
    autoSave: document.getElementById("chkCfgAutoSave").checked,
    hudPadrao: document.getElementById("chkCfgHudPadrao").checked,
    pastaScripts: state.tempCfgPastaScripts || state.appSettings.pastaScripts || state.pastaScriptsPadrao
  };
  fecharModalConfigGerais();
  await persistirEstado();
  mostrarToast("Configurações gerais salvas!");
}

async function abrirPastaModelos() {
  const pasta = state.tempCfgPastaScripts || state.appSettings.pastaScripts || state.pastaScriptsPadrao;
  try {
    const res = await window.pywebview.api.abrir_pasta_modelos(pasta);
    if (!res?.ok) mostrarToast("Não foi possível abrir a pasta.");
  } catch (_) {
    mostrarToast("Não foi possível abrir a pasta.");
  }
}

// ============================================================================
// FLUXOS & PERSISTÊNCIA
// ============================================================================
function criarNovoFluxoObj(idx) {
  const atalhoIni = state.appSettings.atalhoPadraoInicio || "Insert";
  const hudAtivo = state.appSettings.hudPadrao !== false;
  return {
    id: "fluxo_" + Date.now() + "_" + idx,
    nome: "Novo Modelo " + idx,
    gatilhoGlobal: atalhoIni,
    gatilhoPause: "",
    gatilhoExit: "",
    tabelaId: "",
    linhaInicial: 1,
    loopContinuo: true,
    monitorConfig: {
      msgPronto: `Pronto! Pressione [${atalhoIni}] para iniciar.`,
      msgLoopGeral: "Executando loop de automação...",
      msgLoopItem: "",
      msgFinalizado: "Concluído! Todas as linhas foram finalizadas.",
      modoExibicao: "completo",
      posicao: "bottom-right",
      cicloVida: "auto-script",
      exibirHudFlutuante: hudAtivo
    },
    passos: []
  };
}

function getFluxoAtivo() {
  if (!state.activeFluxoId) return null;
  return state.fluxos.find(f => f.id === state.activeFluxoId) || null;
}

function getTabelaVinculadaAtiva() {
  const fl = getFluxoAtivo();
  if (!fl || !fl.tabelaId) return null;
  return state.tabelasSalvas.find(t => t.id === fl.tabelaId) || null;
}

async function inicializar() {
  ativarAnimacaoRippleGlobal();
  document.addEventListener("click", () => {
    fecharTodosMenus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !capturaAtiva) {
      fecharTodosMenus();
      document.querySelectorAll(".modal-backdrop.open").forEach(m => m.classList.remove("open"));
    }
  });

  let cfg = null;
  try {
    cfg = await window.pywebview.api.carregar_estado();
    if (cfg) {
      state.fluxos = cfg.fluxos || [];
      const existeAtivo = state.fluxos.some(f => f.id === cfg.activeFluxoId);
      state.activeFluxoId = existeAtivo ? cfg.activeFluxoId : (state.fluxos[0]?.id || null);
      state.tabelasSalvas = cfg.tabelasSalvas || [];
      state.janelas = cfg.janelas || [];
      state.pastaScriptsPadrao = cfg.pastaScriptsPadrao || "";
      state.appSettings = { ...state.appSettings, ...(cfg.appSettings || {}) };
      if (!state.appSettings.pastaScripts) {
        state.appSettings.pastaScripts = state.pastaScriptsPadrao;
      }
    }
  } catch (err) {
    console.error("Erro ao carregar estado:", err);
  }

  const temaConfig = cfg?.appSettings?.tema;
  let temaSalvoLocal = null;
  try { temaSalvoLocal = localStorage.getItem("autoflow_tema"); } catch (_) {}
  if (temaConfig === "claro" || temaConfig === "escuro") {
    state.appSettings.tema = temaConfig;
  } else if (temaSalvoLocal === "claro" || temaSalvoLocal === "escuro") {
    state.appSettings.tema = temaSalvoLocal;
  }
  aplicarTemaVisual(state.appSettings.tema);
  state.hasUnsavedChanges = false;
  atualizarIndicadorSalvamento();

  renderizarTudo();
  setInterval(atualizarHudAoVivo, 450);
  iniciarAutoSavePeriodico();
}

async function persistirEstado() {
  try {
    const res = await window.pywebview.api.salvar_estado({
      fluxos: state.fluxos,
      activeFluxoId: state.activeFluxoId,
      tabelasSalvas: state.tabelasSalvas,
      appSettings: state.appSettings
    });
    if (res && res.ok) {
      state.hasUnsavedChanges = false;
      atualizarIndicadorSalvamento();
      window.pywebview?.api?.definir_alteracoes_pendentes(false);
    }
  } catch (err) {
    console.error("Erro ao persistir estado:", err);
  }
}

function criarNovoScript() {
  const f = criarNovoFluxoObj(state.fluxos.length + 1);
  state.fluxos.push(f);
  state.activeFluxoId = f.id;
  state.lastAddedTabId = f.id;
  renderizarTudo();
  marcarAlteracoesPendentes(true);
}

function renderizarTudo() {
  renderizarAbas();

  const fl = getFluxoAtivo();
  const welcome = document.getElementById("welcomeEmptyPanel");
  const workspace = document.getElementById("mainWorkspace");

  if (!fl) {
    if (welcome) welcome.style.display = "flex";
    if (workspace) workspace.style.display = "none";
    return;
  }

  if (!fl.linhaInicial || fl.linhaInicial < 1) fl.linhaInicial = 1;
  if (typeof fl.loopContinuo !== "boolean") fl.loopContinuo = true;

  if (!fl.monitorConfig) {
    fl.monitorConfig = {
      msgPronto: "Pronto! Pressione [Insert] para iniciar.",
      msgLoopGeral: "Executando loop de automação...",
      msgLoopItem: "",
      msgFinalizado: "Concluído!",
      modoExibicao: "completo",
      posicao: "bottom-right",
      cicloVida: "auto-script",
      exibirHudFlutuante: true
    };
  }

  if (welcome) welcome.style.display = "none";
  if (workspace) workspace.style.display = "grid";

  const inpFluxoNome = document.getElementById("inpFluxoNome");
  if (inpFluxoNome && document.activeElement !== inpFluxoNome) {
    inpFluxoNome.value = fl.nome;
  }
  document.getElementById("dispGatilhoGlobal").textContent = fl.gatilhoGlobal || "Insert";
  document.getElementById("dispGatilhoPause").textContent = fl.gatilhoPause || "—";
  document.getElementById("dispGatilhoExit").textContent = fl.gatilhoExit || "—";

  const chkLoop = document.getElementById("chkFluxoLoop");
  const isLoop = fl.loopContinuo !== false;
  if (chkLoop) chkLoop.checked = isLoop;

  const temExit = !!(fl.gatilhoExit && fl.gatilhoExit.trim());
  const btnTestar = document.getElementById("btnTestarSidebar");
  if (btnTestar) {
    btnTestar.style.opacity = temExit ? "1" : "0.62";
    btnTestar.title = temExit
      ? `Testar script (Encerrar: ${fl.gatilhoExit})`
      : "Defina uma tecla em 'Encerrar' antes de testar";
  }

  document.getElementById("hudMsgGeral").textContent = fl.monitorConfig.msgPronto;
  document.getElementById("hudMsgItem").textContent = `Item: ${fl.monitorConfig.msgLoopItem || "—"}`;

  const selTab = document.getElementById("selTabelaVinculada");
  if (selTab) {
    selTab.innerHTML = '<option value="">Nenhuma tabela</option>';
    state.tabelasSalvas.forEach(tb => {
      const opt = document.createElement("option");
      opt.value = tb.id;
      opt.textContent = `${tb.nome} (${tb.registros.length} linhas)`;
      selTab.appendChild(opt);
    });
    selTab.value = fl.tabelaId || "";
  }

  const tabVinc = getTabelaVinculadaAtiva();
  const temCsv = !!(tabVinc && tabVinc.registros.length > 0);
  const descLoop = document.getElementById("descModoLoopSidebar");
  if (descLoop) {
    if (isLoop) {
      descLoop.textContent = temCsv
        ? "Modo Loop: percorre até o fim do CSV ou encerrar"
        : "Modo Loop: repete continuamente até encerrar";
    } else {
      descLoop.textContent = temCsv
        ? "Ciclo único: executa apenas a linha inicial e para"
        : "Ciclo único: executa 1 vez e finaliza";
    }
  }

  const sbCsvBox = document.getElementById("sidebarCsvResumoBox");
  if (sbCsvBox) {
    if (temCsv) {
      const ini = Math.min(Math.max(1, fl.linhaInicial), tabVinc.registros.length);
      fl.linhaInicial = ini;
      sbCsvBox.style.display = "block";
      const sbInfo = document.getElementById("sidebarCsvLinhaInfo");
      if (sbInfo) sbInfo.textContent = `Lendo da Linha ${ini} de ${tabVinc.registros.length}`;
    } else {
      sbCsvBox.style.display = "none";
    }
  }

  renderizarFluxoVisual();
}

function renderizarAbas() {
  const box = document.getElementById("tabsLeft");
  if (!box) return;
  box.innerHTML = "";
  state.fluxos.forEach(f => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tab-btn" + (f.id === state.activeFluxoId ? " active" : "");
    if (f.id === state.lastAddedTabId) {
      btn.classList.add("var-enter-anim");
    }
    btn.textContent = `${f.nome} [${f.gatilhoGlobal || "Insert"}]`;
    btn.onclick = () => {
      state.activeFluxoId = f.id;
      renderizarTudo();
      marcarAlteracoesPendentes(true);
    };
    btn.oncontextmenu = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      fecharTodosMenus();
      state.contextTabId = f.id;
      const menu = document.getElementById("tabContextMenu");
      if (!menu) return;
      menu.style.left = Math.min(window.innerWidth - 170, ev.clientX) + "px";
      menu.style.top = Math.min(window.innerHeight - 120, ev.clientY) + "px";
      menu.classList.add("open");
    };
    box.appendChild(btn);
  });
  state.lastAddedTabId = null;

  const novo = document.createElement("button");
  novo.type = "button";
  novo.className = "btn-primary";
  novo.textContent = "+ Novo Script";
  novo.onclick = criarNovoScript;
  box.appendChild(novo);
}

async function acaoMenuAba(acao) {
  document.getElementById("tabContextMenu")?.classList.remove("open");
  const id = state.contextTabId;
  const idx = state.fluxos.findIndex(f => f.id === id);
  if (idx < 0) return;

  if (acao === "renomear") {
    const novoNome = prompt("Novo nome do modelo:", state.fluxos[idx].nome);
    if (novoNome && novoNome.trim()) {
      state.fluxos[idx].nome = novoNome.trim();
      renderizarTudo();
      marcarAlteracoesPendentes(true);
    }
  } else if (acao === "salvar") {
    await persistirEstado();
    mostrarToast(`Modelo "${state.fluxos[idx].nome}" salvo!`);
  } else if (acao === "excluir") {
    state.fluxos.splice(idx, 1);
    if (state.activeFluxoId === id) {
      state.activeFluxoId = state.fluxos[0]?.id || null;
    }
    renderizarTudo();
    marcarAlteracoesPendentes(true);
    mostrarToast("Modelo excluído.");
  }
}

function atualizarMetaFluxo() {
  const fl = getFluxoAtivo();
  if (!fl) return;
  const tabelaAnterior = fl.tabelaId;
  const inpNome = document.getElementById("inpFluxoNome");
  const rawNome = inpNome ? inpNome.value : fl.nome;
  if (rawNome.trim()) {
    fl.nome = rawNome.trim();
  }
  const selTab = document.getElementById("selTabelaVinculada");
  if (selTab) fl.tabelaId = selTab.value;
  const chkLoop = document.getElementById("chkFluxoLoop");
  if (chkLoop) fl.loopContinuo = chkLoop.checked;
  if (fl.tabelaId !== tabelaAnterior) {
    fl.linhaInicial = 1;
  }
  renderizarTudo();
  marcarAlteracoesPendentes(true);
}

// ============================================================================
// VISUALIZADOR DE LINHAS CSV & ESCOLHA DE ONDE COMEÇAR
// ============================================================================
function renderizarTabelaPreviewCsv(tableId, highlightCols = []) {
  const tableEl = document.getElementById(tableId);
  if (!tableEl) return;

  const fl = getFluxoAtivo();
  const tab = getTabelaVinculadaAtiva();
  if (!fl || !tab || !tab.registros.length) {
    tableEl.innerHTML = `<tbody><tr><td style="color:var(--text-muted); text-align:center; padding:14px;">Nenhum registro carregado neste CSV.</td></tr></tbody>`;
    return;
  }

  const linhaIni = Math.min(Math.max(1, fl.linhaInicial || 1), tab.registros.length);
  fl.linhaInicial = linhaIni;

  let html = `<thead><tr><th style="width:74px;">Linha</th>`;
  tab.colunas.forEach(c => {
    const isSel = highlightCols.includes(c);
    const ord = highlightCols.indexOf(c) + 1;
    html += `<th class="${isSel ? "csv-col-selected" : ""}">${escaparHtml(c)}${isSel ? ` <span class="csv-col-ord">#${ord}</span>` : ""}</th>`;
  });
  html += `</tr></thead><tbody>`;

  tab.registros.forEach((reg, idx) => {
    const numLinha = idx + 1;
    let rowClass = "csv-row-clickable";
    let badge = `${numLinha}`;
    if (numLinha < linhaIni) {
      rowClass += " csv-row-skipped";
    } else if (numLinha === linhaIni) {
      rowClass += " csv-row-start";
      badge = `▶ ${numLinha}`;
    }

    html += `<tr class="${rowClass}" onclick="selecionarLinhaCsvPorClique(${numLinha})" title="Clique para começar a ler a partir da Linha ${numLinha}">`;
    html += `<td class="csv-line-num">${badge}</td>`;
    tab.colunas.forEach(c => {
      const isSel = highlightCols.includes(c);
      html += `<td class="${isSel ? "csv-cell-target" : ""}">${escaparHtml(reg[c] || "")}</td>`;
    });
    html += `</tr>`;
  });

  html += `</tbody>`;
  tableEl.innerHTML = html;
}

function selecionarLinhaCsvPorClique(numLinha) {
  definirLinhaInicialCsv(numLinha);
  mostrarToast(`Leitura configurada para começar na Linha ${numLinha}`);
}

function definirLinhaInicialCsv(valor) {
  const fl = getFluxoAtivo();
  const tab = getTabelaVinculadaAtiva();
  if (!fl || !tab || !tab.registros.length) return;

  let n = parseInt(valor || "1", 10);
  if (isNaN(n) || n < 1) n = 1;
  if (n > tab.registros.length) n = tab.registros.length;
  fl.linhaInicial = n;

  const inpModal = document.getElementById("inpLinhaInicialCsvModal");
  if (inpModal) inpModal.value = n;

  const inpPasso = document.getElementById("inpLinhaInicialColar");
  if (inpPasso) inpPasso.value = n;

  const banner = document.getElementById("resumoSelecaoLinhaModal");
  if (banner) {
    const restam = tab.registros.length - n + 1;
    banner.innerHTML = `Começando na <strong>Linha ${n}</strong> • Serão processadas <strong>${restam}</strong> de ${tab.registros.length} linhas.`;
  }

  renderizarTabelaPreviewCsv("tabelaPreviewLinhaModal", []);
  renderizarTabelaPreviewCsv("tabelaPreviewColarModal", state.tempColarColunas);
  atualizarPreviewCelulaColar();

  const sbInfo = document.getElementById("sidebarCsvLinhaInfo");
  if (sbInfo) sbInfo.textContent = `Lendo da Linha ${n} de ${tab.registros.length}`;
  renderizarFluxoVisual();
  marcarAlteracoesPendentes(true);
}

function abrirModalEscolherLinhaCsv() {
  const fl = getFluxoAtivo();
  const tab = getTabelaVinculadaAtiva();
  if (!fl || !tab) return;

  const inpModal = document.getElementById("inpLinhaInicialCsvModal");
  if (inpModal) {
    inpModal.value = fl.linhaInicial || 1;
    inpModal.max = tab.registros.length;
  }
  definirLinhaInicialCsv(fl.linhaInicial || 1);
  document.getElementById("modalEscolherLinhaCsv")?.classList.add("open");
}

function fecharModalEscolherLinhaCsv() {
  document.getElementById("modalEscolherLinhaCsv")?.classList.remove("open");
}

// ============================================================================
// MONITOR
// ============================================================================
function abrirModalConfigMonitor() {
  const fl = getFluxoAtivo();
  if (!fl) return;
  const m = fl.monitorConfig;
  document.getElementById("inpMonPronto").value = m.msgPronto || "";
  document.getElementById("inpMonLoopGeral").value = m.msgLoopGeral || "";
  document.getElementById("inpMonLoopItem").value = (m.msgLoopItem || "").replace(/\s*\{idx\}/g, "").trim();
  document.getElementById("inpMonFinalizado").value = m.msgFinalizado || "";
  document.getElementById("selHudModoExibicao").value = m.modoExibicao || "completo";
  document.getElementById("selHudPosicao").value = m.posicao || "bottom-right";
  document.getElementById("selHudCicloVida").value = m.cicloVida || "auto-script";
  document.getElementById("chkExibirHudFlutuante").checked = m.exibirHudFlutuante !== false;

  const chipsBox = document.getElementById("chipsColunasMonitor");
  const dicaBox = document.getElementById("dicaVariaveisMonitor");
  const tab = getTabelaVinculadaAtiva();
  const cols = tab ? tab.colunas.filter(c => c.toLowerCase() !== "idx" && !/^\d+$/.test(c)) : [];

  if (chipsBox) {
    if (cols.length > 0) {
      if (dicaBox) {
        dicaBox.innerHTML = `Escreva o nome exato da coluna entre chaves (ex.: <span style="color:var(--accent-text);">{${escaparHtml(cols[0])}}</span>). Clique abaixo para inserir:`;
      }
      chipsBox.innerHTML = cols.map(c =>
        `<button type="button" class="chip-col" onclick="inserirPlaceholderMonitor('{${escaparJsArg(c)}}')">{${escaparHtml(c)}}</button>`
      ).join("");
    } else {
      if (dicaBox) {
        dicaBox.innerHTML = `Vincule uma tabela CSV para liberar os botões de coluna. O código deve ser escrito exatamente como o nome da coluna entre chaves (ex.: <span style="color:var(--accent-text);">{Codigo}</span>).`;
      }
      chipsBox.innerHTML = "";
    }
  }

  if (typeof atualizarPreviewMonitor1707 === "function") atualizarPreviewMonitor1707();
  document.getElementById("modalConfigMonitor")?.classList.add("open");
}

function inserirPlaceholderMonitor(tag) {
  const inp = document.getElementById("inpMonLoopItem");
  if (!inp) return;
  inp.value = (inp.value + " " + tag).trim();
  inp.focus();
  if (typeof atualizarPreviewMonitor1707 === "function") atualizarPreviewMonitor1707();
}

async function salvarConfigMonitor() {
  const fl = getFluxoAtivo();
  if (!fl) return;
  fl.monitorConfig = {
    msgPronto: document.getElementById("inpMonPronto").value.trim() || "Pronto para iniciar",
    msgLoopGeral: document.getElementById("inpMonLoopGeral").value.trim() || "Executando loop...",
    msgLoopItem: document.getElementById("inpMonLoopItem").value.trim(),
    msgFinalizado: document.getElementById("inpMonFinalizado").value.trim() || "Concluído!",
    modoExibicao: document.getElementById("selHudModoExibicao").value || "completo",
    posicao: document.getElementById("selHudPosicao").value || "bottom-right",
    cicloVida: document.getElementById("selHudCicloVida").value || "auto-script",
    exibirHudFlutuante: document.getElementById("chkExibirHudFlutuante").checked
  };
  document.getElementById("modalConfigMonitor")?.classList.remove("open");
  renderizarTudo();
  marcarAlteracoesPendentes(true);
  try {
    const res = await window.pywebview.api.salvar_monitor_fluxo(fl, state.appSettings);
    if (res && res.ok === false) {
      mostrarToast(res.erro || "Erro ao salvar monitor HTML.");
      return;
    }
    mostrarToast("Monitor HTML atualizado e salvo na pasta!");
  } catch (err) {
    console.error("Erro ao salvar monitor:", err);
    mostrarToast("Erro ao salvar monitor HTML.");
  }
}

async function atualizarHudAoVivo() {
  const fl = getFluxoAtivo();
  if (!fl) return;
  try {
    const st = await window.pywebview.api.ler_status_monitor_vivo();
    if (!st || !st.geral) return;

    const estadoUpper = String(st.estado || "").toUpperCase();
    const isConcluido = estadoUpper === "CONCLUIDO" || estadoUpper === "CONCLUÍDO";
    const pill = document.getElementById("hudEstadoPill");
    if (pill) {
      pill.textContent = st.estado || "Pronto";
      pill.className = "hud-state-pill" +
        (estadoUpper === "EXECUTANDO" ? " exec" : isConcluido ? " done" : "");
    }

    const msgGeral = document.getElementById("hudMsgGeral");
    if (msgGeral) msgGeral.textContent = st.geral;
    const msgItem = document.getElementById("hudMsgItem");
    if (msgItem) msgItem.textContent = st.item || "—";
    const contagem = document.getElementById("hudContagem");
    if (contagem) contagem.textContent = `${st.atual || 0} / ${st.total || 0}`;
    const passoAtual = document.getElementById("hudPassoAtual");
    if (passoAtual) passoAtual.textContent = `Passo: ${st.passo || "—"}`;

    const pct = st.total > 0 ? Math.min(100, Math.round((st.atual / st.total) * 100)) : 0;
    const progFill = document.getElementById("hudProgFill");
    if (progFill) progFill.style.width = pct + "%";

    if (["CONCLUIDO", "CONCLUÍDO", "FINALIZADO", "PARADO", "ENCERRADO"].includes(estadoUpper)) {
      const badge = document.getElementById("statusBadge");
      const statusText = document.getElementById("statusText");
      if (badge?.classList.contains("running")) {
        badge.classList.remove("running");
        if (statusText) statusText.textContent = "Pronto";
      }
    }
  } catch (_) {}
}

// ============================================================================
// CAPTURA DE TECLA
// ============================================================================
function normalizarNomeTecla(code, key) {
  if (code === "Space" || key === " ") return "Space";
  if (key === "Escape") return "Escape";
  if (key === "Enter") return "Enter";
  if (key === "Tab") return "Tab";
  if (key === "Backspace") return "Backspace";
  if (key === "Delete") return "Delete";
  if (key === "Insert") return "Insert";
  if (key === "Home") return "Home";
  if (key === "End") return "End";
  if (key === "PageUp") return "PgUp";
  if (key === "PageDown") return "PgDn";
  if (key === "ArrowUp") return "Up";
  if (key === "ArrowDown") return "Down";
  if (key === "ArrowLeft") return "Left";
  if (key === "ArrowRight") return "Right";
  if (/^F\d{1,2}$/i.test(key)) return key.toUpperCase();
  if (key.length === 1) return key.toUpperCase();
  return key;
}

function iniciarCapturaTecla(destinoCampo, displayId, triggerId) {
  if (capturaAtiva) finalizarCapturaTecla();

  const dispEl = document.getElementById(displayId);
  const trigEl = document.getElementById(triggerId);
  if (!dispEl || !trigEl) return;

  dispEl.textContent = "Aperte...";
  trigEl.classList.add("listening");

  const modsPressionados = new Set();
  let teclaPrincipal = "";

  const onKeyDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.ctrlKey || e.key === "Control") modsPressionados.add("Ctrl");
    if (e.altKey || e.key === "Alt") modsPressionados.add("Alt");
    if (e.shiftKey || e.key === "Shift") modsPressionados.add("Shift");

    if (!["Control", "Alt", "Shift", "Meta"].includes(e.key)) {
      teclaPrincipal = normalizarNomeTecla(e.code, e.key);
    }

    const partes = [...modsPressionados];
    if (teclaPrincipal) partes.push(teclaPrincipal);
    if (partes.length) dispEl.textContent = partes.join(" + ");
  };

  const onKeyUp = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!teclaPrincipal) {
      if (e.key === "Control") modsPressionados.delete("Ctrl");
      if (e.key === "Alt") modsPressionados.delete("Alt");
      if (e.key === "Shift") modsPressionados.delete("Shift");
      const restantes = [...modsPressionados];
      dispEl.textContent = restantes.length ? restantes.join(" + ") : "Aperte...";
      return;
    }

    const partes = [...modsPressionados, teclaPrincipal];
    const resultado = partes.join(" + ");
    aplicarTeclaCapturada(destinoCampo, resultado);
    finalizarCapturaTecla(resultado);
  };

  capturaAtiva = { onKeyDown, onKeyUp, displayId, triggerId };
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("keyup", onKeyUp, true);
}

function finalizarCapturaTecla(valorFinal = null) {
  if (!capturaAtiva) return;
  window.removeEventListener("keydown", capturaAtiva.onKeyDown, true);
  window.removeEventListener("keyup", capturaAtiva.onKeyUp, true);

  const dispEl = document.getElementById(capturaAtiva.displayId);
  const trigEl = document.getElementById(capturaAtiva.triggerId);
  if (dispEl && valorFinal) dispEl.textContent = valorFinal;
  if (trigEl) trigEl.classList.remove("listening");
  capturaAtiva = null;
}

function aplicarTeclaCapturada(destino, valor) {
  const fl = getFluxoAtivo();
  if (destino === "gatilhoGlobal" && fl) {
    fl.gatilhoGlobal = valor;
    renderizarAbas();
    renderizarFluxoVisual();
    marcarAlteracoesPendentes(true);
  } else if (destino === "gatilhoPause" && fl) {
    fl.gatilhoPause = valor;
    marcarAlteracoesPendentes(true);
  } else if (destino === "gatilhoExit" && fl) {
    fl.gatilhoExit = valor;
    renderizarTudo();
    marcarAlteracoesPendentes(true);
  } else if (destino === "passoTecla") {
    state.tempPassoTecla = valor;
    atualizarNomePassoSeAutomatico({ tecla: valor });
  } else if (destino === "passoBotaoUsuario") {
    state.tempPassoBotaoUsuario = valor;
  } else if (destino === "cfgAtalhoPadrao") {
    state.tempCfgAtalhoPadrao = valor;
  }
  mostrarToast(`Tecla definida: ${valor}`);
}

function limparTeclaFluxo(campo, dispId) {
  const fl = getFluxoAtivo();
  if (!fl) return;
  fl[campo] = "";
  const dispEl = document.getElementById(dispId);
  if (dispEl) dispEl.textContent = "—";
  if (campo === "gatilhoExit") {
    renderizarTudo();
  }
  marcarAlteracoesPendentes(true);
}

// ============================================================================
// EXPORTAÇÃO & TESTE
// ============================================================================
function solicitarGerarAhk() {
  const fl = getFluxoAtivo();
  if (!fl) return;
  const temPause = !!(fl.gatilhoPause && fl.gatilhoPause.trim());
  const temExit = !!(fl.gatilhoExit && fl.gatilhoExit.trim());

  if (!temPause && !temExit) {
    document.getElementById("modalAvisoSeguranca")?.classList.add("open");
    return;
  }
  executarGeracaoAhk("gerar");
}

function confirmarGerarMesmoAssim() {
  document.getElementById("modalAvisoSeguranca")?.classList.remove("open");
  executarGeracaoAhk("gerar");
}

function testarDiretoAhk() {
  const fl = getFluxoAtivo();
  if (!fl) return;
  const temExit = !!(fl.gatilhoExit && fl.gatilhoExit.trim());

  if (!temExit) {
    mostrarToast("Selecione uma tecla em 'Encerrar' antes de testar o script!");
    const trigExit = document.getElementById("trigGatilhoExit");
    if (trigExit) {
      trigExit.classList.add("listening");
      clearTimeout(trigExit._warnTimer);
      trigExit._warnTimer = setTimeout(() => trigExit.classList.remove("listening"), 1800);
    }
    return;
  }

  executarGeracaoAhk("testar");
}

async function salvarAlteracoesScript() {
  await persistirEstado();
  mostrarToast("Alterações salvas!");
}

async function executarGeracaoAhk(modo) {
  const fl = getFluxoAtivo();
  if (!fl) return;
  await persistirEstado();

  const tab = getTabelaVinculadaAtiva();
  const registros = tab ? tab.registros : [];
  let res = null;
  try {
    res = await window.pywebview.api.gerar_modelo_ahk(
      fl,
      registros,
      modo,
      state.appSettings
    );
  } catch (err) {
    console.error("Erro ao gerar modelo:", err);
    alert("Erro ao gerar modelo.");
    return;
  }

  if (!res || !res.ok) {
    alert(res?.erro || "Erro ao gerar modelo.");
    return;
  }

  if (modo === "testar") {
    document.getElementById("statusBadge")?.classList.add("running");
    const statusText = document.getElementById("statusText");
    if (statusText) statusText.textContent = `Teste Ativo (${fl.gatilhoGlobal})`;
    mostrarToast(`Teste ativo! Pressione [${fl.gatilhoGlobal}] para executar.`);
  } else {
    const camEl = document.getElementById("caminhoArquivoGerado");
    if (camEl) camEl.textContent = `Salvo em: ${res.pasta}`;
    const txtEl = document.getElementById("txtCodigoGerado");
    if (txtEl) txtEl.value = res.codigo;
    document.getElementById("modalCodigo")?.classList.add("open");
  }
}

// ============================================================================
// FLUXO VISUAL
// ============================================================================
function formatarNomeTecnicoFuncao(p) {
  if (p.categoria === "comando_vinculo") {
    const subTxt = (p.subtipo || "").replaceAll("_", " ");
    return subTxt ? `Comando vinculado — ${subTxt}` : "Comando vinculado";
  }
  const catCap = p.categoria ? (p.categoria.charAt(0).toUpperCase() + p.categoria.slice(1)) : "Ação";
  const subTxt = (p.subtipo || "").replaceAll("_", " ");
  return subTxt ? `${catCap} — ${subTxt}` : catCap;
}

function renomearPassoRapido(idx) {
  const fl = getFluxoAtivo();
  if (!fl || !fl.passos[idx]) return;
  const p = fl.passos[idx];
  const atual = p.nomePersonalizado || "";
  const novo = prompt(`O que esta função (${formatarNomeTecnicoFuncao(p)}) vai fazer?\n(Deixe vazio para voltar ao nome automático)`, atual);
  if (novo === null) return;
  const limpo = novo.trim();
  p.nomeManual = !!limpo;
  p.nomePersonalizado = limpo || gerarNomeAutomaticoAcao(p);
  renderizarFluxoVisual();
  marcarAlteracoesPendentes(true);
}

function renderizarFluxoVisual() {
  const fl = getFluxoAtivo();
  const canvas = document.getElementById("flowCanvas");
  if (!fl || !canvas) return;
  canvas.innerHTML = "";

  const tabVinc = getTabelaVinculadaAtiva();
  const modoCicloTxt = fl.loopContinuo !== false ? " • Modo Loop" : " • Ciclo Único";
  const infoLoop = tabVinc
    ? ` • CSV: "${tabVinc.nome}" (a partir da Linha ${fl.linhaInicial || 1})${modoCicloTxt}`
    : modoCicloTxt;

  const trig = document.createElement("div");
  trig.className = "flow-trigger-node";
  trig.innerHTML = `
    <span class="trigger-icon-box">${ICONS.bolt}</span>
    <span class="trigger-label">Gatilho ao pressionar${escaparHtml(infoLoop)}</span>
    <span class="trigger-keycap">${escaparHtml(fl.gatilhoGlobal || "Insert")}</span>
  `;
  canvas.appendChild(trig);

  canvas.appendChild(criarConectorComMais(0));

  fl.passos.forEach((p, idx) => {
    const card = document.createElement("div");
    card.className = "flow-step-card";
    card.dataset.stepIndex = idx;
    if (state.lastAddedStepIndex === idx) {
      card.classList.add("step-enter-anim");
    }

    let resumo = [];
    if (p.categoria === "clicar") {
      if (p.subtipo === "arrastar") {
        resumo.push(`Arrastar (${p.x}, ${p.y}) → (${p.x2}, ${p.y2})`);
      } else if (p.subtipo === "loop") {
        let cond = `${p.loopQtdCliques} cliques`;
        if (p.loopModo === "tempo") cond = `por ${p.loopTempoValor}${p.loopTempoUnidade}`;
        else if (p.loopModo === "janela") cond = `até abrir "${p.loopJanelaNome || "janela"}"`;
        resumo.push(`Loop (${p.loopBotao}) em (${p.x}, ${p.y}) — ${cond} • ${p.loopIntervaloMs}ms`);
      } else {
        resumo.push(`Clique ${p.subtipo} em (${p.x}, ${p.y})`);
      }
    } else if (p.categoria === "digitar") {
      if (p.subtipo === "coluna_tabela" && p.colunaTabela) resumo.push(`Coluna: ${p.colunaTabela}`);
      else if (p.subtipo === "texto_fixo" && p.texto) resumo.push(`Texto: "${p.texto}"`);
      else if (p.subtipo === "tecla" && p.tecla) resumo.push(`Tecla: [${p.tecla}]`);
    } else if (p.categoria === "colar") {
      if (p.subtipo === "clipboard") {
        resumo.push(`Colar conteúdo atual do Clipboard (Ctrl + V)`);
      } else if (p.subtipo === "coluna_via_clipboard") {
        const cols = (p.colunasTabela && p.colunasTabela.length)
          ? p.colunasTabela
          : (p.colunaTabela ? [p.colunaTabela] : []);
        const sepTxt = (cols.length > 1 && p.teclaEntreColunas) ? ` (sep: ${p.teclaEntreColunas})` : "";
        resumo.push(`Célula CSV: [${cols.join(" → ") || "nenhuma"}]${sepTxt} • Início Linha ${fl.linhaInicial || 1}`);
      } else if (p.texto) {
        resumo.push(`Colar texto: "${p.texto}"`);
      }
    } else if (p.categoria === "copiar") {
      if (p.subtipo === "tudo_e_copiar") {
        resumo.push(`Selecionar tudo e copiar (Ctrl + A → Ctrl + C)`);
      } else {
        resumo.push(`Copiar seleção atual (Ctrl + C)`);
      }
    } else if (p.categoria === "deletar") {
      const reps = Math.max(1, parseInt(p.repeticoes || "1", 10));
      if (p.subtipo === "selecionar_tudo_apagar") {
        resumo.push(`Selecionar tudo e apagar (Ctrl + A → Backspace)`);
      } else if (p.subtipo === "delete") {
        resumo.push(`Delete (${reps}x)`);
      } else {
        resumo.push(`Backspace (${reps}x)`);
      }
    } else if (p.categoria === "janela") {
      resumo.push(`Janela: "${p.janelaNome}"`);
    } else if (p.categoria === "comando_vinculo") {
      const alvo = p.gatilhoVinculo ? ` [${p.gatilhoVinculo}]` : "";
      resumo.push(`Comando (${p.tipoVinculo || "direto"}${alvo}): ${p.comandoVinculo || "—"}`);
    }

    const espAbrir = !!(p.esperarJanelaAbrir || p.esperarJanela);
    const winAbrir = p.janelaAbrirNome || (p.esperarJanela ? (p.janelaNome || "") : "") || "";
    const espFechar = !!p.esperarJanelaFechar;
    const winFechar = p.janelaFecharNome || "";

    if (espAbrir && winAbrir && espFechar && winFechar) {
      if (winAbrir === winFechar) {
        resumo.push(`Abrir e fechar "${winAbrir}"`);
      } else {
        resumo.push(`Abrir "${winAbrir}" → Fechar "${winFechar}"`);
      }
    } else {
      if (espAbrir && winAbrir) resumo.push(`Abrir "${winAbrir}"`);
      if (espFechar && winFechar) resumo.push(`Fechar "${winFechar}"`);
    }

    if (p.aguardarBotao) resumo.push(`Pausa [${p.botaoUsuario}]`);
    if (Number(p.sleepValor) > 0) resumo.push(`Sleep ${p.sleepValor}${p.sleepUnidade}`);

    const iconeCat = ICONS[p.categoria] || ICONS.clicar;
    const funcTecnica = formatarNomeTecnicoFuncao(p);
    const nomeOperador = (p.nomePersonalizado || "").trim();

    card.innerHTML = `
      <div class="step-cat-icon" title="${escaparHtml(funcTecnica)}">${iconeCat}</div>
      <div class="flow-step-content">
        <div class="flow-step-top">
          <div class="row-inline" style="gap:7px; flex-wrap:wrap; min-width:0;">
            <span class="step-index">#${idx + 1}</span>
            <span class="step-func-tag">${escaparHtml(funcTecnica)}</span>
            ${nomeOperador
              ? `<span class="step-custom-name" onclick="renomearPassoRapido(${idx})" title="Clique para renomear">${escaparHtml(nomeOperador)}</span>`
              : `<button type="button" class="btn-step-rename-hint" onclick="renomearPassoRapido(${idx})" title="Definir o que esta função faz">+ Nomear ação</button>`
            }
          </div>
          <div class="flow-node-actions">
            <button type="button" class="btn-node-edit" onclick="abrirModalPasso(${idx}, true)" title="Editar passo">
              ${ICONS.edit}
              <span>Editar</span>
            </button>
            <button type="button" class="btn-node-del" onclick="removerPasso(${idx})" title="Remover passo">
              ${ICONS.trash}
            </button>
          </div>
        </div>
        <div class="step-summary">${escaparHtml(resumo.join("  •  ") || "Ação configurada")}</div>
      </div>
    `;
    canvas.appendChild(card);
    canvas.appendChild(criarConectorComMais(idx + 1));
  });

  state.lastAddedStepIndex = null;
}

function criarConectorComMais(insertIdx) {
  const wrap = document.createElement("div");
  wrap.className = "flow-connector";
  wrap.innerHTML = `
    <div class="flow-line"></div>
    <button type="button" class="flow-plus-btn" title="Adicionar ação nesta posição">${ICONS.plus}</button>
    <div class="flow-line"></div>
    <div class="flow-arrow"></div>
  `;
  wrap.querySelector(".flow-plus-btn").onclick = () => abrirModalPasso(insertIdx, false);
  return wrap;
}

function removerPasso(idx) {
  const fl = getFluxoAtivo();
  if (!fl || !fl.passos[idx]) return;
  const flId = fl.id;
  const passoAlvo = fl.passos[idx];
  const cardEl = document.querySelector(`.flow-step-card[data-step-index="${idx}"]`);
  if (cardEl) {
    if (cardEl.dataset.removing === "1") return;
    cardEl.dataset.removing = "1";
    cardEl.classList.add("step-exit-anim");
    setTimeout(() => {
      const flAtual = state.fluxos.find(f => f.id === flId);
      if (!flAtual) return;
      const realIdx = flAtual.passos.indexOf(passoAlvo);
      if (realIdx >= 0) {
        flAtual.passos.splice(realIdx, 1);
        if (state.activeFluxoId === flId) renderizarFluxoVisual();
        marcarAlteracoesPendentes(true);
      }
    }, 170);
  } else {
    fl.passos.splice(idx, 1);
    renderizarFluxoVisual();
    marcarAlteracoesPendentes(true);
  }
}

function limparPassosFluxo() {
  const fl = getFluxoAtivo();
  if (!fl || !fl.passos.length) return;
  if (!confirm(`Deseja realmente limpar todas as ${fl.passos.length} ações de "${fl.nome}"?`)) return;
  fl.passos = [];
  renderizarFluxoVisual();
  marcarAlteracoesPendentes(true);
  mostrarToast("Fluxo limpo.");
}

// ============================================================================
// WINSPY INTEGRADO
// ============================================================================
async function capturarJanelaComWinSpy(inputId) {
  let res = null;
  try {
    res = await window.pywebview.api.capturar_janela_winspy();
  } catch (err) {
    console.error("Erro no WinSpy de janela:", err);
    mostrarToast("Erro ao capturar janela.");
    return;
  }
  if (!res || !res.ok || !res.janela) {
    mostrarToast("Captura de janela cancelada.");
    return;
  }
  const inp = document.getElementById(inputId);
  if (inp) {
    inp.value = res.janela;
    inp.focus();
  }
  if (
    inputId === "inpJanelaAbrir" &&
    document.getElementById("chkEsperarJanelaFechar")?.checked &&
    !document.getElementById("inpJanelaFechar")?.value.trim()
  ) {
    const inpFechar = document.getElementById("inpJanelaFechar");
    if (inpFechar) inpFechar.value = res.janela;
  }
  mostrarToast(`Janela capturada: "${res.janela}"`);
}

async function preencherSelectsJanelasAbertas() {
  try {
    const lista = await window.pywebview?.api?.listar_janelas?.();
    state.janelas = Array.isArray(lista) ? lista : [];
  } catch (err) {
    console.warn("Falha ao listar janelas:", err);
    state.janelas = [];
  }

  ["selJanelasAbertasAbrir", "selJanelasAbertasFechar"].forEach(selectId => {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    sel.innerHTML = '<option value="">Ou escolha uma janela aberta agora...</option>';
    state.janelas.forEach(j => {
      const opt = document.createElement("option");
      opt.value = j.titulo;
      opt.textContent = j.titulo;
      sel.appendChild(opt);
    });
  });
}

// ============================================================================
// MODAL DE AÇÃO (+)
// ============================================================================
function fecharModalPasso() {
  finalizarCapturaTecla();
  document.getElementById("modalPasso")?.classList.remove("open");
}

async function abrirModalPasso(idx, isEdit) {
  const fl = getFluxoAtivo();
  if (!fl) {
    mostrarToast("Crie ou selecione um modelo antes de adicionar passos.");
    return;
  }

  const modal = document.getElementById("modalPasso");
  if (!modal) return;

  state.editingStepIndex = isEdit ? idx : null;
  state.insertIndex = idx;

  const tituloEl = document.getElementById("tituloModalPasso");
  if (tituloEl) {
    tituloEl.textContent = isEdit
      ? `Editar Passo #${idx + 1}`
      : `Nova Ação (Posição #${idx + 1})`;
  }

  const tabVinc = getTabelaVinculadaAtiva();
  const primeiraCol = tabVinc && tabVinc.colunas.length ? [tabVinc.colunas[0]] : [];

  const inpNome = document.getElementById("inpNomePassoPersonalizado");
  if (inpNome) {
    inpNome.placeholder = "Automático ao salvar (ou digite aqui)";
    inpNome.oninput = () => {
      inpNome.dataset.manual = inpNome.value.trim() ? "1" : "";
    };
  }

  if (isEdit && fl.passos[idx]) {
    const p = fl.passos[idx];
    state.tempCoords = { x: p.x || 0, y: p.y || 0, x2: p.x2 || 0, y2: p.y2 || 0 };
    state.tempAlvo = { elemento: p.elementoNome || "", janela: p.janelaAlvo || "" };
    state.tempPassoTecla = p.tecla || "Enter";
    state.tempPassoBotaoUsuario = p.botaoUsuario || "Space";
    state.tempColarColunas = (p.colunasTabela && p.colunasTabela.length)
      ? [...p.colunasTabela]
      : (p.colunaTabela ? [p.colunaTabela] : primeiraCol);
    state.tempColarTeclaEntre = p.teclaEntreColunas ?? "Tab";

    if (inpNome) {
      inpNome.value = p.nomePersonalizado || "";
      const ehManual = typeof p.nomeManual === "boolean" ? p.nomeManual : !!p.nomePersonalizado;
      inpNome.dataset.manual = ehManual ? "1" : "";
    }

    document.getElementById("inpNomePassoPersonalizado").value = p.nomePersonalizado || "";
    selecionarCategoria(p.categoria, p);

    const espAbrir = !!(p.esperarJanelaAbrir || p.esperarJanela);
    const winAbrir = p.janelaAbrirNome || (p.esperarJanela ? (p.janelaNome || "") : "");
    const timeoutAbrir = p.janelaAbrirTimeout ?? p.janelaTimeout ?? 30;
    document.getElementById("chkEsperarJanelaAbrir").checked = espAbrir;
    document.getElementById("boxConfigJanelaAbrir").style.display = espAbrir ? "flex" : "none";
    document.getElementById("inpJanelaAbrir").value = espAbrir ? winAbrir : "";
    document.getElementById("inpTimeoutJanelaAbrir").value = timeoutAbrir;

    const espFechar = !!p.esperarJanelaFechar;
    const winFechar = p.janelaFecharNome || "";
    const timeoutFechar = p.janelaFecharTimeout ?? 30;
    document.getElementById("chkEsperarJanelaFechar").checked = espFechar;
    document.getElementById("boxConfigJanelaFechar").style.display = espFechar ? "flex" : "none";
    document.getElementById("inpJanelaFechar").value = espFechar ? winFechar : "";
    document.getElementById("inpTimeoutJanelaFechar").value = timeoutFechar;

    document.getElementById("chkAguardarBotao").checked = !!p.aguardarBotao;
    document.getElementById("boxBotaoUsuario").style.display = p.aguardarBotao ? "grid" : "none";
    document.getElementById("dispBotaoPasso").textContent = state.tempPassoBotaoUsuario;
    document.getElementById("inpMensagemBotao").value = p.mensagemBotao || "";
    document.getElementById("inpSleepValor").value = p.sleepValor ?? (state.appSettings.sleepPadraoMs ?? 250);
    document.getElementById("selSleepUnidade").value = p.sleepUnidade || "ms";
  } else {
    state.tempCoords = { x: 0, y: 0, x2: 0, y2: 0 };
    state.tempAlvo = { elemento: "", janela: "" };
    state.tempPassoTecla = "Enter";
    state.tempPassoBotaoUsuario = "Space";
    state.tempColarColunas = primeiraCol;
    state.tempColarTeclaEntre = "Tab";

    if (inpNome) {
      inpNome.value = "";
      inpNome.dataset.manual = "";
    }

    document.getElementById("inpNomePassoPersonalizado").value = "";
    selecionarCategoria("clicar");

    document.getElementById("chkEsperarJanelaAbrir").checked = false;
    document.getElementById("boxConfigJanelaAbrir").style.display = "none";
    document.getElementById("inpJanelaAbrir").value = "";
    document.getElementById("inpTimeoutJanelaAbrir").value = 30;

    document.getElementById("chkEsperarJanelaFechar").checked = false;
    document.getElementById("boxConfigJanelaFechar").style.display = "none";
    document.getElementById("inpJanelaFechar").value = "";
    document.getElementById("inpTimeoutJanelaFechar").value = 30;

    document.getElementById("chkAguardarBotao").checked = false;
    document.getElementById("boxBotaoUsuario").style.display = "none";
    document.getElementById("dispBotaoPasso").textContent = "Space";
    document.getElementById("inpSleepValor").value = state.appSettings.sleepPadraoMs ?? 250;
    document.getElementById("selSleepUnidade").value = "ms";
  }

  modal.classList.add("open");
  preencherSelectsJanelasAbertas();
}

function selecionarCategoria(cat, dadosEdit = null) {
  state.categoriaAtual = cat;
  document.querySelectorAll(".cat-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.cat === cat);
  });

  const box = document.getElementById("subnivelBox");
  if (!box) return;
  const fl = getFluxoAtivo();
  const tabVinc = getTabelaVinculadaAtiva();
  const opcoesColunas = tabVinc
    ? tabVinc.colunas.map(c => `<option value="${escaparHtml(c)}">${escaparHtml(c)}</option>`).join("")
    : '<option value="">(Vincule uma tabela primeiro)</option>';

  if (cat === "clicar") {
    box.innerHTML = `
      <div>
        <label>Tipo de clique</label>
        <select id="subTipoAcao" onchange="atualizarCamposClique()">
          <option value="esquerdo">Clique Esquerdo Simples</option>
          <option value="direito">Clique Direito</option>
          <option value="duplo">Duplo Clique Esquerdo</option>
          <option value="loop">Clique em Loop (Repetição)</option>
          <option value="arrastar">Segurar e Arrastar (Área)</option>
        </select>
      </div>
      <div class="row-inline" style="align-items:flex-end;">
        <div style="flex:1;"><label>X</label><input type="number" id="inpCoordX" value="${state.tempCoords.x}" /></div>
        <div style="flex:1;"><label>Y</label><input type="number" id="inpCoordY" value="${state.tempCoords.y}" /></div>
        <button type="button" class="btn-spy" onclick="capturarWinSpyPasso()">⌖ WinSpy</button>
      </div>
      <div id="wrapDragCoords" class="grid-2" style="display:none;">
        <div><label>X Destino</label><input type="number" id="inpCoordX2" value="${state.tempCoords.x2}" /></div>
        <div><label>Y Destino</label><input type="number" id="inpCoordY2" value="${state.tempCoords.y2}" /></div>
        <div>
          <label>Botão ao arrastar</label>
          <select id="selBotaoArraste">
            <option value="esquerdo">Esquerdo</option>
            <option value="direito">Direito</option>
          </select>
        </div>
      </div>
      <div id="wrapLoopClique" style="display:none; flex-direction:column; gap:8px;">
        <div class="grid-2">
          <div>
            <label>Botão no loop</label>
            <select id="selLoopBotao">
              <option value="esquerdo">Esquerdo</option>
              <option value="direito">Direito</option>
              <option value="duplo">Duplo Clique</option>
            </select>
          </div>
          <div>
            <label>Parar loop quando</label>
            <select id="selLoopModo" onchange="atualizarModoLoopClique()">
              <option value="cliques">Atingir qtd. de cliques</option>
              <option value="tempo">Atingir tempo total</option>
              <option value="janela">Detectar abertura de janela</option>
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div id="wrapLoopQtd">
            <label>Quantidade de cliques</label>
            <input type="number" id="inpLoopQtdCliques" min="1" value="${dadosEdit?.loopQtdCliques || 10}" />
          </div>
          <div id="wrapLoopTempo" style="display:none;">
            <label>Duração total</label>
            <div class="row-inline">
              <input type="number" id="inpLoopTempoValor" min="0.1" step="0.5" value="${dadosEdit?.loopTempoValor || 5}" />
              <select id="selLoopTempoUnidade" style="width:78px;">
                <option value="s">seg</option>
                <option value="ms">ms</option>
              </select>
            </div>
          </div>
          <div>
            <label>Intervalo entre cliques (ms)</label>
            <input type="number" id="inpLoopIntervaloMs" min="1" value="${dadosEdit?.loopIntervaloMs || 100}" />
          </div>
        </div>
        <div id="wrapLoopJanela" style="display:none; flex-direction:column; gap:6px;">
          <label>Nome da janela que encerra o loop</label>
          <div class="row-inline">
            <input type="text" id="inpLoopJanelaNome" value="${escaparHtml(dadosEdit?.loopJanelaNome || "")}" placeholder="Ex: Imprimindo (Remoto)" />
            <button type="button" class="btn-spy" onclick="capturarJanelaComWinSpy('inpLoopJanelaNome')">⌖ WinSpy</button>
          </div>
          <div class="row-inline" style="justify-content:space-between;">
            <span style="color:var(--text-muted);">Tempo limite de segurança (0 = infinito)</span>
            <div class="row-inline" style="width:120px;">
              <input type="number" id="inpLoopJanelaTimeout" min="0" value="${dadosEdit?.loopJanelaTimeout ?? 30}" />
              <span style="color:var(--text-muted);">seg</span>
            </div>
          </div>
        </div>
      </div>
      <label class="checkbox-row" style="margin-top:2px;">
        <input type="checkbox" id="chkExporPainel" ${dadosEdit?.exporNoPainel !== false ? "checked" : ""} />
        <span>Permitir recalibrar ponto no Painel do Hub</span>
      </label>
      <input type="text" id="inpLabelParametro" value="${escaparHtml(dadosEdit?.labelParametro || "")}" placeholder="Rótulo no painel (opcional)" />
    `;
    if (dadosEdit?.subtipo) document.getElementById("subTipoAcao").value = dadosEdit.subtipo;
    if (dadosEdit?.botaoArraste && document.getElementById("selBotaoArraste")) {
      document.getElementById("selBotaoArraste").value = dadosEdit.botaoArraste;
    }
    if (dadosEdit?.loopBotao) document.getElementById("selLoopBotao").value = dadosEdit.loopBotao;
    if (dadosEdit?.loopModo) document.getElementById("selLoopModo").value = dadosEdit.loopModo;
    if (dadosEdit?.loopTempoUnidade) document.getElementById("selLoopTempoUnidade").value = dadosEdit.loopTempoUnidade;
    atualizarCamposClique();
    atualizarModoLoopClique();
  } else if (cat === "digitar") {
    box.innerHTML = `
      <div>
        <label>Modo de digitação</label>
        <select id="subTipoAcao" onchange="atualizarCamposDigitar()">
          <option value="texto_fixo">Digitar texto fixo</option>
          <option value="coluna_tabela">Digitar coluna da tabela</option>
          <option value="tecla">Pressionar tecla ou atalho</option>
        </select>
      </div>
      <div id="wrapDigitarTexto"><label>Texto</label><input type="text" id="inpTextoAcao" value="${escaparHtml(dadosEdit?.texto || "")}" /></div>
      <div id="wrapDigitarColuna" style="display:none;"><label>Coluna</label><select id="selColunaAcao">${opcoesColunas}</select></div>
      <div id="wrapDigitarTecla" style="display:none;">
        <label>Tecla ou atalho</label>
        <div class="key-capture-box">
          <div class="key-display" id="dispPassoTecla">${escaparHtml(state.tempPassoTecla)}</div>
          <button type="button" class="btn-ghost" id="btnCapPassoTecla" onclick="iniciarCapturaTecla('passoTecla', 'dispPassoTecla', 'btnCapPassoTecla')">
            Capturar
          </button>
        </div>
      </div>
    `;
    if (dadosEdit?.subtipo) document.getElementById("subTipoAcao").value = dadosEdit.subtipo;
    if (dadosEdit?.colunaTabela && document.getElementById("selColunaAcao")) {
      document.getElementById("selColunaAcao").value = dadosEdit.colunaTabela;
    }
    atualizarCamposDigitar();
  } else if (cat === "colar") {
    const subPadrao = dadosEdit?.subtipo || (tabVinc ? "coluna_via_clipboard" : "clipboard");
    box.innerHTML = `
      <div>
        <label>Modo de colagem (via Ctrl + V)</label>
        <select id="subTipoAcao" onchange="atualizarCamposColar()">
          <option value="clipboard">Colar o que já está copiado (Ctrl + V)</option>
          <option value="coluna_via_clipboard">Colar célula(s) de arquivo CSV / Tabela</option>
          <option value="texto_via_clipboard">Colar texto fixo via Ctrl + V</option>
        </select>
      </div>

      <div id="wrapColarTexto" style="display:none;">
        <label>Texto a ser colado</label>
        <input type="text" id="inpTextoAcao" value="${escaparHtml(dadosEdit?.texto || "")}" placeholder="Digite o texto fixo" />
      </div>

      <div id="wrapColarColuna" style="display:none; flex-direction:column; gap:10px;">
        <div class="row-inline" style="justify-content:space-between; background:var(--surface-soft); padding:8px 10px; border-radius:8px; border:1px solid var(--hairline);">
          <div>
            ${tabVinc
              ? `CSV vinculado: <strong>${escaparHtml(tabVinc.nome)}</strong> (${tabVinc.registros.length} linhas)`
              : `<span style="color:var(--danger-text);">Nenhum CSV vinculado a este modelo</span>`}
          </div>
          <button type="button" class="btn-primary" style="padding:4px 9px;" onclick="importarCsvRapidoNoPasso()">📂 Importar CSV</button>
        </div>

        ${tabVinc ? `
          <div>
            <label>1. Escolha 1 ou mais colunas da linha para colar (na ordem desejada):</label>
            <div id="chipsColunasColar" class="col-selector-wrap"></div>
          </div>

          <div id="wrapSepEntreColunas" class="row-inline" style="justify-content:space-between; display:none;">
            <label style="margin:0;">Tecla enviada entre uma coluna e outra:</label>
            <select id="selTeclaEntreColunas" style="width:155px;" onchange="state.tempColarTeclaEntre = this.value; atualizarPreviewCelulaColar();">
              <option value="Tab">Tab (próximo campo)</option>
              <option value="Enter">Enter</option>
              <option value="">Nenhuma (colar direto)</option>
            </select>
          </div>

          <div class="row-inline" style="justify-content:space-between;">
            <label style="margin:0;">2. Começar a ler a partir da linha (clique na tabela ou digite):</label>
            <div class="row-inline" style="width:130px;">
              <input type="number" id="inpLinhaInicialColar" min="1" max="${tabVinc.registros.length}" value="${fl?.linhaInicial || 1}" oninput="definirLinhaInicialCsv(this.value)" />
            </div>
          </div>

          <div id="previewCelulaColarBox" class="csv-active-banner"></div>

          <div class="csv-preview-scroll" style="max-height:190px;">
            <table id="tabelaPreviewColarModal" class="csv-preview-table"></table>
          </div>
        ` : ""}
      </div>
    `;

    document.getElementById("subTipoAcao").value = subPadrao;
    if (document.getElementById("selTeclaEntreColunas")) {
      document.getElementById("selTeclaEntreColunas").value = state.tempColarTeclaEntre;
    }
    atualizarCamposColar();
  } else if (cat === "copiar") {
    box.innerHTML = `
      <div>
        <label>Modo de cópia</label>
        <select id="subTipoAcao">
          <option value="selecao">Copiar seleção atual (Ctrl + C)</option>
          <option value="tudo_e_copiar">Selecionar tudo e copiar (Ctrl + A → Ctrl + C)</option>
        </select>
      </div>
    `;
    if (dadosEdit?.subtipo) document.getElementById("subTipoAcao").value = dadosEdit.subtipo;
  } else if (cat === "deletar") {
    box.innerHTML = `
      <div class="grid-2">
        <div>
          <label>Ação</label>
          <select id="subTipoAcao">
            <option value="selecionar_tudo_apagar">Selecionar tudo e apagar</option>
            <option value="backspace">Backspace</option>
            <option value="delete">Delete</option>
          </select>
        </div>
        <div><label>Repetições</label><input type="number" id="inpRepeticoes" min="1" value="${dadosEdit?.repeticoes || 1}" /></div>
      </div>
    `;
    if (dadosEdit?.subtipo) document.getElementById("subTipoAcao").value = dadosEdit.subtipo;
  } else if (cat === "janela") {
    box.innerHTML = `
      <div>
        <label>Ação de janela</label>
        <select id="subTipoAcao">
          <option value="esperar_fechar">Esperar janela abrir e fechar</option>
          <option value="esperar_abrir">Esperar janela abrir</option>
          <option value="focar">Focar / ativar janela</option>
        </select>
      </div>
      <div>
        <label>Nome exato da janela</label>
        <div class="row-inline">
          <input type="text" id="inpJanelaAcao" value="${escaparHtml(dadosEdit?.janelaNome || "")}" placeholder="Ex: Imprimindo (Remoto)" />
          <button type="button" class="btn-spy" onclick="capturarJanelaComWinSpy('inpJanelaAcao')">⌖ WinSpy</button>
        </div>
      </div>
    `;
    if (dadosEdit?.subtipo) document.getElementById("subTipoAcao").value = dadosEdit.subtipo;
  } else if (cat === "comando_vinculo") {
    box.innerHTML = `
      <div class="grid-2">
        <div>
          <label>Tipo de vínculo</label>
          <select id="selTipoVinculo">
            <option value="direto">Executar direto na sequência</option>
            <option value="janela">Vincular à janela ativa</option>
            <option value="atalho">Vincular a tecla de atalho</option>
          </select>
        </div>
        <div>
          <label>Janela ou Tecla vinculada</label>
          <div class="row-inline">
            <input type="text" id="inpGatilhoVinculo" value="${escaparHtml(dadosEdit?.gatilhoVinculo || "")}" placeholder="Ex: Bloco de Notas ou F6" />
            <button type="button" class="btn-spy" onclick="capturarJanelaComWinSpy('inpGatilhoVinculo')">⌖ WinSpy</button>
          </div>
        </div>
      </div>
      <div>
        <label>Comando AutoHotkey v2 a executar</label>
        <input type="text" id="inpComandoVinculo" value="${escaparHtml(dadosEdit?.comandoVinculo || "")}" placeholder='Ex: SendInput("{F5}") ou Run("calc.exe")' />
      </div>
    `;
    if (dadosEdit?.tipoVinculo) document.getElementById("selTipoVinculo").value = dadosEdit.tipoVinculo;
  }
}

function atualizarCamposClique() {
  const sub = document.getElementById("subTipoAcao")?.value;
  const dragBox = document.getElementById("wrapDragCoords");
  const loopBox = document.getElementById("wrapLoopClique");
  if (dragBox) dragBox.style.display = sub === "arrastar" ? "grid" : "none";
  if (loopBox) loopBox.style.display = sub === "loop" ? "flex" : "none";
}

function atualizarModoLoopClique() {
  const modo = document.getElementById("selLoopModo")?.value;
  const qBox = document.getElementById("wrapLoopQtd");
  const tBox = document.getElementById("wrapLoopTempo");
  const jBox = document.getElementById("wrapLoopJanela");
  if (qBox) qBox.style.display = modo === "cliques" ? "block" : "none";
  if (tBox) tBox.style.display = modo === "tempo" ? "block" : "none";
  if (jBox) jBox.style.display = modo === "janela" ? "flex" : "none";
}

function atualizarCamposDigitar() {
  const sub = document.getElementById("subTipoAcao")?.value;
  const wTxt = document.getElementById("wrapDigitarTexto");
  const wCol = document.getElementById("wrapDigitarColuna");
  const wTec = document.getElementById("wrapDigitarTecla");
  if (wTxt) wTxt.style.display = sub === "texto_fixo" ? "block" : "none";
  if (wCol) wCol.style.display = sub === "coluna_tabela" ? "block" : "none";
  if (wTec) wTec.style.display = sub === "tecla" ? "block" : "none";
}

function atualizarCamposColar() {
  const sub = document.getElementById("subTipoAcao")?.value;
  const wTexto = document.getElementById("wrapColarTexto");
  const wColuna = document.getElementById("wrapColarColuna");
  if (wTexto) wTexto.style.display = sub === "texto_via_clipboard" ? "block" : "none";
  if (wColuna) wColuna.style.display = sub === "coluna_via_clipboard" ? "flex" : "none";

  if (sub === "coluna_via_clipboard") {
    renderizarChipsColunasColar();
    renderizarTabelaPreviewCsv("tabelaPreviewColarModal", state.tempColarColunas);
    atualizarPreviewCelulaColar();
  }
}

function renderizarChipsColunasColar() {
  const box = document.getElementById("chipsColunasColar");
  const tab = getTabelaVinculadaAtiva();
  if (!box || !tab) return;

  state.tempColarColunas = state.tempColarColunas.filter(c => tab.colunas.includes(c));
  if (!state.tempColarColunas.length && tab.colunas.length) {
    state.tempColarColunas = [tab.colunas[0]];
  }

  box.innerHTML = tab.colunas.map(col => {
    const idx = state.tempColarColunas.indexOf(col);
    const ativo = idx >= 0;
    return `
      <button type="button" class="col-order-chip ${ativo ? "active" : ""}" onclick="toggleColunaColar('${escaparJsArg(col)}')">
        ${ativo ? `<span class="col-order-num">${idx + 1}</span>` : ""}
        <span>${escaparHtml(col)}</span>
      </button>
    `;
  }).join("");

  const wrapSep = document.getElementById("wrapSepEntreColunas");
  if (wrapSep) {
    wrapSep.style.display = state.tempColarColunas.length > 1 ? "flex" : "none";
  }
}

function toggleColunaColar(col) {
  const idx = state.tempColarColunas.indexOf(col);
  if (idx >= 0) {
    if (state.tempColarColunas.length > 1) {
      state.tempColarColunas.splice(idx, 1);
    }
  } else {
    state.tempColarColunas.push(col);
  }
  renderizarChipsColunasColar();
  renderizarTabelaPreviewCsv("tabelaPreviewColarModal", state.tempColarColunas);
  atualizarPreviewCelulaColar();
}

function atualizarPreviewCelulaColar() {
  const box = document.getElementById("previewCelulaColarBox");
  const fl = getFluxoAtivo();
  const tab = getTabelaVinculadaAtiva();
  if (!box || !fl || !tab || !tab.registros.length) return;

  const linhaIni = Math.min(Math.max(1, fl.linhaInicial || 1), tab.registros.length);
  const reg = tab.registros[linhaIni - 1];
  const sep = state.tempColarColunas.length > 1 && state.tempColarTeclaEntre
    ? ` → [${state.tempColarTeclaEntre}] → `
    : " + ";

  const amostra = state.tempColarColunas
    .map(c => `"${escaparHtml(reg[c] ?? "")}"`)
    .join(sep);

  box.innerHTML = `1ª execução (<strong>Linha ${linhaIni}</strong>): ${amostra || "—"}`;
}

async function importarCsvRapidoNoPasso() {
  let res = null;
  try {
    res = await window.pywebview.api.importar_arquivo_tabela();
  } catch (err) {
    console.error("Erro ao importar CSV:", err);
    alert("Erro ao importar arquivo CSV.");
    return;
  }
  if (!res || !res.ok) {
    if (res?.erro) alert(res.erro);
    return;
  }
  const nova = {
    id: "tab_" + Date.now(),
    nome: res.arquivoNome,
    colunas: res.colunas,
    registros: res.registros
  };
  state.tabelasSalvas.push(nova);
  const fl = getFluxoAtivo();
  if (fl) {
    fl.tabelaId = nova.id;
    fl.linhaInicial = 1;
  }
  state.tempColarColunas = nova.colunas.length ? [nova.colunas[0]] : [];
  renderizarTudo();
  selecionarCategoria("colar", { subtipo: "coluna_via_clipboard" });
  marcarAlteracoesPendentes(true);
  mostrarToast(`CSV "${res.arquivoNome}" importado!`);
}

async function capturarWinSpyPasso() {
  const sub = document.getElementById("subTipoAcao")?.value;
  const modo = sub === "arrastar" ? "area" : "ponto";
  let res = null;
  try {
    res = await window.pywebview.api.marcar_com_winspy(modo);
  } catch (err) {
    console.error("Erro no WinSpy:", err);
    mostrarToast("Erro ao capturar com o WinSpy.");
    return;
  }
  if (!res || !res.ok) {
    mostrarToast("Captura cancelada.");
    return;
  }

  state.tempCoords.x = res.x;
  state.tempCoords.y = res.y;
  const inpX = document.getElementById("inpCoordX");
  const inpY = document.getElementById("inpCoordY");
  if (inpX) inpX.value = res.x;
  if (inpY) inpY.value = res.y;

  state.tempAlvo = {
    elemento: res.elemento || "",
    janela: res.janela || ""
  };

  if (sub === "arrastar") {
    state.tempCoords.x2 = res.x2;
    state.tempCoords.y2 = res.y2;
    const inpX2 = document.getElementById("inpCoordX2");
    const inpY2 = document.getElementById("inpCoordY2");
    if (inpX2) inpX2.value = res.x2;
    if (inpY2) inpY2.value = res.y2;
    mostrarToast(`Área: (${res.x}, ${res.y}) → (${res.x2}, ${res.y2})`);
  } else {
    const labelAlvo = res.elemento || (res.janela ? res.janela.split(" - ").pop() : "");
    mostrarToast(labelAlvo ? `Ponto: (${res.x}, ${res.y}) • ${labelAlvo}` : `Ponto: (${res.x}, ${res.y})`);
  }

  atualizarNomePassoSeAutomatico();
}

function toggleEsperarJanelaAbrir() {
  const ativo = document.getElementById("chkEsperarJanelaAbrir").checked;
  document.getElementById("boxConfigJanelaAbrir").style.display = ativo ? "flex" : "none";
  if (ativo) preencherSelectsJanelasAbertas();
}

function toggleEsperarJanelaFechar() {
  const ativo = document.getElementById("chkEsperarJanelaFechar").checked;
  document.getElementById("boxConfigJanelaFechar").style.display = ativo ? "flex" : "none";
  if (ativo) {
    preencherSelectsJanelasAbertas();
    const inpAbrir = document.getElementById("inpJanelaAbrir");
    const inpFechar = document.getElementById("inpJanelaFechar");
    if (inpFechar && !inpFechar.value.trim() && inpAbrir && inpAbrir.value.trim()) {
      inpFechar.value = inpAbrir.value.trim();
    }
  }
}

function converterUnidadeSleep() {
  const inp = document.getElementById("inpSleepValor");
  const un = document.getElementById("selSleepUnidade")?.value;
  if (!inp || !un) return;
  const val = parseFloat(inp.value) || 0;
  inp.value = un === "s" ? (val / 1000).toFixed(2) : Math.round(val * 1000);
}

function confirmarPassoModal() {
  const cat = state.categoriaAtual;
  const sub = document.getElementById("subTipoAcao")?.value || "";
  const inpNome = document.getElementById("inpNomePassoPersonalizado");
  const nomePersonalizado = inpNome?.value.trim() || "";

  const esperarJanelaAbrir = !!document.getElementById("chkEsperarJanelaAbrir")?.checked;
  const janelaAbrirNome = esperarJanelaAbrir ? (document.getElementById("inpJanelaAbrir")?.value.trim() || "") : "";
  const janelaAbrirTimeout = parseInt(document.getElementById("inpTimeoutJanelaAbrir")?.value || "30", 10);

  const esperarJanelaFechar = !!document.getElementById("chkEsperarJanelaFechar")?.checked;
  const janelaFecharNome = esperarJanelaFechar ? (document.getElementById("inpJanelaFechar")?.value.trim() || "") : "";
  const janelaFecharTimeout = parseInt(document.getElementById("inpTimeoutJanelaFechar")?.value || "30", 10);

  const janelaNomeAcao = cat === "janela" ? (document.getElementById("inpJanelaAcao")?.value.trim() || "") : "";

  const colunasColarFinal = (cat === "colar" && sub === "coluna_via_clipboard")
    ? [...state.tempColarColunas]
    : [];
  const colunaUnica = cat === "colar"
    ? (colunasColarFinal[0] || "")
    : (document.getElementById("selColunaAcao")?.value || "");

  const passo = {
    categoria: cat,
    subtipo: sub,
    nomePersonalizado: nomePersonalizado,
    titulo: formatarNomeTecnicoFuncao({ categoria: cat, subtipo: sub }),
    x: parseInt(document.getElementById("inpCoordX")?.value || "0", 10),
    y: parseInt(document.getElementById("inpCoordY")?.value || "0", 10),
    x2: parseInt(document.getElementById("inpCoordX2")?.value || "0", 10),
    y2: parseInt(document.getElementById("inpCoordY2")?.value || "0", 10),
    botaoArraste: document.getElementById("selBotaoArraste")?.value || "esquerdo",
    loopBotao: document.getElementById("selLoopBotao")?.value || "esquerdo",
    loopModo: document.getElementById("selLoopModo")?.value || "cliques",
    loopQtdCliques: Math.max(1, parseInt(document.getElementById("inpLoopQtdCliques")?.value || "10", 10)),
    loopTempoValor: parseFloat(document.getElementById("inpLoopTempoValor")?.value || "5"),
    loopTempoUnidade: document.getElementById("selLoopTempoUnidade")?.value || "s",
    loopIntervaloMs: Math.max(1, parseInt(document.getElementById("inpLoopIntervaloMs")?.value || "100", 10)),
    loopJanelaNome: document.getElementById("inpLoopJanelaNome")?.value.trim() || "",
    loopJanelaTimeout: Math.max(0, parseInt(document.getElementById("inpLoopJanelaTimeout")?.value || "30", 10)),
    exporNoPainel: document.getElementById("chkExporPainel")?.checked ?? true,
    labelParametro: document.getElementById("inpLabelParametro")?.value.trim() || "",
    texto: document.getElementById("inpTextoAcao")?.value || "",
    colunaTabela: colunaUnica,
    colunasTabela: colunasColarFinal,
    teclaEntreColunas: state.tempColarTeclaEntre,
    tecla: state.tempPassoTecla,
    repeticoes: Math.max(1, parseInt(document.getElementById("inpRepeticoes")?.value || "1", 10)),
    esperarJanelaAbrir: esperarJanelaAbrir,
    janelaAbrirNome: janelaAbrirNome,
    janelaAbrirTimeout: janelaAbrirTimeout,
    esperarJanelaFechar: esperarJanelaFechar,
    janelaFecharNome: janelaFecharNome,
    janelaFecharTimeout: janelaFecharTimeout,
    esperarJanela: false,
    janelaNome: janelaNomeAcao,
    tipoVinculo: document.getElementById("selTipoVinculo")?.value || "direto",
    gatilhoVinculo: document.getElementById("inpGatilhoVinculo")?.value.trim() || "",
    comandoVinculo: document.getElementById("inpComandoVinculo")?.value.trim() || "",
    aguardarBotao: !!document.getElementById("chkAguardarBotao")?.checked,
    botaoUsuario: state.tempPassoBotaoUsuario,
    mensagemBotao: document.getElementById("inpMensagemBotao")?.value.trim() || "",
    elementoNome: state.tempAlvo.elemento || "",
    janelaAlvo: state.tempAlvo.janela || "",
    sleepValor: parseFloat(document.getElementById("inpSleepValor")?.value || "0"),
    sleepUnidade: document.getElementById("selSleepUnidade")?.value || "ms"
  };

  const nomeManual = !!(nomePersonalizado && inpNome?.dataset.manual === "1");
  passo.nomeManual = nomeManual;
  passo.nomePersonalizado = nomeManual ? nomePersonalizado : gerarNomeAutomaticoAcao(passo);

  const fl = getFluxoAtivo();
  if (!fl) return;
  if (state.editingStepIndex !== null) {
    fl.passos[state.editingStepIndex] = passo;
    state.lastAddedStepIndex = state.editingStepIndex;
  } else {
    fl.passos.splice(state.insertIndex, 0, passo);
    state.lastAddedStepIndex = state.insertIndex;
  }

  fecharModalPasso();
  renderizarTudo();
  marcarAlteracoesPendentes(true);
}

// ============================================================================
// TABELAS E VARIÁVEIS
// ============================================================================
function abrirModalTabelas() {
  renderizarListaTabelas();
  document.getElementById("modalTabelas")?.classList.add("open");
}

async function importarTabelaExterna() {
  let res = null;
  try {
    res = await window.pywebview.api.importar_arquivo_tabela();
  } catch (err) {
    console.error("Erro ao importar tabela:", err);
    alert("Erro ao importar arquivo de tabela.");
    return;
  }
  if (!res || !res.ok) {
    if (res?.erro) alert(res.erro);
    return;
  }
  const nova = {
    id: "tab_" + Date.now(),
    nome: res.arquivoNome,
    colunas: res.colunas,
    registros: res.registros
  };
  state.tabelasSalvas.push(nova);
  if (getFluxoAtivo()) {
    getFluxoAtivo().tabelaId = nova.id;
    getFluxoAtivo().linhaInicial = 1;
  }
  renderizarListaTabelas();
  renderizarTudo();
  marcarAlteracoesPendentes(true);
  mostrarToast(`Arquivo "${res.arquivoNome}" importado.`);
}

function copiarCodigoColuna(col) {
  const tag = `{${col}}`;
  copiarTextoSeguro(tag, `Código ${tag} copiado! Escreva exatamente assim.`);
}

function atualizarPreviewChipsColunasManuais() {
  const box = document.getElementById("chipsColunasManuaisLive");
  if (!box) return;
  const cols = [...document.querySelectorAll(".col-def-inp")]
    .map(i => i.value.trim())
    .filter(Boolean);

  if (!cols.length) {
    box.innerHTML = `<span style="color:var(--text-muted); font-size:var(--font-size-subtitle);">Digite o nome de uma coluna acima para gerar o botão dela (ex.: {Codigo}).</span>`;
    return;
  }

  box.innerHTML = cols.map(c =>
    `<button type="button" class="chip-col" onclick="copiarCodigoColuna('${escaparJsArg(c)}')" title="Clique para copiar o código exato">{${escaparHtml(c)}}</button>`
  ).join("");
}

function iniciarNovaTabelaManual() {
  state.tabelaEmEdicao = { id: "tab_" + Date.now(), nome: "", colunas: [], registros: [] };
  document.getElementById("inpNomeTabelaManual").value = "";
  document.getElementById("listaInputsColunas").innerHTML = `
    <input type="text" class="col-def-inp var-enter-anim" oninput="atualizarPreviewChipsColunasManuais()" placeholder="Coluna 1 (ex: Codigo)" />
    <input type="text" class="col-def-inp var-enter-anim" oninput="atualizarPreviewChipsColunasManuais()" placeholder="Coluna 2 (ex: Descricao)" />
  `;
  document.getElementById("boxEntradaManual").style.display = "flex";
  document.getElementById("wrapDefinirColunas").style.display = "flex";
  document.getElementById("wrapDigitarValores").style.display = "none";
  atualizarPreviewChipsColunasManuais();
}

function adicionarColunaManual() {
  const wrap = document.getElementById("listaInputsColunas");
  if (!wrap) return;
  const idx = wrap.querySelectorAll("input").length + 1;
  const inp = document.createElement("input");
  inp.type = "text";
  inp.className = "col-def-inp var-enter-anim";
  inp.placeholder = `Coluna ${idx}`;
  inp.oninput = atualizarPreviewChipsColunasManuais;
  wrap.appendChild(inp);
  inp.focus();
  atualizarPreviewChipsColunasManuais();
}

function confirmarEstruturaColunas() {
  const nomeTab = document.getElementById("inpNomeTabelaManual").value.trim() || "Tabela Manual";
  const cols = [...document.querySelectorAll(".col-def-inp")]
    .map(i => i.value.trim())
    .filter(Boolean);
  if (!cols.length) {
    alert("Digite o nome de pelo menos uma coluna.");
    return;
  }
  state.tabelaEmEdicao.nome = nomeTab;
  state.tabelaEmEdicao.colunas = cols;
  prepararFormularioDigitacaoLinhas();
}

function prepararFormularioDigitacaoLinhas() {
  const tb = state.tabelaEmEdicao;
  if (!tb) return;
  document.getElementById("boxEntradaManual").style.display = "flex";
  document.getElementById("wrapDefinirColunas").style.display = "none";
  document.getElementById("wrapDigitarValores").style.display = "flex";
  document.getElementById("tituloTabelaManual").textContent = `Editando: ${tb.nome}`;

  const chipsEdit = document.getElementById("chipsColunasEditando");
  if (chipsEdit) {
    chipsEdit.innerHTML = tb.colunas.map(c =>
      `<button type="button" class="chip-col" onclick="copiarCodigoColuna('${escaparJsArg(c)}')" title="Clique para copiar o código exato">{${escaparHtml(c)}}</button>`
    ).join("");
  }

  const box = document.getElementById("inputsLinhaAtual");
  if (box) {
    box.innerHTML = tb.colunas.map(c =>
      `<div class="var-enter-anim"><label>${escaparHtml(c)} <span style="color:var(--accent-text); font-size:var(--font-size-subtitle);">({${escaparHtml(c)}})</span></label><input type="text" class="val-col-inp" data-col="${escaparHtml(c)}" placeholder="${escaparHtml(c)}" /></div>`
    ).join("");
  }
  renderizarPreviewTabelaManual();
}

function adicionarLinhaTabelaAtual() {
  if (!state.tabelaEmEdicao) return;
  const row = {};
  let temValor = false;
  document.querySelectorAll(".val-col-inp").forEach(inp => {
    row[inp.dataset.col] = inp.value.trim();
    if (inp.value.trim()) temValor = true;
    inp.value = "";
  });
  if (!temValor) return;
  state.tabelaEmEdicao.registros.push(row);
  document.querySelector(".val-col-inp")?.focus();
  renderizarPreviewTabelaManual(true);
}

function renderizarPreviewTabelaManual(animarUltima = false) {
  const tb = state.tabelaEmEdicao;
  const el = document.getElementById("previewTabelaManual");
  if (!tb || !el) return;
  let html = "<thead><tr>" + tb.colunas.map(c => `<th>${escaparHtml(c)}</th>`).join("") + "</tr></thead><tbody>";
  tb.registros.forEach((r, i) => {
    const cls = (animarUltima && i === tb.registros.length - 1) ? ' class="var-enter-anim"' : "";
    html += `<tr${cls}>` + tb.colunas.map(c => `<td>${escaparHtml(r[c] || "")}</td>`).join("") + "</tr>";
  });
  html += "</tbody>";
  el.innerHTML = html;
}

function salvarTabelaAtual() {
  const tb = state.tabelaEmEdicao;
  if (!tb) return;
  const idx = state.tabelasSalvas.findIndex(t => t.id === tb.id);
  if (idx >= 0) state.tabelasSalvas[idx] = tb;
  else state.tabelasSalvas.push(tb);

  const fl = getFluxoAtivo();
  if (fl) {
    const jaVinculada = fl.tabelaId === tb.id;
    fl.tabelaId = tb.id;
    if (!jaVinculada) {
      fl.linhaInicial = 1;
    } else if (tb.registros.length > 0) {
      fl.linhaInicial = Math.min(Math.max(1, fl.linhaInicial || 1), tb.registros.length);
    } else {
      fl.linhaInicial = 1;
    }
  }
  document.getElementById("boxEntradaManual").style.display = "none";
  renderizarListaTabelas();
  renderizarTudo();
  marcarAlteracoesPendentes(true);
  mostrarToast(`Tabela "${tb.nome}" salva!`);
}

function renderizarListaTabelas() {
  const box = document.getElementById("listaTabelasSalvas");
  if (!box) return;
  if (!state.tabelasSalvas.length) {
    box.innerHTML = '<div style="color:var(--text-muted);">Nenhuma tabela salva ainda.</div>';
    return;
  }
  box.innerHTML = state.tabelasSalvas.map(tb => {
    const botoesCols = tb.colunas.map(c =>
      `<button type="button" class="chip-col" onclick="copiarCodigoColuna('${escaparJsArg(c)}')" title="Clique para copiar o código exato">{${escaparHtml(c)}}</button>`
    ).join("");

    return `
      <div class="var-enter-anim" style="display:flex; flex-direction:column; gap:8px; padding:10px 12px; background:var(--surface-soft); border:1px solid var(--border-color); border-radius:9px;">
        <div class="row-inline" style="justify-content:space-between;">
          <div>
            <strong>${escaparHtml(tb.nome)}</strong>
            <div style="color:var(--text-muted); font-size:var(--font-size-subtitle);">${tb.registros.length} linha(s) • Escreva exatamente como o código da coluna entre chaves:</div>
          </div>
          <div class="row-inline">
            <button type="button" class="btn-ghost" onclick="selecionarTabelaParaFluxo('${escaparJsArg(tb.id)}')">Usar</button>
            <button type="button" class="btn-primary" onclick="editarTabelaExistente('${escaparJsArg(tb.id)}')">+ Linhas</button>
            <button type="button" class="btn-danger" onclick="excluirTabelaSalva('${escaparJsArg(tb.id)}')" title="Excluir tabela">Excluir</button>
          </div>
        </div>
        <div class="col-selector-wrap">${botoesCols}</div>
      </div>
    `;
  }).join("");
}

function excluirTabelaSalva(id) {
  const idx = state.tabelasSalvas.findIndex(t => t.id === id);
  if (idx < 0) return;
  const tb = state.tabelasSalvas[idx];
  if (!confirm(`Excluir a tabela "${tb.nome}"? Os modelos vinculados a ela ficarão sem tabela.`)) return;

  state.tabelasSalvas.splice(idx, 1);
  state.fluxos.forEach(f => {
    if (f.tabelaId === id) {
      f.tabelaId = "";
      f.linhaInicial = 1;
    }
  });
  if (state.tabelaEmEdicao?.id === id) {
    state.tabelaEmEdicao = null;
    const boxEdit = document.getElementById("boxEntradaManual");
    if (boxEdit) boxEdit.style.display = "none";
  }

  renderizarListaTabelas();
  renderizarTudo();
  marcarAlteracoesPendentes(true);
  mostrarToast(`Tabela "${tb.nome}" excluída.`);
}

function selecionarTabelaParaFluxo(id) {
  if (getFluxoAtivo()) {
    getFluxoAtivo().tabelaId = id;
    getFluxoAtivo().linhaInicial = 1;
  }
  renderizarTudo();
  marcarAlteracoesPendentes(true);
  mostrarToast("Tabela vinculada ao fluxo.");
}

function editarTabelaExistente(id) {
  const tb = state.tabelasSalvas.find(t => t.id === id);
  if (!tb) return;
  state.tabelaEmEdicao = JSON.parse(JSON.stringify(tb));
  prepararFormularioDigitacaoLinhas();
}

function tentarInicializarApp() {
  if (appInicializado) return;
  if (window.pywebview && window.pywebview.api) {
    appInicializado = true;
    inicializar();
  }
}

window.addEventListener("pywebviewready", tentarInicializarApp);
window.addEventListener("DOMContentLoaded", () => {
  tentarInicializarApp();
  let tentativas = 0;
  const pollReady = setInterval(() => {
    tentarInicializarApp();
    tentativas++;
    if (appInicializado || tentativas > 40) {
      clearInterval(pollReady);
    }
  }, 100);
});