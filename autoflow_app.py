import ctypes
import ctypes.wintypes
import csv
import json
import os
import subprocess
import sys
import threading
import time
import tkinter as tk
import webview
from monitor_generator import gerar_monitor_fluxo

try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    try:
        ctypes.windll.user32.SetProcessDPIAware()
    except Exception:
        pass

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "autoflow_data")
DEFAULT_SCRIPTS_DIR = os.path.join(BASE_DIR, "Scripts")
ESTADO_PATH = os.path.join(DATA_DIR, "estado.json")
STATUS_VIVO_PATH = os.path.join(DATA_DIR, "status_vivo.json")

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(DEFAULT_SCRIPTS_DIR, exist_ok=True)

APP_WINDOW_TITLE = "AutoFlow AHK — Fábrica de Modelos de Automação"

MAPA_TECLAS_AHK = {
    "SPACE": "Space",
    "ESCAPE": "Escape",
    "ENTER": "Enter",
    "TAB": "Tab",
    "BACKSPACE": "Backspace",
    "DELETE": "Delete",
    "INSERT": "Insert",
    "HOME": "Home",
    "END": "End",
    "PGUP": "PgUp",
    "PGDN": "PgDn",
    "UP": "Up",
    "DOWN": "Down",
    "LEFT": "Left",
    "RIGHT": "Right",
}


def normalizar_hotkey_ahk(tecla_str: str) -> str:
    if not tecla_str:
        return "Insert"
    partes = [p.strip() for p in tecla_str.split("+") if p.strip()]
    mods = ""
    principal = ""
    for p in partes:
        up = p.upper()
        if up == "CTRL":
            mods += "^"
        elif up == "ALT":
            mods += "!"
        elif up == "SHIFT":
            mods += "+"
        else:
            principal = MAPA_TECLAS_AHK.get(up, p.lower() if len(p) == 1 else p)
    return f"{mods}{principal}" if principal else "Insert"


def normalizar_send_ahk(tecla_str: str) -> str:
    if not tecla_str:
        return "{Enter}"
    partes = [p.strip() for p in tecla_str.split("+") if p.strip()]
    mods = ""
    principal = ""
    for p in partes:
        up = p.upper()
        if up == "CTRL":
            mods += "^"
        elif up == "ALT":
            mods += "!"
        elif up == "SHIFT":
            mods += "+"
        else:
            principal = MAPA_TECLAS_AHK.get(up, p.lower() if len(p) == 1 else p)
    if not principal:
        return "{Enter}"
    if len(principal) > 1 or principal in ("^", "!", "+", "#", "{", "}"):
        return f"{mods}{{{principal}}}"
    return f"{mods}{principal}"


def escapar_ahk_str(texto: str) -> str:
    if texto is None:
        return ""
    s = str(texto)
    s = s.replace("`", "``")
    s = s.replace('"', '`"')
    s = s.replace("\r\n", "`n").replace("\n", "`n").replace("\r", "")
    return s


def obter_titulo_janela_no_ponto(x: int, y: int) -> str:
    pt = ctypes.wintypes.POINT(int(x), int(y))
    hwnd = ctypes.windll.user32.WindowFromPoint(pt)
    if not hwnd:
        return ""
    root_hwnd = ctypes.windll.user32.GetAncestor(hwnd, 2)
    if root_hwnd:
        hwnd = root_hwnd
    length = ctypes.windll.user32.GetWindowTextLengthW(hwnd)
    if length <= 0:
        return ""
    buff = ctypes.create_unicode_buffer(length + 1)
    ctypes.windll.user32.GetWindowTextW(hwnd, buff, length + 1)
    return buff.value.strip()


def listar_janelas_abertas():
    janelas = []
    EnumWindows = ctypes.windll.user32.EnumWindows
    EnumWindowsProc = ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.POINTER(ctypes.c_int), ctypes.POINTER(ctypes.c_int))
    GetWindowText = ctypes.windll.user32.GetWindowTextW
    GetWindowTextLength = ctypes.windll.user32.GetWindowTextLengthW
    IsWindowVisible = ctypes.windll.user32.IsWindowVisible

    def foreach_window(hwnd, lParam):
        if IsWindowVisible(hwnd):
            length = GetWindowTextLength(hwnd)
            if length > 0:
                buff = ctypes.create_unicode_buffer(length + 1)
                GetWindowText(hwnd, buff, length + 1)
                titulo = buff.value.strip()
                if titulo and titulo not in ("Program Manager", "AutoFlow AHK", APP_WINDOW_TITLE):
                    janelas.append({"titulo": titulo})
        return True

    EnumWindows(EnumWindowsProc(foreach_window), 0)
    vistos = set()
    unicas = []
    for j in janelas:
        if j["titulo"] not in vistos:
            vistos.add(j["titulo"])
            unicas.append(j)
    return unicas


