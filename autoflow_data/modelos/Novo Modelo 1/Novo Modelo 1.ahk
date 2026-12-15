; ============================================================================
; Modelo gerado pelo AutoFlow AHK — Novo Modelo 1
; ============================================================================
#Requires AutoHotkey v2.0
#SingleInstance Force
CoordMode "Mouse", "Screen"
SetMouseDelay 25
SetKeyDelay 25

global StatusFile := "C:\\Users\\D8059GD\\Documents\\AutoFlow AHK\\autoflow_data\\modelos\\Novo Modelo 1\\status_live.json"
global ExibirHud := 1
global HudGui := 0, HudGeral := 0, HudItem := 0, HudCont := 0

IniciarHudMonitor() {
    global ExibirHud, HudGui, HudGeral, HudItem, HudCont
    if !ExibirHud
        return
    HudGui := Gui("+AlwaysOnTop -Caption +ToolWindow +Border", "Monitor AutoFlow")
    HudGui.BackColor := "F4F7FC"
    HudGui.SetFont("s9 Bold c1E3A8A", "Segoe UI")
    HudGui.AddText("w360", "Novo Modelo 1")
    HudGui.SetFont("s9 Norm c111827", "Segoe UI")
    HudGeral := HudGui.AddText("w360", "Pronto! Pressione [Insert] para iniciar.")
    HudGui.SetFont("s9 Bold c1D4ED8", "Consolas")
    HudItem := HudGui.AddText("w360", "Aguardando...")
    HudGui.SetFont("s8 Norm c475569", "Segoe UI")
    HudCont := HudGui.AddText("w360", "Status: Pronto")
    HudGui.Show("x20 y20 AutoSize NoActivate")
}

AtualizarMonitor(estado, geral, item, atual, total, passoNome) {
    global StatusFile, ExibirHud, HudGeral, HudItem, HudCont
    if ExibirHud && IsObject(HudGeral) {
        try {
            HudGeral.Text := geral
            HudItem.Text := item
            HudCont.Text := "Estado: " estado " | " atual "/" total " | " passoNome
        }
    }
    try {
        gEsc := StrReplace(StrReplace(geral, "\", "\\"), '"', '\"')
        iEsc := StrReplace(StrReplace(item, "\", "\\"), '"', '\"')
        pEsc := StrReplace(StrReplace(passoNome, "\", "\\"), '"', '\"')
        json := '{"estado":"' estado '","geral":"' gEsc '","item":"' iEsc '","atual":' atual ',"total":' total ',"passo":"' pEsc '"}'
        if FileExist(StatusFile)
            FileDelete(StatusFile)
        FileAppend(json, StatusFile, "UTF-8-RAW")
    }
}

AguardarBotaoUsuario(tecla, mensagem) {
    ToolTip("PAUSADO: " mensagem " — Pressione [" tecla "] para continuar...")
    KeyWait(tecla, "D")
    KeyWait(tecla)
    ToolTip()
}

IniciarHudMonitor()
AtualizarMonitor("PRONTO", "Pronto! Pressione [Insert] para iniciar.", "Aguardando gatilho [Insert]...", 0, 0, "—")

End::ExitApp()

Insert:: {
    linhaAtual := Map()
    idx := 1, totalItens := 1
    msgItemAtual := "Processando item " . (linhaAtual.Has("idx") ? linhaAtual["idx"] : "")
    AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, 1, 1, "Iniciando")
    ; --- Passo 1: CLICAR — esquerdo ---
    AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "CLICAR — esquerdo")
    Click(2363, 174)
    Sleep(250)

    ; --- Passo 2: COLAR — clipboard ---
    AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "COLAR — clipboard")
    Send("^v")
    Sleep(250)

    AtualizarMonitor("CONCLUIDO", "Concluído! Todas as linhas foram finalizadas.", "Loop finalizado.", totalItens, totalItens, "Concluído")
}