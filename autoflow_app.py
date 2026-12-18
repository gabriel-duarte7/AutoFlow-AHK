import ctypes
import ctypes.wintypes
import csv
import inspect
import io
import json
import os
import subprocess
import sys
import threading
import time
import tkinter as tk
import webview
from ctypes import wintypes
from monitor_generator import gerar_monitor_fluxo

try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    try:
        ctypes.windll.user32.SetProcessDPIAware()
    except Exception:
        pass

try:
    ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("AutoFlow.AHK.Studio")
except Exception:
    pass

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ICON_PATH = os.path.join(BASE_DIR, "icone.ico")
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

_USER32_CONFIGURADO = False
_ENUM_WINDOWS_PROC = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)


def _configurar_user32():
    global _USER32_CONFIGURADO
    if _USER32_CONFIGURADO:
        return ctypes.windll.user32
    user32 = ctypes.windll.user32
    user32.WindowFromPoint.argtypes = [wintypes.POINT]
    user32.WindowFromPoint.restype = wintypes.HWND
    user32.GetAncestor.argtypes = [wintypes.HWND, wintypes.UINT]
    user32.GetAncestor.restype = wintypes.HWND
    user32.GetWindowTextLengthW.argtypes = [wintypes.HWND]
    user32.GetWindowTextLengthW.restype = ctypes.c_int
    user32.GetWindowTextW.argtypes = [wintypes.HWND, wintypes.LPWSTR, ctypes.c_int]
    user32.GetWindowTextW.restype = ctypes.c_int
    user32.IsWindowVisible.argtypes = [wintypes.HWND]
    user32.IsWindowVisible.restype = wintypes.BOOL
    user32.EnumWindows.argtypes = [_ENUM_WINDOWS_PROC, wintypes.LPARAM]
    user32.EnumWindows.restype = wintypes.BOOL
    user32.FindWindowW.argtypes = [wintypes.LPCWSTR, wintypes.LPCWSTR]
    user32.FindWindowW.restype = wintypes.HWND
    user32.ShowWindow.argtypes = [wintypes.HWND, ctypes.c_int]
    user32.ShowWindow.restype = wintypes.BOOL
    user32.SetForegroundWindow.argtypes = [wintypes.HWND]
    user32.SetForegroundWindow.restype = wintypes.BOOL
    user32.BringWindowToTop.argtypes = [wintypes.HWND]
    user32.BringWindowToTop.restype = wintypes.BOOL
    user32.GetParent.argtypes = [wintypes.HWND]
    user32.GetParent.restype = wintypes.HWND
    user32.SetWindowPos.argtypes = [
        wintypes.HWND,
        wintypes.HWND,
        ctypes.c_int,
        ctypes.c_int,
        ctypes.c_int,
        ctypes.c_int,
        wintypes.UINT,
    ]
    user32.SetWindowPos.restype = wintypes.BOOL
    user32.LoadImageW.argtypes = [
        ctypes.c_void_p,
        ctypes.c_wchar_p,
        ctypes.c_uint,
        ctypes.c_int,
        ctypes.c_int,
        ctypes.c_uint,
    ]
    user32.LoadImageW.restype = ctypes.c_void_p
    user32.SendMessageW.argtypes = [
        wintypes.HWND,
        ctypes.c_uint,
        ctypes.c_size_t,
        ctypes.c_void_p,
    ]
    user32.SendMessageW.restype = ctypes.c_ssize_t
    _USER32_CONFIGURADO = True
    return user32


def _to_int(valor, padrao: int) -> int:
    if valor is None or (isinstance(valor, str) and not valor.strip()):
        return padrao
    try:
        return int(float(valor))
    except (ValueError, TypeError):
        return padrao


def _to_float(valor, padrao: float) -> float:
    if valor is None or (isinstance(valor, str) and not valor.strip()):
        return padrao
    try:
        return float(valor)
    except (ValueError, TypeError):
        return padrao