def ler_csv_inteligente(caminho: str):
    conteudo = None
    for enc in ("utf-8-sig", "utf-8", "cp1252", "latin-1"):
        try:
            with open(caminho, "r", encoding=enc, newline="") as f:
                conteudo = f.read()
            break
        except UnicodeDecodeError:
            continue

    if conteudo is None:
        raise ValueError("Não foi possível decodificar o arquivo CSV.")

    linhas_raw = [l for l in conteudo.splitlines() if l.strip()]
    if not linhas_raw:
        return [], []

    amostra = "\n".join(linhas_raw[:10])
    if amostra.count(";") >= amostra.count(",") and amostra.count(";") >= amostra.count("\t"):
        delimitador = ";"
    elif amostra.count("\t") > amostra.count(","):
        delimitador = "\t"
    else:
        delimitador = ","

    reader = csv.reader(linhas_raw, delimiter=delimitador)
    todas = list(reader)
    if not todas:
        return [], []

    cabecalho_raw = [c.strip() for c in todas[0]]
    colunas = []
    usados = {}
    for idx, col in enumerate(cabecalho_raw):
        nome = f"Coluna_{idx + 1}" if (not col or col.isdigit()) else col
        if nome in usados:
            usados[nome] += 1
            nome = f"{nome}_{usados[nome]}"
        else:
            usados[nome] = 1
        colunas.append(nome)

    registros = []
    for row in todas[1:]:
        if not any(cell.strip() for cell in row):
            continue
        item = {}
        for i, col in enumerate(colunas):
            item[col] = row[i].strip() if i < len(row) else ""
        registros.append(item)

    return colunas, registros


def _ativar_overlay_winspy(root, x: int, y: int, w: int, h: int):
    root.update_idletasks()
    try:
        hwnd = ctypes.windll.user32.GetParent(root.winfo_id()) or root.winfo_id()
        ctypes.windll.user32.SetWindowPos(hwnd, -1, int(x), int(y), int(w), int(h), 0x0040)
        ctypes.windll.user32.SetForegroundWindow(hwnd)
    except Exception:
        pass
    try:
        root.lift()
        root.focus_force()
    except Exception:
        pass


def executar_winspy_cli(modo: str):
    """Executa o WinSpy na thread principal de um subprocesso dedicado."""
    vx = ctypes.windll.user32.GetSystemMetrics(76)
    vy = ctypes.windll.user32.GetSystemMetrics(77)
    vw = ctypes.windll.user32.GetSystemMetrics(78)
    vh = ctypes.windll.user32.GetSystemMetrics(79)

    if modo == "ponto":
        resultado = {"ok": False, "x": 0, "y": 0}
        root = tk.Tk()
        vw = vw or root.winfo_screenwidth()
        vh = vh or root.winfo_screenheight()
        root.overrideredirect(True)
        root.geometry(f"{vw}x{vh}+{vx}+{vy}")
        root.attributes("-alpha", 0.12)
        root.attributes("-topmost", True)
        root.configure(bg="#0F172A")
        root.config(cursor="crosshair")

        hud = tk.Toplevel(root)
        hud.overrideredirect(True)
        hud.attributes("-topmost", True)
        hud.configure(bg="#143A34")
        sw = root.winfo_screenwidth()
        hud.geometry(f"480x38+{(sw - 480) // 2}+14")

        lbl = tk.Label(
            hud,
            text="⌖ Mova o cursor e clique para capturar X, Y (ESC cancela)",
            bg="#143A34",
            fg="#A7F3D0",
            font=("Segoe UI", 9, "bold"),
        )
        lbl.pack(fill="both", expand=True, padx=10, pady=6)

        def on_motion(ev):
            lbl.config(text=f"⌖ Posição: X = {ev.x_root}, Y = {ev.y_root}  (Clique para confirmar)")

        def on_click(ev):
            resultado["ok"] = True
            resultado["x"] = int(ev.x_root)
            resultado["y"] = int(ev.y_root)
            root.destroy()

        root.bind("<Motion>", on_motion)
        root.bind("<ButtonPress-1>", on_click)
        root.bind("<Escape>", lambda e: root.destroy())
        hud.bind("<Escape>", lambda e: root.destroy())
        _ativar_overlay_winspy(root, vx, vy, vw, vh)
        root.mainloop()
        print(json.dumps(resultado, ensure_ascii=False))
        return

    if modo == "area":
        resultado = {"ok": False, "x": 0, "y": 0, "x2": 0, "y2": 0}
        root = tk.Tk()
        vw = vw or root.winfo_screenwidth()
        vh = vh or root.winfo_screenheight()
        root.overrideredirect(True)
        root.geometry(f"{vw}x{vh}+{vx}+{vy}")
        root.attributes("-alpha", 0.18)
        root.attributes("-topmost", True)
        root.configure(bg="#0F172A")
        root.config(cursor="crosshair")

        canvas = tk.Canvas(root, bg="#0F172A", highlightthickness=0)
        canvas.pack(fill="both", expand=True)

        hud = tk.Toplevel(root)
        hud.overrideredirect(True)
        hud.attributes("-topmost", True)
        hud.configure(bg="#143A34")
        sw = root.winfo_screenwidth()
        hud.geometry(f"540x38+{(sw - 540) // 2}+14")

        lbl = tk.Label(
            hud,
            text="⌖ Clique e arraste do ponto inicial até o destino (ESC cancela)",
            bg="#143A34",
            fg="#A7F3D0",
            font=("Segoe UI", 9, "bold"),
        )
        lbl.pack(fill="both", expand=True, padx=10, pady=6)

        drag_state = {"dragging": False, "x1": 0, "y1": 0, "cx1": 0, "cy1": 0, "rect": None}

        def on_press(ev):
            drag_state["dragging"] = True
            drag_state["x1"] = int(ev.x_root)
            drag_state["y1"] = int(ev.y_root)
            drag_state["cx1"] = ev.x
            drag_state["cy1"] = ev.y
            if drag_state["rect"]:
                canvas.delete(drag_state["rect"])
            drag_state["rect"] = canvas.create_rectangle(
                ev.x, ev.y, ev.x, ev.y, outline="#10B981", width=3, fill="#10B981"
            )

        def on_drag(ev):
            if not drag_state["dragging"]:
                lbl.config(text=f"⌖ Início: X = {ev.x_root}, Y = {ev.y_root}")
                return
            canvas.coords(drag_state["rect"], drag_state["cx1"], drag_state["cy1"], ev.x, ev.y)
            lbl.config(
                text=f"⌖ ({drag_state['x1']}, {drag_state['y1']}) → ({ev.x_root}, {ev.y_root})"
            )

        def on_release(ev):
            if not drag_state["dragging"]:
                return
            resultado["ok"] = True
            resultado["x"] = drag_state["x1"]
            resultado["y"] = drag_state["y1"]
            resultado["x2"] = int(ev.x_root)
            resultado["y2"] = int(ev.y_root)
            root.destroy()

        canvas.bind("<ButtonPress-1>", on_press)
        canvas.bind("<Motion>", on_drag)
        canvas.bind("<ButtonRelease-1>", on_release)
        root.bind("<Escape>", lambda e: root.destroy())
        hud.bind("<Escape>", lambda e: root.destroy())
        _ativar_overlay_winspy(root, vx, vy, vw, vh)
        root.mainloop()
        print(json.dumps(resultado, ensure_ascii=False))
        return

    if modo == "janela":
        resultado = {"ok": False, "janela": ""}
        root = tk.Tk()
        vw = vw or root.winfo_screenwidth()
        vh = vh or root.winfo_screenheight()
        root.overrideredirect(True)
        root.geometry(f"{vw}x{vh}+{vx}+{vy}")
        root.attributes("-alpha", 0.08)
        root.attributes("-topmost", True)
        root.configure(bg="#ffffff")
        root.config(cursor="target")

        hud = tk.Toplevel(root)
        hud.overrideredirect(True)
        hud.attributes("-topmost", True)
        hud.configure(bg="#143A34")
        sw = root.winfo_screenwidth()
        hud.geometry(f"560x38+{(sw - 560) // 2}+14")

        lbl = tk.Label(
            hud,
            text="⌖ Passe o mouse e clique sobre a janela desejada (ESC cancela)",
            bg="#143A34",
            fg="#A7F3D0",
            font=("Segoe UI", 9, "bold"),
        )
        lbl.pack(fill="both", expand=True, padx=10, pady=6)

        ultimo_check = [0.0]

        def on_motion(ev):
            agora = time.time()
            if agora - ultimo_check[0] < 0.08:
                return
            ultimo_check[0] = agora
            root.withdraw()
            titulo_sob = obter_titulo_janela_no_ponto(ev.x_root, ev.y_root)
            root.deiconify()
            _ativar_overlay_winspy(root, vx, vy, vw, vh)
            if titulo_sob:
                lbl.config(text=f'⌖ Janela: "{titulo_sob}"  (Clique para confirmar)')
            else:
                lbl.config(text="⌖ Clique sobre a janela desejada (ESC cancela)")

        def on_click(ev):
            x, y = ev.x_root, ev.y_root
            root.withdraw()
            hud.withdraw()
            root.update()
            time.sleep(0.10)
            titulo = obter_titulo_janela_no_ponto(x, y)
            if titulo:
                resultado["ok"] = True
                resultado["janela"] = titulo
            root.destroy()

        root.bind("<Motion>", on_motion)
        root.bind("<ButtonPress-1>", on_click)
        root.bind("<Escape>", lambda e: root.destroy())
        hud.bind("<Escape>", lambda e: root.destroy())
        _ativar_overlay_winspy(root, vx, vy, vw, vh)
        root.mainloop()
        print(json.dumps(resultado, ensure_ascii=False))


