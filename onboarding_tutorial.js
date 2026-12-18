(function () {
  const STORAGE_KEY_BOAS_VINDAS = "autoflow_boas_vindas_v1";

  const style = document.createElement("style");
  style.textContent = `
    @keyframes studioWelcomeIn {
      from { opacity: 0; transform: scale(0.94) translateY(12px); }
      to   { opacity: 1; transform: scale(1) translateY(0); }
    }
    .welcome-modal-anim {
      animation: studioWelcomeIn 0.42s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    #tutorial-spotlight-box {
      position: fixed;
      z-index: 9998;
      border-radius: 12px;
      border: 1.5px solid #10b981;
      box-shadow: 0 0 0 9999px rgba(9, 13, 22, 0.78), 0 0 24px rgba(16, 185, 129, 0.45);
      transition: all 0.32s cubic-bezier(0.4, 0, 0.2, 1);
      pointer-events: none;
    }
    #tutorial-tooltip {
      position: fixed;
      z-index: 9999;
      width: 370px;
      max-width: calc(100vw - 32px);
      background: var(--surface, #1b2030);
      border: 1px solid var(--accent, #10b981);
      border-radius: 14px;
      padding: 16px 18px;
      color: var(--text-primary, #f1f5f9);
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
      transition: all 0.28s ease;
    }
  `;
  document.head.appendChild(style);

  const AUTOFLOW_ICON_SVG = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="6" height="6" rx="1.8"></rect>
      <rect x="15" y="14" width="6" height="6" rx="1.8"></rect>
      <path d="M9 7h3a2 2 0 0 1 2 2v6a2 2 0 0 0 2 2h-1"></path>
      <polyline points="13 15 15 17 13 19"></polyline>
    </svg>
  `;

  const PASSOS_TUTORIAL = [
    {
      seletor: "#btnHamburgerMenu",
      titulo: "1. Menu Principal (3 Barrinhas)",
      texto: "Aqui você acessa as Configurações Gerais, abre a pasta dos scripts, alterna entre os temas Claro e Escuro e pode reabrir este tutorial a qualquer momento.",
      video: ""
    },
    {
      seletor: "#tabsLeft",
      titulo: "2. Modelos e Abas",
      texto: "Cada aba representa uma automação independente. Clique em '+ Novo Script' para criar outros fluxos ou clique com o botão direito na aba para renomear ou excluir.",
      video: ""
    },
    {
      seletor: "#selTabelaVinculada",
      titulo: "3. Dados e Planilhas CSV",
      texto: "Vincule uma tabela CSV ou TXT para repetir o fluxo em várias linhas e escolher exatamente de qual linha a leitura deve começar.",
      video: ""
    },
    {
      seletor: 'button[onclick="abrirModalConfigMonitor()"]',
      titulo: "4. Monitor HTML Flutuante",
      texto: "Clique em 'Configurar' ao lado do monitor para personalizar as mensagens. O monitor abre e fecha sozinho junto com o script.",
      video: ""
    },
    {
      seletor: "#flowCanvas",
      titulo: "5. Blocos de Ação (7 Categorias)",
      texto: "Clique no botão '+' para adicionar cliques com WinSpy, digitação, colagem de CSV, cópia, limpeza, espera de janela ou comandos vinculados.",
      video: ""
    }
  ];

  let passoAtual = 0;
  let _esperaNovoFluxoTimer = null;
  let _boasVindasVerificadas = false;

  async function jaViuBoasVindas() {
    try {
      if (localStorage.getItem(STORAGE_KEY_BOAS_VINDAS) === "1") {
        return true;
      }
    } catch (_) {}

    if (typeof state !== "undefined" && state?.appSettings?.boasVindasVisto === true) {
      try { localStorage.setItem(STORAGE_KEY_BOAS_VINDAS, "1"); } catch (_) {}
      return true;
    }

    if (window.pywebview?.api?.carregar_estado) {
      try {
        const cfg = await window.pywebview.api.carregar_estado();
        if (cfg?.appSettings?.boasVindasVisto === true) {
          if (typeof state !== "undefined" && state?.appSettings) {
            state.appSettings.boasVindasVisto = true;
          }
          try { localStorage.setItem(STORAGE_KEY_BOAS_VINDAS, "1"); } catch (_) {}
          return true;
        }
      } catch (_) {}
    }

    return false;
  }

  async function registrarBoasVindasVistas() {
    try {
      localStorage.setItem(STORAGE_KEY_BOAS_VINDAS, "1");
    } catch (_) {}

    if (typeof state !== "undefined" && state?.appSettings) {
      state.appSettings.boasVindasVisto = true;
    }

    if (typeof persistirEstado === "function") {
      try {
        await persistirEstado();
        return;
      } catch (_) {}
    }

    if (window.pywebview?.api?.carregar_estado && window.pywebview?.api?.salvar_estado) {
      try {
        const atual = await window.pywebview.api.carregar_estado();
        atual.appSettings = { ...(atual.appSettings || {}), boasVindasVisto: true };
        await window.pywebview.api.salvar_estado({
          fluxos: atual.fluxos || [],
          activeFluxoId: atual.activeFluxoId || null,
          tabelasSalvas: atual.tabelasSalvas || [],
          appSettings: atual.appSettings
        });
      } catch (_) {}
    }
  }

  window.verificarBoasVindas = async function () {
    if (_boasVindasVerificadas || document.getElementById("welcome-overlay")) return;
    _boasVindasVerificadas = true;

    const jaViu = await jaViuBoasVindas();
    if (jaViu) return;

    const overlay = document.createElement("div");
    overlay.id = "welcome-overlay";
    overlay.className = "modal-backdrop open";
    overlay.style.zIndex = "10000";
    overlay.innerHTML = `
      <div class="modal-card welcome-modal-anim" style="max-width:470px; text-align:center;">
        <div class="modal-header" style="justify-content:center;">
          <span class="section-title">Bem-vindo ao AutoFlow AHK</span>
        </div>
        <div class="modal-body" style="align-items:center; gap:14px;">
          <div class="brand-badge" style="width:48px; height:48px; border-radius:14px;">
            ${AUTOFLOW_ICON_SVG}
          </div>
          <p style="color:var(--text-secondary); line-height:1.5;">
            Monte automações visuais com WinSpy integrado, vincule planilhas CSV e acompanhe tudo pelo Monitor HTML flutuante.
          </p>
          <div class="row-inline" style="width:100%; justify-content:center; gap:10px; margin-top:4px;">
            <button type="button" id="btnWelcomeTutorial" class="btn-primary" style="flex:1;">Fazer Tutorial Guiado</button>
            <button type="button" id="btnWelcomePular" class="btn-ghost" style="flex:1;">Começar Agora</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const fechar = async (abrirTut) => {
      document.removeEventListener("keydown", onEscWelcome);
      overlay.remove();
      await registrarBoasVindasVistas();
      if (abrirTut) window.iniciarTutorial();
    };

    const onEscWelcome = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        fechar(false);
      }
    };

    document.addEventListener("keydown", onEscWelcome);
    document.getElementById("btnWelcomeTutorial").onclick = () => fechar(true);
    document.getElementById("btnWelcomePular").onclick = () => fechar(false);
  };

  window.iniciarTutorial = function () {
    if (typeof fecharTodosMenus === "function") fecharTodosMenus();
    passoAtual = 0;
    encerrarTutorial();

    const box = document.createElement("div");
    box.id = "tutorial-spotlight-box";

    const tip = document.createElement("div");
    tip.id = "tutorial-tooltip";

    document.body.appendChild(box);
    document.body.appendChild(tip);

    pedirCriacaoNovoFluxo();
  };

  function pedirCriacaoNovoFluxo() {
    const box = document.getElementById("tutorial-spotlight-box");
    const tip = document.getElementById("tutorial-tooltip");
    if (!box || !tip) return;

    const btnWelcomeNovo = document.querySelector("#welcomeEmptyPanel .btn-primary");
    const btnTabsNovo = document.querySelector("#tabsLeft .btn-primary");
    const alvo = (btnWelcomeNovo && btnWelcomeNovo.offsetParent !== null) ? btnWelcomeNovo : btnTabsNovo;

    if (!alvo) {
      renderizarPasso();
      return;
    }

    const qtdAntes = Array.isArray(state?.fluxos) ? state.fluxos.length : 0;
    const rect = alvo.getBoundingClientRect();
    const pad = 6;

    box.style.top = `${rect.top - pad}px`;
    box.style.left = `${rect.left - pad}px`;
    box.style.width = `${rect.width + pad * 2}px`;
    box.style.height = `${rect.height + pad * 2}px`;

    const jaTemFluxoAtivo = typeof getFluxoAtivo === "function" && !!getFluxoAtivo();

    tip.innerHTML = `
      <div class="row-inline" style="justify-content:space-between; border-bottom:1px solid var(--hairline); padding-bottom:8px; margin-bottom:8px;">
        <span style="color:var(--accent-text);">Passo Inicial • Criar Fluxo</span>
        <span style="color:var(--text-muted);">Início</span>
      </div>
      <p style="color:var(--text-secondary); line-height:1.45;">
        Antes de visualizar as guias, clique no botão destacado acima para <strong>criar um fluxo novo</strong>.
      </p>
      <div class="row-inline" style="justify-content:space-between; margin-top:14px;">
        <button type="button" id="tutBtnSair" class="btn-ghost" style="padding:5px 10px;">Sair</button>
        ${jaTemFluxoAtivo ? '<button type="button" id="tutBtnPularCriacao" class="btn-ghost" style="padding:5px 10px;">Continuar no fluxo atual</button>' : ""}
      </div>
    `;

    const topPos = rect.bottom + 14 + 190 < window.innerHeight
      ? rect.bottom + 14
      : Math.max(16, rect.top - 190);
    const leftPos = Math.min(Math.max(16, rect.left - 60), window.innerWidth - 390);
    tip.style.top = `${topPos}px`;
    tip.style.left = `${leftPos}px`;

    document.getElementById("tutBtnSair").onclick = encerrarTutorial;
    if (document.getElementById("tutBtnPularCriacao")) {
      document.getElementById("tutBtnPularCriacao").onclick = () => {
        clearInterval(_esperaNovoFluxoTimer);
        renderizarPasso();
      };
    }

    clearInterval(_esperaNovoFluxoTimer);
    _esperaNovoFluxoTimer = setInterval(() => {
      const qtdAtual = Array.isArray(state?.fluxos) ? state.fluxos.length : 0;
      const ativo = typeof getFluxoAtivo === "function" ? getFluxoAtivo() : null;
      if (qtdAtual > qtdAntes && ativo) {
        clearInterval(_esperaNovoFluxoTimer);
        setTimeout(() => {
          passoAtual = 0;
          renderizarPasso();
        }, 160);
      }
    }, 150);
  }

  function renderizarPasso() {
    const passo = PASSOS_TUTORIAL[passoAtual];
    if (!passo) return encerrarTutorial();

    const alvo = document.querySelector(passo.seletor);
    const box = document.getElementById("tutorial-spotlight-box");
    const tip = document.getElementById("tutorial-tooltip");

    if (!alvo || alvo.offsetParent === null) {
      passoAtual++;
      return renderizarPasso();
    }

    const rect = alvo.getBoundingClientRect();
    const pad = 6;
    box.style.top = `${rect.top - pad}px`;
    box.style.left = `${rect.left - pad}px`;
    box.style.width = `${rect.width + pad * 2}px`;
    box.style.height = `${rect.height + pad * 2}px`;

    const videoHtml = passo.video
      ? `<video src="${passo.video}" autoplay loop muted playsinline style="width:100%; border-radius:8px; margin-top:8px; border:1px solid var(--border-color);" onerror="this.style.display='none'"></video>`
      : "";

    tip.innerHTML = `
      <div class="row-inline" style="justify-content:space-between; border-bottom:1px solid var(--hairline); padding-bottom:8px; margin-bottom:8px;">
        <span style="color:var(--accent-text);">${passo.titulo}</span>
        <span style="color:var(--text-muted);">${passoAtual + 1} / ${PASSOS_TUTORIAL.length}</span>
      </div>
      <p style="color:var(--text-secondary); line-height:1.45;">${passo.texto}</p>
      ${videoHtml}
      <div class="row-inline" style="justify-content:space-between; margin-top:14px;">
        <button type="button" id="tutBtnSair" class="btn-ghost" style="padding:5px 10px;">Sair</button>
        <div class="row-inline">
          ${passoAtual > 0 ? '<button type="button" id="tutBtnAnt" class="btn-ghost" style="padding:5px 10px;">Anterior</button>' : ""}
          <button type="button" id="tutBtnProx" class="btn-primary" style="padding:5px 12px;">
            ${passoAtual === PASSOS_TUTORIAL.length - 1 ? "Concluir" : "Próximo"}
          </button>
        </div>
      </div>
    `;

    const topPos = rect.bottom + 14 + 210 < window.innerHeight
      ? rect.bottom + 14
      : Math.max(16, rect.top - 210);
    const leftPos = Math.min(Math.max(16, rect.left), window.innerWidth - 390);
    tip.style.top = `${topPos}px`;
    tip.style.left = `${leftPos}px`;

    document.getElementById("tutBtnSair").onclick = encerrarTutorial;
    if (document.getElementById("tutBtnAnt")) {
      document.getElementById("tutBtnAnt").onclick = () => { passoAtual--; renderizarPasso(); };
    }
    document.getElementById("tutBtnProx").onclick = () => { passoAtual++; renderizarPasso(); };
  }

  function encerrarTutorial() {
    clearInterval(_esperaNovoFluxoTimer);
    document.getElementById("tutorial-spotlight-box")?.remove();
    document.getElementById("tutorial-tooltip")?.remove();
  }

  function agendarVerificacaoBoasVindas() {
    let tentativas = 0;
    const poll = setInterval(() => {
      tentativas++;
      if (window.pywebview?.api || tentativas >= 20) {
        clearInterval(poll);
        window.verificarBoasVindas();
      }
    }, 100);
  }

  window.addEventListener("pywebviewready", agendarVerificacaoBoasVindas);
  window.addEventListener("DOMContentLoaded", agendarVerificacaoBoasVindas);
})();