def _separar_teclas(tecla_str: str):
    if not tecla_str:
        return []
    s = str(tecla_str).strip()
    if not s:
        return []
    if s == "+":
        return ["+"]
    if " + " in s:
        return [p.strip() for p in s.split(" + ") if p.strip()]
    partes = [p.strip() for p in s.split("+") if p.strip()]
    if s.endswith("+") and (not partes or partes[-1].upper() in ("CTRL", "ALT", "SHIFT")):
        partes.append("+")
    return partes


def detectar_alvo_no_ponto(x, y):
    info = {"elemento": "", "tipo": "", "janela": ""}

    # 1) Opcional: nome do botão/campo via UI Automation (se instalado)
    co_init_hr = None
    try:
        ctypes.windll.ole32.CoInitialize.argtypes = [ctypes.c_void_p]
        ctypes.windll.ole32.CoInitialize.restype = ctypes.c_long
        co_init_hr = ctypes.windll.ole32.CoInitialize(None)
        import uiautomation as auto
        ctrl = auto.ControlFromPoint(int(x), int(y))
        if ctrl:
            info["elemento"] = (ctrl.Name or "").strip()
            info["tipo"] = (ctrl.ControlTypeName or "").replace("Control", "").strip()
    except Exception:
        pass
    finally:
        if co_init_hr in (0, 1):
            try:
                ctypes.windll.ole32.CoUninitialize()
            except Exception:
                pass

    # 2) Fallback nativo do Windows: título da janela sob o cursor
    try:
        user32 = _configurar_user32()
        hwnd = user32.WindowFromPoint(wintypes.POINT(int(x), int(y)))
        if hwnd:
            root = user32.GetAncestor(hwnd, 2)  # GA_ROOT = 2
            alvo = root or hwnd
            tam = user32.GetWindowTextLengthW(alvo)
            if tam > 0:
                buf = ctypes.create_unicode_buffer(tam + 1)
                user32.GetWindowTextW(alvo, buf, tam + 1)
                info["janela"] = buf.value.strip()
    except Exception:
        pass

    return info


def normalizar_hotkey_ahk(tecla_str: str) -> str:
    partes = _separar_teclas(tecla_str)
    if not partes:
        return "Insert"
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
    partes = _separar_teclas(tecla_str)
    if not partes:
        return "{Enter}"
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


def extrair_tecla_unica_ahk(tecla_str: str) -> str:
    partes = _separar_teclas(tecla_str)
    if not partes:
        return "Space"
    principal = ""
    ultimo_mod = ""
    for p in partes:
        up = p.upper()
        if up in ("CTRL", "ALT", "SHIFT"):
            ultimo_mod = up.capitalize()
        else:
            principal = MAPA_TECLAS_AHK.get(up, p.lower() if len(p) == 1 else p)
    return principal or ultimo_mod or "Space"


def escapar_ahk_str(texto: str) -> str:
    if texto is None:
        return ""
    s = str(texto)
    s = s.replace("`", "``")
    s = s.replace('"', '`"')
    s = s.replace("\r\n", "`n").replace("\n", "`n").replace("\r", "")
    return s


def obter_titulo_janela_no_ponto(x: int, y: int) -> str:
    user32 = _configurar_user32()
    pt = wintypes.POINT(int(x), int(y))
    hwnd = user32.WindowFromPoint(pt)
    if not hwnd:
        return ""
    root_hwnd = user32.GetAncestor(hwnd, 2)
    if root_hwnd:
        hwnd = root_hwnd
    length = user32.GetWindowTextLengthW(hwnd)
    if length <= 0:
        return ""
    buff = ctypes.create_unicode_buffer(length + 1)
    user32.GetWindowTextW(hwnd, buff, length + 1)
    return buff.value.strip()