class AutoFlowAPI:
    def __init__(self):
        self._proc_teste = None
        self._window = None
        self._has_unsaved_changes = False
        self._force_close = False

    def set_window(self, window):
        self._window = window

    def ao_mostrar_janela(self):
        if self._window is not None:
            try:
                self._window.maximize()
            except Exception:
                pass
        try:
            hwnd = ctypes.windll.user32.FindWindowW(None, APP_WINDOW_TITLE)
            if hwnd:
                ctypes.windll.user32.ShowWindow(hwnd, 3)  # SW_MAXIMIZE
        except Exception:
            pass

    def _minimizar_para_captura(self):
        try:
            hwnd = ctypes.windll.user32.FindWindowW(None, APP_WINDOW_TITLE)
            if hwnd:
                ctypes.windll.user32.ShowWindow(hwnd, 6)  # SW_MINIMIZE
        except Exception:
            pass
        if self._window is not None:
            try:
                self._window.minimize()
            except Exception:
                pass
        time.sleep(0.30)

    def _restaurar_apos_captura(self):
        if self._window is not None:
            try:
                self._window.restore()
            except Exception:
                pass
        try:
            hwnd = ctypes.windll.user32.FindWindowW(None, APP_WINDOW_TITLE)
            if hwnd:
                ctypes.windll.user32.ShowWindow(hwnd, 3)  # SW_MAXIMIZE
                ctypes.windll.user32.SetForegroundWindow(hwnd)
                ctypes.windll.user32.BringWindowToTop(hwnd)
        except Exception:
            pass

    def definir_alteracoes_pendentes(self, pendente: bool):
        self._has_unsaved_changes = bool(pendente)
        return {"ok": True}

    def ao_tentar_fechar(self):
        if self._force_close or not self._has_unsaved_changes:
            return True
        if self._window is not None:
            threading.Thread(
                target=lambda: self._window.evaluate_js("abrirModalConfirmarFechar()"),
                daemon=True,
            ).start()
        return False

    def forcar_fechar_app(self):
        self._force_close = True
        if self._window is not None:
            threading.Thread(target=self._window.destroy, daemon=True).start()
        return {"ok": True}

    def carregar_estado(self):
        dados = {
            "fluxos": [],
            "activeFluxoId": None,
            "tabelasSalvas": [],
            "appSettings": {
                "tema": "claro",
                "atalhoPadraoInicio": "Insert",
                "sleepPadraoMs": 250,
                "mouseDelayMs": 25,
                "keyDelayMs": 25,
                "autoSave": True,
                "hudPadrao": True,
                "pastaScripts": DEFAULT_SCRIPTS_DIR,
            },
        }
        if os.path.exists(ESTADO_PATH):
            try:
                with open(ESTADO_PATH, "r", encoding="utf-8") as f:
                    salvo = json.load(f)
                if "appSettings" in salvo:
                    dados["appSettings"].update(salvo.pop("appSettings"))
                dados.update(salvo)
            except Exception:
                pass

        if not dados["appSettings"].get("pastaScripts"):
            dados["appSettings"]["pastaScripts"] = DEFAULT_SCRIPTS_DIR

        os.makedirs(dados["appSettings"]["pastaScripts"], exist_ok=True)
        dados["janelas"] = listar_janelas_abertas()
        dados["pastaScriptsPadrao"] = DEFAULT_SCRIPTS_DIR
        self._has_unsaved_changes = False
        return dados

    def salvar_estado(self, payload):
        try:
            pasta_scripts = (payload.get("appSettings") or {}).get("pastaScripts") or DEFAULT_SCRIPTS_DIR
            os.makedirs(pasta_scripts, exist_ok=True)
            tmp_path = ESTADO_PATH + ".tmp"
            with open(tmp_path, "w", encoding="utf-8") as f:
                json.dump(payload, f, ensure_ascii=False, indent=2)
            os.replace(tmp_path, ESTADO_PATH)
            self._has_unsaved_changes = False
            return {"ok": True}
        except Exception as e:
            return {"ok": False, "erro": str(e)}

    def selecionar_pasta_scripts(self, pasta_atual=""):
        if self._window is None:
            return {"ok": False}
        inicial = pasta_atual if pasta_atual and os.path.exists(pasta_atual) else BASE_DIR
        dialog_enum = getattr(webview, "FileDialog", None)
        folder_mode = dialog_enum.FOLDER if dialog_enum else getattr(webview, "FOLDER_DIALOG", 20)

        try:
            escolhida = self._window.create_file_dialog(folder_mode, directory=inicial)
        except Exception as e:
            return {"ok": False, "erro": str(e)}

        if not escolhida:
            return {"ok": False}
        caminho_norm = os.path.normpath(escolhida[0])
        os.makedirs(caminho_norm, exist_ok=True)
        return {"ok": True, "pasta": caminho_norm}

    def abrir_pasta_modelos(self, pasta_custom=""):
        try:
            destino = pasta_custom if pasta_custom else DEFAULT_SCRIPTS_DIR
            os.makedirs(destino, exist_ok=True)
            os.startfile(destino)
            return {"ok": True}
        except Exception as e:
            return {"ok": False, "erro": str(e)}

    def listar_janelas(self):
        return listar_janelas_abertas()

    def ler_status_monitor_vivo(self):
        if not os.path.exists(STATUS_VIVO_PATH):
            return {}
        try:
            with open(STATUS_VIVO_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}

    def importar_arquivo_tabela(self):
        if self._window is None:
            return {"ok": False, "erro": "Janela principal não inicializada."}

        dialog_enum = getattr(webview, "FileDialog", None)
        open_mode = dialog_enum.OPEN if dialog_enum else getattr(webview, "OPEN_DIALOG", 10)

        try:
            selecionado = self._window.create_file_dialog(
                open_mode,
                allow_multiple=False,
                file_types=("Arquivos CSV / Texto (*.csv;*.txt)", "Todos os arquivos (*.*)"),
            )
        except Exception as e:
            return {"ok": False, "erro": f"Erro ao abrir seletor: {e}"}

        if not selecionado:
            return {"ok": False}

        caminho = selecionado[0]
        try:
            colunas, registros = ler_csv_inteligente(caminho)
            if not colunas:
                return {"ok": False, "erro": "O arquivo selecionado está vazio."}
            return {
                "ok": True,
                "arquivoNome": os.path.basename(caminho),
                "colunas": colunas,
                "registros": registros,
            }
        except Exception as e:
            return {"ok": False, "erro": f"Erro ao ler arquivo: {e}"}

    def _executar_winspy_subprocesso(self, flag: str, fallback: dict):
        self._minimizar_para_captura()
        try:
            proc = subprocess.run(
                [sys.executable, os.path.abspath(__file__), flag],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
            )
            linhas = [l.strip() for l in (proc.stdout or "").splitlines() if l.strip()]
            if linhas:
                return json.loads(linhas[-1])
            return fallback
        except Exception:
            return fallback
        finally:
            self._restaurar_apos_captura()

    def marcar_com_winspy(self, modo="ponto"):
        flag = "--winspy-area" if modo == "area" else "--winspy-ponto"
        return self._executar_winspy_subprocesso(
            flag, {"ok": False, "x": 0, "y": 0, "x2": 0, "y2": 0}
        )

    def capturar_janela_winspy(self):
        return self._executar_winspy_subprocesso(
            "--winspy-janela", {"ok": False, "janela": ""}
        )

    def _gerar_arquivos_monitor_fluxo(self, fluxo, app_settings=None):
        app_settings = app_settings or {}
        pasta_destino = app_settings.get("pastaScripts") or DEFAULT_SCRIPTS_DIR
        os.makedirs(pasta_destino, exist_ok=True)

        nome_limpo = "".join(c for c in fluxo.get("nome", "modelo") if c.isalnum() or c in (" ", "_", "-")).strip()
        if not nome_limpo:
            nome_limpo = "modelo_autoflow"

        mon = fluxo.get("monitorConfig") or {}
        nome_html = f"{nome_limpo}_monitor.html"
        nome_status = f"{nome_limpo}_status.json"

        caminho_html = gerar_monitor_fluxo(
            pasta_destino,
            {
                "nome": fluxo.get("nome", "Automação"),
                "subtitulo": f"Gatilho: [{fluxo.get('gatilhoGlobal', 'Insert')}]",
                "msg_pronto": mon.get("msgPronto", "Pronto para iniciar"),
                "msg_loop": mon.get("msgLoopGeral", "Executando loop..."),
                "msg_item": mon.get("msgLoopItem", ""),
                "msg_fim": mon.get("msgFinalizado", "Concluído!"),
                "modo_exibicao": mon.get("modoExibicao", "completo"),
                "mostrar_monitor": mon.get("exibirHudFlutuante", True),
                "arquivo_html": nome_html,
                "status_file": nome_status,
            },
        )
        return pasta_destino, nome_limpo, caminho_html, os.path.join(pasta_destino, nome_status)

    def salvar_monitor_fluxo(self, fluxo, app_settings=None):
        try:
            _, _, caminho_html, _ = self._gerar_arquivos_monitor_fluxo(fluxo, app_settings)
            return {"ok": True, "html": caminho_html}
        except Exception as e:
            return {"ok": False, "erro": str(e)}

    def gerar_modelo_ahk(self, fluxo, registros, modo="gerar", app_settings=None):
        app_settings = app_settings or {}
        mouse_delay = int(app_settings.get("mouseDelayMs", 25))
        key_delay = int(app_settings.get("keyDelayMs", 25))

        pasta_destino, nome_limpo, caminho_html, caminho_status_local = self._gerar_arquivos_monitor_fluxo(
            fluxo, app_settings
        )

        hk_inicio = normalizar_hotkey_ahk(fluxo.get("gatilhoGlobal", "Insert"))
        hk_pause = normalizar_hotkey_ahk(fluxo.get("gatilhoPause", "")) if fluxo.get("gatilhoPause") else ""
        hk_exit = normalizar_hotkey_ahk(fluxo.get("gatilhoExit", "")) if fluxo.get("gatilhoExit") else ""

        linha_inicial = max(1, int(fluxo.get("linhaInicial", 1) or 1))
        registros_all = registros or []
        registros_ativos = registros_all[linha_inicial - 1 :] if registros_all else []
        tem_tabela = len(registros_all) > 0

        mon = fluxo.get("monitorConfig") or {}
        exibir_hud = bool(mon.get("exibirHudFlutuante", True))
        ciclo_vida = mon.get("cicloVida", "auto-script")
        posicao_hud = mon.get("posicao", "bottom-right")

        msg_pronto = escapar_ahk_str(mon.get("msgPronto", "Pronto para iniciar"))
        msg_loop_geral = escapar_ahk_str(mon.get("msgLoopGeral", "Executando loop..."))
        msg_loop_item = escapar_ahk_str(mon.get("msgLoopItem", ""))
        msg_finalizado = escapar_ahk_str(mon.get("msgFinalizado", "Concluído!"))

        status_path_vivo = escapar_ahk_str(STATUS_VIVO_PATH)
        status_path_local = escapar_ahk_str(caminho_status_local)
        html_path_ahk = escapar_ahk_str(caminho_html)

        linhas = [
            "#Requires AutoHotkey v2.0",
            "#SingleInstance Force",
            'CoordMode("Mouse", "Screen")',
            'CoordMode("Pixel", "Screen")',
            'SetTitleMatchMode(2)',
            f"SetMouseDelay({mouse_delay})",
            f"SetKeyDelay({key_delay})",
            "",
            f'StatusFileVivo := "{status_path_vivo}"',
            f'StatusFileLocal := "{status_path_local}"',
            f'MonitorHtmlPath := "{html_path_ahk}"',
            "global MonitorPID := 0",
            "",
            "GravarArquivoJson(caminho, json) {",
            "    try {",
            "        if FileExist(caminho)",
            "            FileDelete(caminho)",
            '        FileAppend(json, caminho, "UTF-8")',
            "    }",
            "}",
            "",
            "AtualizarStatus(estado, geral, item, atual, total, passo) {",
            "    global StatusFileVivo, StatusFileLocal",
            '    json := \'{"estado":"\' EscaparJson(estado) \'","geral":"\' EscaparJson(geral) \'","item":"\' EscaparJson(item) \'","atual":\' atual \',"total":\' total \',"passo":"\' EscaparJson(passo) \'","script_aberto":true}\'',
            "    GravarArquivoJson(StatusFileVivo, json)",
            "    GravarArquivoJson(StatusFileLocal, json)",
            "}",
            "",
            "EscaparJson(txt) {",
            "    s := String(txt)",
            '    s := StrReplace(s, "\\", "\\\\")',
            '    s := StrReplace(s, \'"\', \'\\"\')',
            '    s := StrReplace(s, "`n", " ")',
            '    s := StrReplace(s, "`r", "")',
            "    return s",
            "}",
            "",
            "AbrirMonitorHtml() {",
            "    global MonitorHtmlPath, MonitorPID",
            '    if !FileExist(MonitorHtmlPath)',
            "        return",
            '    url := "file:///" StrReplace(MonitorHtmlPath, "\\", "/")',
            "    w := 340, h := 215",
            '    posX := A_ScreenWidth - w - 20',
            '    posY := A_ScreenHeight - h - 60',
        ]

        if posicao_hud == "top-right":
            linhas.extend(["    posX := A_ScreenWidth - w - 20", "    posY := 20"])
        elif posicao_hud == "bottom-left":
            linhas.extend(["    posX := 20", "    posY := A_ScreenHeight - h - 60"])
        elif posicao_hud == "top-center":
            linhas.extend(["    posX := (A_ScreenWidth - w) // 2", "    posY := 20"])

        linhas.extend([
            "    try {",
            '        Run(\'msedge.exe --app="\' url \'" --window-size=\' w \',\' h \' --window-position=\' posX \',\' posY, , , &MonitorPID)',
            "    } catch {",
            "        try Run(MonitorHtmlPath)",
            "    }",
            "}",
            "",
            "FecharMonitorHtml(*) {",
            "    global StatusFileVivo, StatusFileLocal, MonitorPID",
            '    jsonFechar := \'{"estado":"FECHAR","script_aberto":false}\'',
            "    GravarArquivoJson(StatusFileVivo, jsonFechar)",
            "    GravarArquivoJson(StatusFileLocal, jsonFechar)",
            "    if (MonitorPID && ProcessExist(MonitorPID))",
            "        try ProcessClose(MonitorPID)",
            "}",
            "",
            "ColarTextoSeguro(txt) {",
            "    ClipSaved := ClipboardAll()",
            '    A_Clipboard := ""',
            "    A_Clipboard := String(txt)",
            "    if !ClipWait(2) {",
            "        A_Clipboard := ClipSaved",
            '        ClipSaved := ""',
            "        return",
            "    }",
            "    Sleep(35)",
            '    SendInput("^v")',
            "    Sleep(90)",
            "    A_Clipboard := ClipSaved",
            '    ClipSaved := ""',
            "}",
            "",
            f'AtualizarStatus("PRONTO", "{msg_pronto}", "Aguardando gatilho...", 0, {len(registros_ativos) if tem_tabela else 1}, "Início")',
        ])

        if exibir_hud and ciclo_vida != "disabled":
            linhas.append("AbrirMonitorHtml()")
        if ciclo_vida == "auto-script":
            linhas.append("OnExit(FecharMonitorHtml)")

        linhas.append("")

        if hk_pause:
            linhas.append(f"{hk_pause}::Pause(-1)")
        if hk_exit:
            linhas.append(f"{hk_exit}::ExitApp()")
        if hk_pause or hk_exit:
            linhas.append("")

        linhas.append(f"{hk_inicio}:: {{")

        if tem_tabela:
            if not registros_ativos:
                linhas.append('    MsgBox("A linha inicial configurada é maior que o total de linhas da tabela.")')
                linhas.append("    return")
                linhas.append("}")
                codigo_final = "\n".join(linhas)
                return self._salvar_e_executar_ahk(pasta_destino, nome_limpo, codigo_final, modo)

            linhas.append("    Registros := [")
            for idx_r, reg in enumerate(registros_ativos):
                pares = []
                for k, v in reg.items():
                    pares.append(f'"{escapar_ahk_str(k)}", "{escapar_ahk_str(v)}"')
                pares.append(f'"_linha_csv", "{linha_inicial + idx_r}"')
                virg = "," if idx_r < len(registros_ativos) - 1 else ""
                linhas.append(f"        Map({', '.join(pares)}){virg}")
            linhas.append("    ]")
            linhas.append("    TotalItens := Registros.Length")
            linhas.append("    for idx, item in Registros {")
            linhas.append(f'        textoItem := "{msg_loop_item}"')
            linhas.append("        for colNome, colVal in item {")
            linhas.append('            textoItem := StrReplace(textoItem, "{" colNome "}", colVal)')
            linhas.append("        }")
            indent = "        "
        else:
            linhas.append("    TotalItens := 1")
            linhas.append("    idx := 1")
            linhas.append("    item := Map()")
            linhas.append(f'    textoItem := "{msg_loop_item}"')
            indent = "    "

        passos = fluxo.get("passos") or []
        for idx_p, p in enumerate(passos, start=1):
            nome_exib = p.get("nomePersonalizado") or p.get("titulo") or f"Passo {idx_p}"
            titulo_p = escapar_ahk_str(nome_exib)
            linhas.append(
                f'{indent}AtualizarStatus("EXECUTANDO", "{msg_loop_geral}", textoItem, idx, TotalItens, "#{idx_p} {titulo_p}")'
            )

            esp_abrir = bool(p.get("esperarJanelaAbrir") or p.get("esperarJanela"))
            win_abrir = escapar_ahk_str(
                p.get("janelaAbrirNome") or (p.get("janelaNome") if p.get("esperarJanela") else "") or ""
            )
            to_abrir = int(p.get("janelaAbrirTimeout") or p.get("janelaTimeout") or 30)
            if esp_abrir and win_abrir:
                if to_abrir > 0:
                    linhas.append(f'{indent}WinWait("{win_abrir}", , {to_abrir})')
                else:
                    linhas.append(f'{indent}WinWait("{win_abrir}")')

            cat = p.get("categoria", "")
            sub = p.get("subtipo", "")

            if cat == "clicar":
                x, y = int(p.get("x", 0)), int(p.get("y", 0))
                if sub == "esquerdo":
                    linhas.append(f'{indent}Click({x}, {y})')
                elif sub == "direito":
                    linhas.append(f'{indent}Click({x}, {y}, "Right")')
                elif sub == "duplo":
                    linhas.append(f'{indent}Click({x}, {y}, 2)')
                elif sub == "arrastar":
                    x2, y2 = int(p.get("x2", 0)), int(p.get("y2", 0))
                    btn = "Right" if p.get("botaoArraste") == "direito" else "Left"
                    linhas.append(f'{indent}MouseClickDrag("{btn}", {x}, {y}, {x2}, {y2})')
                elif sub == "loop":
                    btn_lp = (
                        '"Right"'
                        if p.get("loopBotao") == "direito"
                        else "2"
                        if p.get("loopBotao") == "duplo"
                        else '"Left"'
                    )
                    interv = max(1, int(p.get("loopIntervaloMs", 100)))
                    modo_lp = p.get("loopModo", "cliques")
                    if modo_lp == "cliques":
                        qtd = max(1, int(p.get("loopQtdCliques", 10)))
                        linhas.append(f"{indent}Loop {qtd} {{")
                        linhas.append(f"{indent}    Click({x}, {y}, {btn_lp})")
                        linhas.append(f"{indent}    Sleep({interv})")
                        linhas.append(f"{indent}}}")
                    elif modo_lp == "tempo":
                        t_val = float(p.get("loopTempoValor", 5))
                        t_ms = int(t_val * 1000) if p.get("loopTempoUnidade") == "s" else int(t_val)
                        linhas.append(f"{indent}FimLoop := A_TickCount + {t_ms}")
                        linhas.append(f"{indent}while (A_TickCount < FimLoop) {{")
                        linhas.append(f"{indent}    Click({x}, {y}, {btn_lp})")
                        linhas.append(f"{indent}    Sleep({interv})")
                        linhas.append(f"{indent}}}")
                    elif modo_lp == "janela":
                        w_lp = escapar_ahk_str(p.get("loopJanelaNome", ""))
                        to_lp = int(p.get("loopJanelaTimeout", 30)) * 1000
                        linhas.append(f"{indent}InicioLoop := A_TickCount")
                        linhas.append(f'{indent}while !WinExist("{w_lp}") {{')
                        if to_lp > 0:
                            linhas.append(f"{indent}    if (A_TickCount - InicioLoop > {to_lp})")
                            linhas.append(f"{indent}        break")
                        linhas.append(f"{indent}    Click({x}, {y}, {btn_lp})")
                        linhas.append(f"{indent}    Sleep({interv})")
                        linhas.append(f"{indent}}}")

            elif cat == "digitar":
                if sub == "texto_fixo":
                    txt = escapar_ahk_str(p.get("texto", ""))
                    linhas.append(f'{indent}SendText("{txt}")')
                elif sub == "coluna_tabela":
                    col = escapar_ahk_str(p.get("colunaTabela", ""))
                    if col:
                        linhas.append(f'{indent}if item.Has("{col}")')
                        linhas.append(f'{indent}    SendText(item["{col}"])')
                elif sub == "tecla":
                    seq_ahk = normalizar_send_ahk(p.get("tecla", "Enter"))
                    linhas.append(f'{indent}SendInput("{seq_ahk}")')

            elif cat == "colar":
                if sub == "clipboard":
                    linhas.append(f'{indent}SendInput("^v")')
                    linhas.append(f"{indent}Sleep(60)")
                elif sub == "texto_via_clipboard":
                    txt = escapar_ahk_str(p.get("texto", ""))
                    linhas.append(f'{indent}ColarTextoSeguro("{txt}")')
                elif sub == "coluna_via_clipboard":
                    cols = p.get("colunasTabela") or (
                        [p["colunaTabela"]] if p.get("colunaTabela") else []
                    )
                    tecla_sep = p.get("teclaEntreColunas", "")
                    sep_ahk = normalizar_send_ahk(tecla_sep) if tecla_sep else ""
                    for idx_c, col_raw in enumerate(cols):
                        col = escapar_ahk_str(col_raw)
                        if not col:
                            continue
                        linhas.append(f'{indent}if item.Has("{col}")')
                        linhas.append(f'{indent}    ColarTextoSeguro(item["{col}"])')
                        if sep_ahk and idx_c < len(cols) - 1:
                            linhas.append(f"{indent}Sleep(40)")
                            linhas.append(f'{indent}SendInput("{sep_ahk}")')
                            linhas.append(f"{indent}Sleep(40)")

            elif cat == "copiar":
                if sub == "tudo_e_copiar":
                    linhas.append(f'{indent}SendInput("^a")')
                    linhas.append(f"{indent}Sleep(40)")
                    linhas.append(f'{indent}SendInput("^c")')
                    linhas.append(f"{indent}Sleep(60)")
                else:
                    linhas.append(f'{indent}SendInput("^c")')
                    linhas.append(f"{indent}Sleep(60)")

            elif cat == "deletar":
                reps = max(1, int(p.get("repeticoes", 1)))
                if sub == "selecionar_tudo_apagar":
                    linhas.append(f'{indent}SendInput("^a")')
                    linhas.append(f"{indent}Sleep(30)")
                    linhas.append(f'{indent}SendInput("{{Backspace}}")')
                elif sub == "delete":
                    linhas.append(f'{indent}SendInput("{{Delete {reps}}}")')
                else:
                    linhas.append(f'{indent}SendInput("{{Backspace {reps}}}")')

            elif cat == "janela":
                w_nome = escapar_ahk_str(p.get("janelaNome", ""))
                if w_nome:
                    if sub == "esperar_abrir":
                        linhas.append(f'{indent}WinWait("{w_nome}")')
                    elif sub == "esperar_fechar":
                        linhas.append(f'{indent}WinWait("{w_nome}")')
                        linhas.append(f'{indent}WinWaitClose("{w_nome}")')
                    elif sub == "focar":
                        linhas.append(f'{indent}if WinExist("{w_nome}")')
                        linhas.append(f'{indent}    WinActivate("{w_nome}")')

            elif cat == "comando_vinculo":
                tipo_v = p.get("tipoVinculo", "direto")
                gatilho_v = p.get("gatilhoVinculo", "").strip()
                cmd_v = p.get("comandoVinculo", "").strip()
                if cmd_v:
                    if tipo_v == "janela" and gatilho_v:
                        w_v = escapar_ahk_str(gatilho_v)
                        linhas.append(f'{indent}if WinActive("{w_v}") {{')
                        linhas.append(f"{indent}    {cmd_v}")
                        linhas.append(f"{indent}}}")
                    elif tipo_v == "atalho" and gatilho_v:
                        hk_v = normalizar_hotkey_ahk(gatilho_v)
                        linhas.append(f'{indent}Hotkey("{hk_v}", (*) => ({cmd_v}))')
                    else:
                        linhas.append(f"{indent}{cmd_v}")

            esp_fechar = bool(p.get("esperarJanelaFechar"))
            win_fechar = escapar_ahk_str(p.get("janelaFecharNome", ""))
            to_fechar = int(p.get("janelaFecharTimeout") or 30)
            if esp_fechar and win_fechar:
                if to_fechar > 0:
                    linhas.append(f'{indent}WinWaitClose("{win_fechar}", , {to_fechar})')
                else:
                    linhas.append(f'{indent}WinWaitClose("{win_fechar}")')

            if p.get("aguardarBotao"):
                btn_usr = normalizar_hotkey_ahk(p.get("botaoUsuario", "Space"))
                linhas.append(f'{indent}KeyWait("{btn_usr}", "D")')
                linhas.append(f'{indent}KeyWait("{btn_usr}")')

            sleep_val = float(p.get("sleepValor") or 0)
            if sleep_val > 0:
                ms = int(sleep_val * 1000) if p.get("sleepUnidade") == "s" else int(sleep_val)
                linhas.append(f"{indent}Sleep({ms})")

        if tem_tabela:
            linhas.append("    }")

        linhas.append(
            f'    AtualizarStatus("CONCLUIDO", "{msg_finalizado}", "Todas as linhas concluídas", TotalItens, TotalItens, "Fim")'
        )
        linhas.append("}")

        codigo_final = "\n".join(linhas)
        return self._salvar_e_executar_ahk(pasta_destino, nome_limpo, codigo_final, modo)

    def _salvar_e_executar_ahk(self, pasta_destino, nome_limpo, codigo_final, modo):
        arquivo_ahk = os.path.join(pasta_destino, f"{nome_limpo}.ahk")
        try:
            with open(arquivo_ahk, "w", encoding="utf-8-sig") as f:
                f.write(codigo_final)

            if modo == "testar":
                if self._proc_teste and self._proc_teste.poll() is None:
                    self._proc_teste.terminate()
                os.startfile(arquivo_ahk)

            return {"ok": True, "pasta": arquivo_ahk, "codigo": codigo_final}
        except Exception as e:
            return {"ok": False, "erro": str(e)}


if __name__ == "__main__":
    if len(sys.argv) > 1:
        arg = sys.argv[1]
        if arg == "--winspy-ponto":
            executar_winspy_cli("ponto")
            sys.exit(0)
        elif arg == "--winspy-area":
            executar_winspy_cli("area")
            sys.exit(0)
        elif arg == "--winspy-janela":
            executar_winspy_cli("janela")
            sys.exit(0)

    api = AutoFlowAPI()
    html_path = os.path.abspath(os.path.join(BASE_DIR, "index.html"))
    window = webview.create_window(
        APP_WINDOW_TITLE,
        url=html_path,
        js_api=api,
        width=1280,
        height=800,
        min_size=(920, 620),
        maximized=True,
        fullscreen=False,
    )
    api.set_window(window)
    window.events.shown += api.ao_mostrar_janela
    window.events.closing += api.ao_tentar_fechar
    webview.start()