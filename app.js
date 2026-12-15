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
    .replaceAll('"', "&quot;");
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
  document.getElementById("modalConfigGerais").classList.add("open");
}

function fecharModalConfigGerais() {
  finalizarCapturaTecla();
  document.getElementById("modalConfigGerais").classList.remove("open");
}

async function selecionarPastaScripts() {
  const atual = state.tempCfgPastaScripts || state.appSettings.pastaScripts || "";
  const res = await window.pywebview.api.selecionar_pasta_scripts(atual);
  if (res && res.ok && res.pasta) {
    state.tempCfgPastaScripts = res.pasta;
    document.getElementById("inpCfgPastaModelos").value = res.pasta;
    mostrarToast(`Pasta selecionada: ${res.pasta}`);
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
  const res = await window.pywebview.api.abrir_pasta_modelos(pasta);
  if (!res?.ok) mostrarToast("Não foi possível abrir a pasta.");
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

  let temaSalvoLocal = null;
  try { temaSalvoLocal = localStorage.getItem("autoflow_tema"); } catch (_) {}
  if (temaSalvoLocal === "claro" || temaSalvoLocal === "escuro") {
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
    welcome.style.display = "flex";
    workspace.style.display = "none";
    return;
  }

  if (!fl.linhaInicial || fl.linhaInicial < 1) fl.linhaInicial = 1;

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

  welcome.style.display = "none";
  workspace.style.display = "grid";

  document.getElementById("inpFluxoNome").value = fl.nome;
  document.getElementById("dispGatilhoGlobal").textContent = fl.gatilhoGlobal || "Insert";
  document.getElementById("dispGatilhoPause").textContent = fl.gatilhoPause || "—";
  document.getElementById("dispGatilhoExit").textContent = fl.gatilhoExit || "—";

  document.getElementById("hudMsgGeral").textContent = fl.monitorConfig.msgPronto;
  document.getElementById("hudMsgItem").textContent = `Item: ${fl.monitorConfig.msgLoopItem || "—"}`;

  const selTab = document.getElementById("selTabelaVinculada");
  selTab.innerHTML = '<option value="">Nenhuma tabela</option>';
  state.tabelasSalvas.forEach(tb => {
    const opt = document.createElement("option");
    opt.value = tb.id;
    opt.textContent = `${tb.nome} (${tb.registros.length} linhas)`;
    selTab.appendChild(opt);
  });
  selTab.value = fl.tabelaId || "";

  const tabVinc = getTabelaVinculadaAtiva();
  const sbCsvBox = document.getElementById("sidebarCsvResumoBox");
  if (tabVinc && tabVinc.registros.length > 0) {
    const ini = Math.min(Math.max(1, fl.linhaInicial), tabVinc.registros.length);
    fl.linhaInicial = ini;
    sbCsvBox.style.display = "block";
    document.getElementById("sidebarCsvLinhaInfo").textContent = `Lendo da Linha ${ini} de ${tabVinc.registros.length}`;
  } else {
    sbCsvBox.style.display = "none";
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
  document.getElementById("tabContextMenu").classList.remove("open");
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
  fl.nome = document.getElementById("inpFluxoNome").value.trim() || fl.nome;
  fl.tabelaId = document.getElementById("selTabelaVinculada").value;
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

  document.getElementById("sidebarCsvLinhaInfo").textContent = `Lendo da Linha ${n} de ${tab.registros.length}`;
  renderizarFluxoVisual();
  marcarAlteracoesPendentes(true);
}

function abrirModalEscolherLinhaCsv() {
  const fl = getFluxoAtivo();
  const tab = getTabelaVinculadaAtiva();
  if (!fl || !tab) return;

  document.getElementById("inpLinhaInicialCsvModal").value = fl.linhaInicial || 1;
  document.getElementById("inpLinhaInicialCsvModal").max = tab.registros.length;
  definirLinhaInicialCsv(fl.linhaInicial || 1);
  document.getElementById("modalEscolherLinhaCsv").classList.add("open");
}

function fecharModalEscolherLinhaCsv() {
  document.getElementById("modalEscolherLinhaCsv").classList.remove("open");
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
  const tab = getTabelaVinculadaAtiva();
  const cols = tab ? tab.colunas.filter(c => c.toLowerCase() !== "idx" && !/^\d+$/.test(c)) : [];
  chipsBox.innerHTML = cols.map(c =>
    `<span class="chip-col" onclick="inserirPlaceholderMonitor('{${escaparHtml(c)}}')">{${escaparHtml(c)}}</span>`
  ).join("");

  if (typeof atualizarPreviewMonitor1707 === "function") atualizarPreviewMonitor1707();
  document.getElementById("modalConfigMonitor").classList.add("open");
}

function inserirPlaceholderMonitor(tag) {
  const inp = document.getElementById("inpMonLoopItem");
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
  document.getElementById("modalConfigMonitor").classList.remove("open");
  renderizarTudo();
  marcarAlteracoesPendentes(true);
  await window.pywebview.api.salvar_monitor_fluxo(fl, state.appSettings);
  mostrarToast("Monitor HTML atualizado e salvo na pasta!");
}

async function atualizarHudAoVivo() {
  const fl = getFluxoAtivo();
  if (!fl) return;
  try {
    const st = await window.pywebview.api.ler_status_monitor_vivo();
    if (!st || !st.geral) return;

    const pill = document.getElementById("hudEstadoPill");
    pill.textContent = st.estado || "Pronto";
    pill.className = "hud-state-pill" +
      (st.estado === "EXECUTANDO" ? " exec" : st.estado === "CONCLUIDO" ? " done" : "");

    document.getElementById("hudMsgGeral").textContent = st.geral;
    document.getElementById("hudMsgItem").textContent = st.item || "—";
    document.getElementById("hudContagem").textContent = `${st.atual || 0} / ${st.total || 0}`;
    document.getElementById("hudPassoAtual").textContent = `Passo: ${st.passo || "—"}`;

    const pct = st.total > 0 ? Math.min(100, Math.round((st.atual / st.total) * 100)) : 0;
    document.getElementById("hudProgFill").style.width = pct + "%";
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
    marcarAlteracoesPendentes(true);
  } else if (destino === "passoTecla") {
    state.tempPassoTecla = valor;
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
  document.getElementById(dispId).textContent = "—";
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
    document.getElementById("modalAvisoSeguranca").classList.add("open");
    return;
  }
  executarGeracaoAhk("gerar");
}

function confirmarGerarMesmoAssim() {
  document.getElementById("modalAvisoSeguranca").classList.remove("open");
  executarGeracaoAhk("gerar");
}

function testarDiretoAhk() {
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
  const res = await window.pywebview.api.gerar_modelo_ahk(
    fl,
    registros,
    modo,
    state.appSettings
  );
  if (!res.ok) {
    alert(res.erro || "Erro ao gerar modelo.");
    return;
  }

  if (modo === "testar") {
    document.getElementById("statusBadge").classList.add("running");
    document.getElementById("statusText").textContent = `Teste Ativo (${fl.gatilhoGlobal})`;
    mostrarToast(`Teste ativo! Pressione [${fl.gatilhoGlobal}] para executar.`);
  } else {
    document.getElementById("caminhoArquivoGerado").textContent = `Salvo em: ${res.pasta}`;
    document.getElementById("txtCodigoGerado").value = res.codigo;
    document.getElementById("modalCodigo").classList.add("open");
  }
}

// ============================================================================
// FLUXO VISUAL
// ============================================================================
function formatarNomeTecnicoFuncao(p) {
  const catCap = p.categoria ? (p.categoria.charAt(0).toUpperCase() + p.categoria.slice(1)) : "Ação";
  const subTxt = (p.subtipo || "").replaceAll("_", " ");
  return subTxt ? `${catCap} — ${subTxt}` : catCap;
}

function renomearPassoRapido(idx) {
  const fl = getFluxoAtivo();
  if (!fl || !fl.passos[idx]) return;
  const p = fl.passos[idx];
  const atual = p.nomePersonalizado || "";
  const novo = prompt(`O que esta função (${formatarNomeTecnicoFuncao(p)}) vai fazer?`, atual);
  if (novo === null) return;
  p.nomePersonalizado = novo.trim();
  renderizarFluxoVisual();
  marcarAlteracoesPendentes(true);
}

function renderizarFluxoVisual() {
  const fl = getFluxoAtivo();
  if (!fl) return;
  const canvas = document.getElementById("flowCanvas");
  canvas.innerHTML = "";

  const tabVinc = getTabelaVinculadaAtiva();
  const infoLoop = tabVinc
    ? ` • CSV: "${tabVinc.nome}" (a partir da Linha ${fl.linhaInicial || 1})`
    : "";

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
  const cardEl = document.querySelector(`.flow-step-card[data-step-index="${idx}"]`);
  if (cardEl) {
    cardEl.classList.add("step-exit-anim");
    setTimeout(() => {
      getFluxoAtivo()?.passos.splice(idx, 1);
      renderizarFluxoVisual();
      marcarAlteracoesPendentes(true);
    }, 170);
  } else {
    getFluxoAtivo()?.passos.splice(idx, 1);
    renderizarFluxoVisual();
    marcarAlteracoesPendentes(true);
  }
}

function limparPassosFluxo() {
  const fl = getFluxoAtivo();
  if (!fl) return;
  fl.passos = [];
  renderizarFluxoVisual();
  marcarAlteracoesPendentes(true);
}

// ============================================================================
// WINSPY INTEGRADO
// ============================================================================
async function capturarJanelaComWinSpy(inputId) {
  const res = await window.pywebview.api.capturar_janela_winspy();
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
    !document.getElementById("inpJanelaFechar").value.trim()
  ) {
    document.getElementById("inpJanelaFechar").value = res.janela;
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

  if (isEdit && fl.passos[idx]) {
    const p = fl.passos[idx];
    state.tempCoords = { x: p.x || 0, y: p.y || 0, x2: p.x2 || 0, y2: p.y2 || 0 };
    state.tempPassoTecla = p.tecla || "Enter";
    state.tempPassoBotaoUsuario = p.botaoUsuario || "Space";
    state.tempColarColunas = (p.colunasTabela && p.colunasTabela.length)
      ? [...p.colunasTabela]
      : (p.colunaTabela ? [p.colunaTabela] : primeiraCol);
    state.tempColarTeclaEntre = p.teclaEntreColunas ?? "Tab";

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
    state.tempPassoTecla = "Enter";
    state.tempPassoBotaoUsuario = "Space";
    state.tempColarColunas = primeiraCol;
    state.tempColarTeclaEntre = "Tab";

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
          <div class="key-display" id="dispPassoTecla">${state.tempPassoTecla}</div>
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
  document.getElementById("wrapDigitarTexto").style.display = sub === "texto_fixo" ? "block" : "none";
  document.getElementById("wrapDigitarColuna").style.display = sub === "coluna_tabela" ? "block" : "none";
  document.getElementById("wrapDigitarTecla").style.display = sub === "tecla" ? "block" : "none";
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
      <button type="button" class="col-order-chip ${ativo ? "active" : ""}" onclick="toggleColunaColar('${escaparHtml(col)}')">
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
  const res = await window.pywebview.api.importar_arquivo_tabela();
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
  const res = await window.pywebview.api.marcar_com_winspy(modo);
  if (!res || !res.ok) {
    mostrarToast("Captura cancelada.");
    return;
  }

  state.tempCoords.x = res.x;
  state.tempCoords.y = res.y;
  document.getElementById("inpCoordX").value = res.x;
  document.getElementById("inpCoordY").value = res.y;

  if (sub === "arrastar") {
    state.tempCoords.x2 = res.x2;
    state.tempCoords.y2 = res.y2;
    document.getElementById("inpCoordX2").value = res.x2;
    document.getElementById("inpCoordY2").value = res.y2;
    mostrarToast(`Área: (${res.x}, ${res.y}) → (${res.x2}, ${res.y2})`);
  } else {
    mostrarToast(`Ponto: (${res.x}, ${res.y})`);
  }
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
    if (!inpFechar.value.trim() && inpAbrir && inpAbrir.value.trim()) {
      inpFechar.value = inpAbrir.value.trim();
    }
  }
}

function converterUnidadeSleep() {
  const inp = document.getElementById("inpSleepValor");
  const un = document.getElementById("selSleepUnidade").value;
  const val = parseFloat(inp.value) || 0;
  inp.value = un === "s" ? (val / 1000).toFixed(2) : Math.round(val * 1000);
}

function confirmarPassoModal() {
  const cat = state.categoriaAtual;
  const sub = document.getElementById("subTipoAcao")?.value || "";
  const nomePersonalizado = document.getElementById("inpNomePassoPersonalizado")?.value.trim() || "";

  const esperarJanelaAbrir = document.getElementById("chkEsperarJanelaAbrir").checked;
  const janelaAbrirNome = esperarJanelaAbrir ? document.getElementById("inpJanelaAbrir").value.trim() : "";
  const janelaAbrirTimeout = parseInt(document.getElementById("inpTimeoutJanelaAbrir")?.value || "30", 10);

  const esperarJanelaFechar = document.getElementById("chkEsperarJanelaFechar").checked;
  const janelaFecharNome = esperarJanelaFechar ? document.getElementById("inpJanelaFechar").value.trim() : "";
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
    titulo: `${cat.charAt(0).toUpperCase() + cat.slice(1)} — ${sub.replaceAll("_", " ")}`,
    x: parseInt(document.getElementById("inpCoordX")?.value || "0", 10),
    y: parseInt(document.getElementById("inpCoordY")?.value || "0", 10),
    x2: parseInt(document.getElementById("inpCoordX2")?.value || "0", 10),
    y2: parseInt(document.getElementById("inpCoordY2")?.value || "0", 10),
    botaoArraste: document.getElementById("selBotaoArraste")?.value || "esquerdo",
    loopBotao: document.getElementById("selLoopBotao")?.value || "esquerdo",
    loopModo: document.getElementById("selLoopModo")?.value || "cliques",
    loopQtdCliques: parseInt(document.getElementById("inpLoopQtdCliques")?.value || "10", 10),
    loopTempoValor: parseFloat(document.getElementById("inpLoopTempoValor")?.value || "5"),
    loopTempoUnidade: document.getElementById("selLoopTempoUnidade")?.value || "s",
    loopIntervaloMs: parseInt(document.getElementById("inpLoopIntervaloMs")?.value || "100", 10),
    loopJanelaNome: document.getElementById("inpLoopJanelaNome")?.value.trim() || "",
    loopJanelaTimeout: parseInt(document.getElementById("inpLoopJanelaTimeout")?.value || "30", 10),
    exporNoPainel: document.getElementById("chkExporPainel")?.checked ?? true,
    labelParametro: document.getElementById("inpLabelParametro")?.value.trim() || "",
    texto: document.getElementById("inpTextoAcao")?.value || "",
    colunaTabela: colunaUnica,
    colunasTabela: colunasColarFinal,
    teclaEntreColunas: state.tempColarTeclaEntre,
    tecla: state.tempPassoTecla,
    repeticoes: parseInt(document.getElementById("inpRepeticoes")?.value || "1", 10),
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
    aguardarBotao: document.getElementById("chkAguardarBotao").checked,
    botaoUsuario: state.tempPassoBotaoUsuario,
    mensagemBotao: document.getElementById("inpMensagemBotao").value.trim(),
    sleepValor: parseFloat(document.getElementById("inpSleepValor").value || "0"),
    sleepUnidade: document.getElementById("selSleepUnidade").value
  };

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
  document.getElementById("modalTabelas").classList.add("open");
}

async function importarTabelaExterna() {
  const res = await window.pywebview.api.importar_arquivo_tabela();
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

function iniciarNovaTabelaManual() {
  state.tabelaEmEdicao = { id: "tab_" + Date.now(), nome: "", colunas: [], registros: [] };
  document.getElementById("inpNomeTabelaManual").value = "";
  document.getElementById("listaInputsColunas").innerHTML = `
    <input type="text" class="col-def-inp var-enter-anim" placeholder="Coluna 1" />
    <input type="text" class="col-def-inp var-enter-anim" placeholder="Coluna 2" />
  `;
  document.getElementById("boxEntradaManual").style.display = "flex";
  document.getElementById("wrapDefinirColunas").style.display = "flex";
  document.getElementById("wrapDigitarValores").style.display = "none";
}

function adicionarColunaManual() {
  const wrap = document.getElementById("listaInputsColunas");
  const idx = wrap.querySelectorAll("input").length + 1;
  const inp = document.createElement("input");
  inp.type = "text";
  inp.className = "col-def-inp var-enter-anim";
  inp.placeholder = `Coluna ${idx}`;
  wrap.appendChild(inp);
  inp.focus();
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
  document.getElementById("boxEntradaManual").style.display = "flex";
  document.getElementById("wrapDefinirColunas").style.display = "none";
  document.getElementById("wrapDigitarValores").style.display = "flex";
  document.getElementById("tituloTabelaManual").textContent = `Editando: ${tb.nome}`;

  const box = document.getElementById("inputsLinhaAtual");
  box.innerHTML = tb.colunas.map(c =>
    `<div class="var-enter-anim"><label>${escaparHtml(c)}</label><input type="text" class="val-col-inp" data-col="${escaparHtml(c)}" placeholder="${escaparHtml(c)}" /></div>`
  ).join("");
  renderizarPreviewTabelaManual();
}

function adicionarLinhaTabelaAtual() {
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
  const idx = state.tabelasSalvas.findIndex(t => t.id === tb.id);
  if (idx >= 0) state.tabelasSalvas[idx] = tb;
  else state.tabelasSalvas.push(tb);

  if (getFluxoAtivo()) {
    getFluxoAtivo().tabelaId = tb.id;
    getFluxoAtivo().linhaInicial = 1;
  }
  document.getElementById("boxEntradaManual").style.display = "none";
  renderizarListaTabelas();
  renderizarTudo();
  marcarAlteracoesPendentes(true);
  mostrarToast(`Tabela "${tb.nome}" salva!`);
}

function renderizarListaTabelas() {
  const box = document.getElementById("listaTabelasSalvas");
  if (!state.tabelasSalvas.length) {
    box.innerHTML = '<div style="color:var(--text-muted);">Nenhuma tabela salva ainda.</div>';
    return;
  }
  box.innerHTML = state.tabelasSalvas.map(tb => `
    <div class="row-inline var-enter-anim" style="justify-content:space-between; padding:8px 10px; background:var(--surface-soft); border-radius:8px;">
      <div>
        <strong>${escaparHtml(tb.nome)}</strong>
        <div style="color:var(--text-muted);">Colunas: ${escaparHtml(tb.colunas.join(", "))} • ${tb.registros.length} linha(s)</div>
      </div>
      <div class="row-inline">
        <button type="button" class="btn-ghost" onclick="selecionarTabelaParaFluxo('${tb.id}')">Usar</button>
        <button type="button" class="btn-primary" onclick="editarTabelaExistente('${tb.id}')">+ Linhas</button>
      </div>
    </div>
  `).join("");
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