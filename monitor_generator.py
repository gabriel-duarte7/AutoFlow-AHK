import json
import os


def gerar_monitor_fluxo(pasta_destino: str, config_fluxo: dict) -> str:
    """
    Cria o arquivo monitor.html padronizado na pasta do fluxo gerado.
    """
    os.makedirs(pasta_destino, exist_ok=True)

    nome_fluxo = config_fluxo.get("nome", "Automação")
    subtitulo_raw = str(config_fluxo.get("subtitulo", "")).strip()
    if not subtitulo_raw or "insert" in subtitulo_raw.lower() or "gatilho" in subtitulo_raw.lower():
        subtitulo = "PAINEL DE MONITORAMENTO"
    else:
        subtitulo = subtitulo_raw.upper()

    msg_pronto_raw = str(config_fluxo.get("msg_pronto", "")).strip()
    if not msg_pronto_raw or "insert" in msg_pronto_raw.lower():
        msg_pronto = "Status: Aguardando..."
    else:
        msg_pronto = msg_pronto_raw

    cfg_monitor = {
        "msg_pronto": msg_pronto,
        "msg_loop": config_fluxo.get("msg_loop", "Executando automação..."),
        "msg_item": config_fluxo.get("msg_item", ""),
        "msg_fim": config_fluxo.get("msg_fim", "Concluído! Todas as linhas foram finalizadas."),
        "modo_exibicao": config_fluxo.get("modo_exibicao", "completo"),
        "mostrar_monitor": config_fluxo.get("mostrar_monitor", True),
        "status_file": config_fluxo.get("status_file", "status.json"),
    }

    ocultar_progresso = "hidden" if cfg_monitor["modo_exibicao"] == "compacto" else ""
    nome_status_json = os.path.basename(cfg_monitor["status_file"])

    favicon_svg = (
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' "
        "fill='none' stroke='%2334d399' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E"
        "%3Ccircle cx='12' cy='12' r='3'/%3E"
        "%3Cpath d='M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77'/%3E"
        "%3C/svg%3E"
    )

    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{nome_fluxo} - Monitor</title>
  <link rel="icon" type="image/svg+xml" href="{favicon_svg}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body {{
      font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: #050908;
      color: #f0fdf4;
      user-select: none;
      overflow: hidden;
      margin: 0;
      padding: 0;
    }}
    .monitor-shell {{
      background:
        radial-gradient(circle at 14% 12%, rgba(16, 185, 129, 0.14), transparent 52%),
        linear-gradient(160deg, #0a120f 0%, #070d0b 100%);
      border: 1px solid rgba(52, 211, 153, 0.22);
    }}
    .glass-box {{
      background: rgba(255, 255, 255, 0.035);
      border: 1px solid rgba(255, 255, 255, 0.09);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }}
    .icon-badge {{
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(52, 211, 153, 0.32);
      box-shadow: 0 0 18px rgba(16, 185, 129, 0.14);
    }}
  </style>
</head>
<body class="flex items-center justify-center h-screen w-screen">

  <div class="monitor-shell flex flex-col justify-between w-full h-full max-w-[400px] max-h-[235px] p-4 gap-3 rounded-none sm:rounded-2xl">
    <header class="flex items-center gap-3.5 border-b border-white/10 pb-3 shrink-0">
      <div class="icon-badge size-11 rounded-xl flex items-center justify-center shrink-0 text-[#34d399]">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="3.2"></circle>
          <path d="M12 2.5v2.2M12 19.3v2.2M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2.5 12h2.2M19.3 12h2.2M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56"></path>
          <circle cx="12" cy="12" r="7.2" stroke-dasharray="3.2 2.45"></circle>
        </svg>
      </div>
      <div class="flex flex-col min-w-0">
        <h1 class="text-[20px] font-extrabold tracking-tight text-white leading-tight truncate">{nome_fluxo}</h1>
        <p class="text-[11px] font-bold tracking-[0.08em] text-[#34d399] uppercase mt-0.5 truncate">{subtitulo}</p>
      </div>
    </header>

    <div class="flex-1 flex flex-col justify-center gap-2.5">
      <div id="box-status" class="glass-box rounded-xl px-3.5 py-2.5 border-[#10b981]/35 text-center flex flex-col items-center justify-center gap-0.5">
        <div class="flex items-center justify-center gap-2">
          <span id="status-dot" class="size-2.5 rounded-full bg-white/40 shrink-0"></span>
          <span id="txt-status" class="text-[13px] font-semibold text-white/95">{cfg_monitor["msg_pronto"]}</span>
        </div>
        <span id="txt-detalhe" class="text-[12px] font-medium text-[#6ee7b7] hidden"></span>
      </div>

      <div id="box-progresso" class="glass-box rounded-xl px-3.5 py-2 text-center {ocultar_progresso}">
        <p id="txt-progresso" class="text-[12.5px] font-medium text-white/80">Processados: 0 / 0</p>
      </div>
    </div>
  </div>

  <script>
    const CFG = {json.dumps(cfg_monitor, ensure_ascii=False)};

    function ajustarTamanhoJanela() {{
      try {{
        const larguraAlvo = 400;
        const alturaAlvo = CFG.modo_exibicao === "compacto" ? 185 : 235;
        const bordaW = Math.max(0, window.outerWidth - window.innerWidth);
        const bordaH = Math.max(0, window.outerHeight - window.innerHeight);
        window.resizeTo(larguraAlvo + bordaW, alturaAlvo + bordaH);
      }} catch (e) {{}}
    }}

    window.addEventListener("DOMContentLoaded", ajustarTamanhoJanela);
    window.addEventListener("load", ajustarTamanhoJanela);

    async function lerEstado() {{
      try {{
        const res = await fetch("{nome_status_json}?t=" + Date.now());
        if (res.ok) return await res.json();
      }} catch (e) {{}}
      return null;
    }}

    async function atualizar() {{
      const data = await lerEstado();
      if (!data) return;

      const estado = (data.estado || data.status || "").toUpperCase();

      if (estado === "FECHAR" || data.script_aberto === false) {{
        window.close();
        return;
      }}

      const txtStatus = document.getElementById("txt-status");
      const txtDetalhe = document.getElementById("txt-detalhe");
      const txtProg = document.getElementById("txt-progresso");
      const dot = document.getElementById("status-dot");

      const itemTexto = data.item || "";

      if (estado === "EXECUTANDO") {{
        if (CFG.modo_exibicao === "apenas_item" && itemTexto) {{
          txtStatus.innerText = itemTexto;
          txtDetalhe.classList.add("hidden");
        }} else if (itemTexto && itemTexto !== "Aguardando gatilho...") {{
          txtStatus.innerText = data.geral || CFG.msg_loop;
          txtDetalhe.innerText = itemTexto;
          txtDetalhe.classList.remove("hidden");
        }} else {{
          txtStatus.innerText = data.geral || CFG.msg_loop;
          txtDetalhe.classList.add("hidden");
        }}
        txtStatus.className = "text-[13px] font-semibold text-[#6ee7b7]";
        dot.className = "size-2.5 rounded-full bg-[#34d399] animate-pulse shrink-0";
      }} else if (estado === "CONCLUIDO") {{
        txtStatus.innerText = data.geral || CFG.msg_fim;
        txtStatus.className = "text-[13px] font-semibold text-[#86efac]";
        txtDetalhe.classList.add("hidden");
        dot.className = "size-2.5 rounded-full bg-[#4ade80] shrink-0";
      }} else {{
        txtStatus.innerText = data.geral || CFG.msg_pronto;
        txtStatus.className = "text-[13px] font-semibold text-white/95";
        txtDetalhe.classList.add("hidden");
        dot.className = "size-2.5 rounded-full bg-white/40 shrink-0";
      }}

      const atual = data.atual ?? data.total_processados ?? 0;
      const total = data.total ?? data.total_linhas ?? 0;
      txtProg.innerText = `Processados: ${{atual}} / ${{total}}`;
    }}

    atualizar();
    setInterval(atualizar, 300);
  </script>
</body>
</html>
"""
    nome_html = config_fluxo.get("arquivo_html", "monitor.html")
    caminho = os.path.join(pasta_destino, nome_html)
    with open(caminho, "w", encoding="utf-8") as f:
        f.write(html)
    return caminho