def listar_janelas_abertas():
    janelas = []
    user32 = _configurar_user32()

    def foreach_window(hwnd, lParam):
        if user32.IsWindowVisible(hwnd):
            length = user32.GetWindowTextLengthW(hwnd)
            if length > 0:
                buff = ctypes.create_unicode_buffer(length + 1)
                user32.GetWindowTextW(hwnd, buff, length + 1)
                titulo = buff.value.strip()
                if titulo and titulo not in ("Program Manager", "AutoFlow AHK", APP_WINDOW_TITLE):
                    janelas.append({"titulo": titulo})
        return True

    user32.EnumWindows(_ENUM_WINDOWS_PROC(foreach_window), 0)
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

    linhas_amostra = [l for l in conteudo.splitlines() if l.strip()][:10]
    if not linhas_amostra:
        return [], []

    amostra = "\n".join(linhas_amostra)
    if amostra.count(";") >= amostra.count(",") and amostra.count(";") >= amostra.count("\t"):
        delimitador = ";"
    elif amostra.count("\t") > amostra.count(","):
        delimitador = "\t"
    else:
        delimitador = ","

    reader = csv.reader(io.StringIO(conteudo, newline=""), delimiter=delimitador)
    todas = [row for row in reader if any(cell.strip() for cell in row)]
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
        item = {}
        for i, col in enumerate(colunas):
            item[col] = row[i].strip() if i < len(row) else ""
        registros.append(item)

    return colunas, registros


def _ativar_overlay_winspy(root, x: int, y: int, w: int, h: int):
    root.update_idletasks()
    try:
        user32 = _configurar_user32()
        hwnd = user32.GetParent(root.winfo_id()) or root.winfo_id()
        user32.SetWindowPos(hwnd, wintypes.HWND(-1), int(x), int(y), int(w), int(h), 0x0040)
        user32.SetForegroundWindow(hwnd)
    except Exception:
        pass
    try:
        root.lift()
        root.focus_force()
    except Exception:
        pass


def executar_winspy_cli(modo: str):
    """Executa o WinSpy na thread principal de um subprocesso dedicado."""
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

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
            x, y = int(ev.x_root), int(ev.y_root)
            resultado["ok"] = True
            resultado["x"] = x
            resultado["y"] = y
            root.withdraw()
            hud.withdraw()
            root.update()
            time.sleep(0.10)
            alvo = detectar_alvo_no_ponto(x, y)
            resultado["elemento"] = alvo.get("elemento", "")
            resultado["janela"] = alvo.get("janela", "")
            root.destroy()

        root.bind("<Motion>", on_motion)
        root.bind("<ButtonPress-1>", on_click)
        root.bind("<Escape>", lambda e: root.destroy())
        hud.bind("<Escape>", lambda e: root.destroy())
        _ativar_overlay_winspy(root, vx, vy, vw, vh)
        hud.lift()
        root.mainloop()
        print(json.dumps(resultado, ensure_ascii=True))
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
            x1, y1 = drag_state["x1"], drag_state["y1"]
            resultado["ok"] = True
            resultado["x"] = x1
            resultado["y"] = y1
            resultado["x2"] = int(ev.x_root)
            resultado["y2"] = int(ev.y_root)
            root.withdraw()
            hud.withdraw()
            root.update()
            time.sleep(0.10)
            alvo = detectar_alvo_no_ponto(x1, y1)
            resultado["elemento"] = alvo.get("elemento", "")
            resultado["janela"] = alvo.get("janela", "")
            root.destroy()

        canvas.bind("<ButtonPress-1>", on_press)
        canvas.bind("<Motion>", on_drag)
        canvas.bind("<ButtonRelease-1>", on_release)
        root.bind("<Escape>", lambda e: root.destroy())
        hud.bind("<Escape>", lambda e: root.destroy())
        _ativar_overlay_winspy(root, vx, vy, vw, vh)
        hud.lift()
        root.mainloop()
        print(json.dumps(resultado, ensure_ascii=True))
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
            hud.lift()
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
        hud.lift()
        root.mainloop()
        print(json.dumps(resultado, ensure_ascii=True))


