import json
import os

def gerar_monitor_fluxo(pasta_destino: str, config_fluxo: dict) -> str:
    """
    Cria o arquivo monitor.html padronizado na pasta do fluxo gerado.
    """
    os.makedirs(pasta_destino, exist_ok=True)

    nome_fluxo = config_fluxo.get("nome", "Automação")
    subtitulo = config_fluxo.get("subtitulo", "Painel de Monitoramento")

    cfg_monitor = {
        "msg_pronto": config_fluxo.get("msg_pronto", "Pronto! Pressione [Insert] para iniciar."),
        "msg_loop": config_fluxo.get("msg_loop", "Executando loop de automação..."),
        "msg_item": config_fluxo.get("msg_item", ""),
        "msg_fim": config_fluxo.get("msg_fim", "Concluído! Todas as linhas foram finalizadas."),
        "modo_exibicao": config_fluxo.get("modo_exibicao", "completo"),
        "mostrar_monitor": config_fluxo.get("mostrar_monitor", True),
        "status_file": config_fluxo.get("status_file", "status.json")
    }

    ocultar_progresso = "hidden" if cfg_monitor["modo_exibicao"] == "compacto" else ""
    nome_status_json = os.path.basename(cfg_monitor["status_file"])

    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{nome_fluxo} - Monitor</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    * {{
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif !important;
      font-size: 13px !important;
      font-weight: 400 !important;
    }}
    body {{
      background: linear-gradient(135deg, #112b3c 0%, #1a435d 50%, #0d2130 100%);
      color: #ffffff;
      user-select: none;
      overflow: hidden;
    }}
    .glass {{
      background: rgba(255, 255, 255, 0.06);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }}
  </style>
</head>
<body class="flex items-center justify-center h-screen w-screen p-0 m-0">

  <div class="flex h-full w-full flex-col overflow-hidden text-white glass p-4 gap-3">
    <header class="flex items-center justify-between border-b border-white/10 pb-2.5 shrink-0">
      <div class="flex flex-col gap-0.5">
        <h1 class="text-white leading-tight">{nome_fluxo}</h1>
        <p class="text-[#86efac] leading-tight">{subtitulo}</p>
      </div>
      <span class="size-2.5 rounded-full bg-[#4ade80]"></span>
    </header>

    <div class="flex-1 flex flex-col justify-center gap-2.5">
      <div id="box-status" class="glass relative overflow-hidden rounded-xl p-3 border-[#4ade80]/40 text-center flex flex-col items-center justify-center gap-1">
        <div class="flex items-center gap-2">
          <span id="status-dot" class="size-2.5 rounded-full bg-white/40 shrink-0"></span>
          <span id="txt-status" class="text-white/90">{cfg_monitor["msg_pronto"]}</span>
        </div>
        <span id="txt-detalhe" class="text-sky-300 hidden"></span>
      </div>

      <div id="box-progresso" class="glass rounded-xl p-2.5 text-center {ocultar_progresso}">
        <p id="txt-progresso" class="text-white/80">Processados: 0 / 0</p>
      </div>
    </div>
  </div>

  <script>
    const CFG = {json.dumps(cfg_monitor, ensure_ascii=False)};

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
        txtStatus.className = "text-sky-300";
        dot.className = "size-2.5 rounded-full bg-sky-400 animate-pulse shrink-0";
      }} else if (estado === "CONCLUIDO") {{
        txtStatus.innerText = data.geral || CFG.msg_fim;
        txtStatus.className = "text-[#86efac]";
        txtDetalhe.classList.add("hidden");
        dot.className = "size-2.5 rounded-full bg-[#4ade80] shrink-0";
      }} else {{
        txtStatus.innerText = data.geral || CFG.msg_pronto;
        txtStatus.className = "text-white/90";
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