class AutoFlowAPI:
    def __init__(self):
        self._proc_teste = None
        self._window = None
        self._has_unsaved_changes = False
        self._force_close = False

    def set_window(self, window):
        self._window = window

    def _aplicar_icone_janela(self, hwnd=None):
        if not os.path.exists(ICON_PATH):
            return
        try:
            if self._window is not None and getattr(self._window, "native", None) is not None:
                import System.Drawing
                self._window.native.Icon = System.Drawing.Icon(ICON_PATH)
        except Exception:
            pass
        try:
            user32 = _configurar_user32()
            if not hwnd:
                hwnd = user32.FindWindowW(None, APP_WINDOW_TITLE)
            if hwnd:
                hicon_big = user32.LoadImageW(None, ICON_PATH, 1, 32, 32, 0x0010)
                hicon_small = user32.LoadImageW(None, ICON_PATH, 1, 16, 16, 0x0010)
                if hicon_big:
                    user32.SendMessageW(hwnd, 0x0080, 1, hicon_big)
                if hicon_small:
                    user32.SendMessageW(hwnd, 0x0080, 0, hicon_small)
        except Exception:
            pass

    def ao_mostrar_janela(self):
        if self._window is not None:
            try:
                self._window.maximize()
            except Exception:
                pass
        try:
            user32 = _configurar_user32()
            hwnd = user32.FindWindowW(None, APP_WINDOW_TITLE)
            if hwnd:
                self._aplicar_icone_janela(hwnd)
                user32.ShowWindow(hwnd, 3)  # SW_MAXIMIZE
        except Exception:
            pass

    def _minimizar_para_captura(self):
        try:
            user32 = _configurar_user32()
            hwnd = user32.FindWindowW(None, APP_WINDOW_TITLE)
            if hwnd:
                user32.ShowWindow(hwnd, 6)  # SW_MINIMIZE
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
            user32 = _configurar_user32()
            hwnd = user32.FindWindowW(None, APP_WINDOW_TITLE)
            if hwnd:
                self._aplicar_icone_janela(hwnd)
                user32.ShowWindow(hwnd, 3)  # SW_MAXIMIZE
                user32.SetForegroundWindow(hwnd)
                user32.BringWindowToTop(hwnd)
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
                with open(ESTADO_PATH, "r", encoding="utf-8-sig") as f:
                    salvo = json.load(f)
                if isinstance(salvo, dict):
                    if isinstance(salvo.get("appSettings"), dict):
                        dados["appSettings"].update(salvo.pop("appSettings"))
                    elif "appSettings" in salvo:
                        salvo.pop("appSettings")
                    dados.update(salvo)
            except Exception:
                pass

        if not dados["appSettings"].get("pastaScripts"):
            dados["appSettings"]["pastaScripts"] = DEFAULT_SCRIPTS_DIR

        try:
            os.makedirs(dados["appSettings"]["pastaScripts"], exist_ok=True)
        except OSError:
            dados["appSettings"]["pastaScripts"] = DEFAULT_SCRIPTS_DIR
            os.makedirs(DEFAULT_SCRIPTS_DIR, exist_ok=True)

        dados["janelas"] = listar_janelas_abertas()
        dados["pastaScriptsPadrao"] = DEFAULT_SCRIPTS_DIR
        self._has_unsaved_changes = False
        return dados

    def salvar_estado(self, payload):
        try:
            pasta_scripts = (payload.get("appSettings") or {}).get("pastaScripts") or DEFAULT_SCRIPTS_DIR
            try:
                os.makedirs(pasta_scripts, exist_ok=True)
            except OSError:
                pass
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
            with open(STATUS_VIVO_PATH, "r", encoding="utf-8-sig") as f:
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
            env = os.environ.copy()
            env["PYTHONIOENCODING"] = "utf-8"
            cmd = (
                [sys.executable, flag]
                if getattr(sys, "frozen", False)
                else [sys.executable, os.path.abspath(__file__), flag]
            )
            proc = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                env=env,
                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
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
        mouse_delay = max(0, _to_int(app_settings.get("mouseDelayMs"), 25))
        key_delay = max(0, _to_int(app_settings.get("keyDelayMs"), 25))

        pasta_destino, nome_limpo, caminho_html, caminho_status_local = self._gerar_arquivos_monitor_fluxo(
            fluxo, app_settings
        )

        raw_inicio = (fluxo.get("gatilhoGlobal") or "Insert").strip()
        raw_pause = (fluxo.get("gatilhoPause") or "").strip()
        raw_exit = (fluxo.get("gatilhoExit") or "").strip()

        hk_inicio = normalizar_hotkey_ahk(raw_inicio)
        hk_pause = normalizar_hotkey_ahk(raw_pause) if raw_pause else ""
        hk_exit = normalizar_hotkey_ahk(raw_exit) if raw_exit else ""

        if modo == "testar" and not hk_exit:
            return {"ok": False, "erro": "Selecione uma tecla para Encerrar antes de testar o script."}

        linha_inicial = max(1, _to_int(fluxo.get("linhaInicial"), 1))
        loop_continuo = bool(fluxo.get("loopContinuo", True))
        registros_all = registros or []
        registros_ativos = registros_all[linha_inicial - 1 :] if registros_all else []
        if registros_ativos and not loop_continuo:
            registros_ativos = registros_ativos[:1]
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
        monitor_win_title = escapar_ahk_str(f"{fluxo.get('nome', 'Automação')} - Monitor")

        total_inicial = len(registros_ativos) if tem_tabela else (0 if loop_continuo else 1)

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
            f'MonitorWinTitle := "{monitor_win_title}"',
            "global MonitorPID := 0",
            "",
            "GravarArquivoJson(caminho, json) {",
            "    try {",
            '        tmp := caminho ".tmp"',
            "        if FileExist(tmp)",
            "            FileDelete(tmp)",
            '        FileAppend(json, tmp, "UTF-8-RAW")',
            "        FileMove(tmp, caminho, 1)",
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
            '    s := StrReplace(s, "`t", " ")',
            "    return s",
            "}",
            "",
            "AbrirMonitorHtml() {",
            "    global MonitorHtmlPath, MonitorPID",
            '    if !FileExist(MonitorHtmlPath)',
            "        return",
            '    url := StrReplace(MonitorHtmlPath, "\\", "/")',
            '    url := StrReplace(url, "%", "%25")',
            '    url := StrReplace(url, "#", "%23")',
            '    url := StrReplace(url, " ", "%20")',
            '    url := "file:///" url',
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
            '        Run(\'msedge.exe --new-window --app="\' url \'" --window-size=\' w \',\' h \' --window-position=\' posX \',\' posY, , , &MonitorPID)',
            "    } catch {",
            "        try Run(MonitorHtmlPath)",
            "    }",
            "}",
            "",
            "FecharMonitorHtml(*) {",
            "    global StatusFileVivo, StatusFileLocal, MonitorPID, MonitorWinTitle",
            '    jsonFechar := \'{"estado":"FECHAR","script_aberto":false}\'',
            "    GravarArquivoJson(StatusFileVivo, jsonFechar)",
            "    GravarArquivoJson(StatusFileLocal, jsonFechar)",
            '    if (MonitorWinTitle != "" && WinExist(MonitorWinTitle))',
            "        try WinClose(MonitorWinTitle)",
            "    if (MonitorPID && ProcessExist(MonitorPID))",
            "        try ProcessClose(MonitorPID)",
            "}",
            "",
            "ColarTextoSeguro(txt) {",
            "    txt := String(txt)",
            '    if (txt = "")',
            "        return",
            "    ClipSaved := ClipboardAll()",
            '    A_Clipboard := ""',
            "    A_Clipboard := txt",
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
            f'AtualizarStatus("PRONTO", "{msg_pronto}", "Aguardando gatilho...", 0, {total_inicial}, "Início")',
        ])

        if exibir_hud and ciclo_vida != "disabled":
            linhas.append("AbrirMonitorHtml()")
        if ciclo_vida == "auto-script":
            linhas.append("OnExit(FecharMonitorHtml)")

        linhas.append("")

        if hk_pause:
            linhas.append(f"${hk_pause}::Pause(-1)")
        if hk_exit:
            linhas.extend([
                f"${hk_exit}:: {{",
                "    FecharMonitorHtml()",
                "    ExitApp()",
                "}",
            ])
        if hk_pause or hk_exit:
            linhas.append("")

        linhas.append(f"${hk_inicio}:: {{")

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
        elif loop_continuo:
            linhas.append("    TotalItens := 0")
            linhas.append("    idx := 0")
            linhas.append("    item := Map()")
            linhas.append("    Loop {")
            linhas.append("        idx := A_Index")
            linhas.append(f'        textoBase := "{msg_loop_item}"')
            linhas.append('        textoItem := (textoBase != "" ? textoBase . " • Ciclo #" . idx : "Ciclo #" . idx)')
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
            raw_to_abrir = p.get("janelaAbrirTimeout")
            if raw_to_abrir is None or (isinstance(raw_to_abrir, str) and not raw_to_abrir.strip()):
                raw_to_abrir = p.get("janelaTimeout")
            to_abrir = max(0, _to_int(raw_to_abrir, 30))
            if esp_abrir and win_abrir:
                if to_abrir > 0:
                    linhas.append(f'{indent}WinWait("{win_abrir}", , {to_abrir})')
                else:
                    linhas.append(f'{indent}WinWait("{win_abrir}")')

            cat = p.get("categoria", "")
            sub = p.get("subtipo", "")

            if cat == "clicar":
                x, y = _to_int(p.get("x"), 0), _to_int(p.get("y"), 0)
                if sub == "esquerdo":
                    linhas.append(f'{indent}Click({x}, {y})')
                elif sub == "direito":
                    linhas.append(f'{indent}Click({x}, {y}, "Right")')
                elif sub == "duplo":
                    linhas.append(f'{indent}Click({x}, {y}, 2)')
                elif sub == "arrastar":
                    x2, y2 = _to_int(p.get("x2"), 0), _to_int(p.get("y2"), 0)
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
                    interv = max(1, _to_int(p.get("loopIntervaloMs"), 100))
                    modo_lp = p.get("loopModo", "cliques")
                    if modo_lp == "cliques":
                        qtd = max(1, _to_int(p.get("loopQtdCliques"), 10))
                        linhas.append(f"{indent}Loop {qtd} {{")
                        linhas.append(f"{indent}    Click({x}, {y}, {btn_lp})")
                        linhas.append(f"{indent}    Sleep({interv})")
                        linhas.append(f"{indent}}}")
                    elif modo_lp == "tempo":
                        t_val = max(0.0, _to_float(p.get("loopTempoValor"), 5.0))
                        t_ms = int(t_val * 1000) if p.get("loopTempoUnidade") == "s" else int(t_val)
                        linhas.append(f"{indent}FimLoop := A_TickCount + {t_ms}")
                        linhas.append(f"{indent}while (A_TickCount < FimLoop) {{")
                        linhas.append(f"{indent}    Click({x}, {y}, {btn_lp})")
                        linhas.append(f"{indent}    Sleep({interv})")
                        linhas.append(f"{indent}}}")
                    elif modo_lp == "janela":
                        w_lp = escapar_ahk_str(p.get("loopJanelaNome", ""))
                        to_lp = max(0, _to_int(p.get("loopJanelaTimeout"), 30)) * 1000
                        if w_lp:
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
                    seq_ahk = escapar_ahk_str(normalizar_send_ahk(p.get("tecla", "Enter")))
                    linhas.append(f'{indent}SendInput("{seq_ahk}")')

            elif cat == "colar":
                if sub == "clipboard":
                    linhas.append(f'{indent}SendInput("^v")')
                    linhas.append(f"{indent}Sleep(60)")
                elif sub == "texto_via_clipboard":
                    txt = escapar_ahk_str(p.get("texto", ""))
                    linhas.append(f'{indent}ColarTextoSeguro("{txt}")')
                elif sub == "coluna_via_clipboard":
                    cols_raw = p.get("colunasTabela") or []
                    cols = [c for c in cols_raw if str(c).strip()]
                    if not cols and p.get("colunaTabela") and str(p["colunaTabela"]).strip():
                        cols = [p["colunaTabela"]]
                    tecla_sep = p.get("teclaEntreColunas", "")
                    sep_ahk = escapar_ahk_str(normalizar_send_ahk(tecla_sep)) if tecla_sep else ""
                    for idx_c, col_raw in enumerate(cols):
                        col = escapar_ahk_str(col_raw)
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
                reps = max(1, _to_int(p.get("repeticoes"), 1))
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
                gatilho_v = (p.get("gatilhoVinculo") or "").strip()
                cmd_v = (p.get("comandoVinculo") or "").strip()
                if cmd_v:
                    if tipo_v == "janela" and gatilho_v:
                        w_v = escapar_ahk_str(gatilho_v)
                        linhas.append(f'{indent}if WinActive("{w_v}") {{')
                        linhas.append(f"{indent}    {cmd_v}")
                        linhas.append(f"{indent}}}")
                    elif tipo_v == "atalho" and gatilho_v:
                        hk_v = escapar_ahk_str(normalizar_hotkey_ahk(gatilho_v))
                        linhas.append(f'{indent}Hotkey("{hk_v}", (*) => ({cmd_v}))')
                    else:
                        linhas.append(f"{indent}{cmd_v}")

            esp_fechar = bool(p.get("esperarJanelaFechar"))
            win_fechar = escapar_ahk_str(p.get("janelaFecharNome", ""))
            to_fechar = max(0, _to_int(p.get("janelaFecharTimeout"), 30))
            if esp_fechar and win_fechar:
                if to_fechar > 0:
                    linhas.append(f'{indent}WinWaitClose("{win_fechar}", , {to_fechar})')
                else:
                    linhas.append(f'{indent}WinWaitClose("{win_fechar}")')

            if p.get("aguardarBotao"):
                btn_usr = escapar_ahk_str(extrair_tecla_unica_ahk(p.get("botaoUsuario", "Space")))
                linhas.append(f'{indent}KeyWait("{btn_usr}", "D")')
                linhas.append(f'{indent}KeyWait("{btn_usr}")')

            sleep_val = _to_float(p.get("sleepValor"), 0.0)
            if sleep_val > 0:
                ms = int(sleep_val * 1000) if p.get("sleepUnidade") == "s" else int(sleep_val)
                if ms > 0:
                    linhas.append(f"{indent}Sleep({ms})")

        if tem_tabela or loop_continuo:
            linhas.append("    }")

        msg_item_fim = "Todas as linhas concluídas" if tem_tabela else "Execução concluída"
        linhas.append(
            f'    AtualizarStatus("CONCLUIDO", "{msg_finalizado}", "{msg_item_fim}", TotalItens, TotalItens, "Fim")'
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

    webview_cache_dir = os.path.join(DATA_DIR, "webview_cache")
    os.makedirs(webview_cache_dir, exist_ok=True)

    start_kwargs = {}
    sig_params = inspect.signature(webview.start).parameters
    if "private_mode" in sig_params:
        start_kwargs["private_mode"] = False
    if "storage_path" in sig_params:
        start_kwargs["storage_path"] = webview_cache_dir

    webview.start(**start_kwargs)