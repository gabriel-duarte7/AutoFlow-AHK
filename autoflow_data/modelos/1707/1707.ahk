; ============================================================================
; Modelo gerado pelo AutoFlow AHK — 1707
; ============================================================================
#Requires AutoHotkey v2.0
#SingleInstance Force
CoordMode "Mouse", "Screen"
SetTitleMatchMode 2
SetMouseDelay 25
SetKeyDelay 25

global StatusFile := "C:\\Users\\D8059GD\\Documents\\AutoFlow AHK\\autoflow_data\\modelos\\1707\\status_live.json"
global ExibirHud := 1
global HudGui := 0, HudGeral := 0, HudItem := 0, HudCont := 0

IniciarHudMonitor() {
    global ExibirHud, HudGui, HudGeral, HudItem, HudCont
    if !ExibirHud
        return
    HudGui := Gui("+AlwaysOnTop -Caption +ToolWindow +Border", "Monitor AutoFlow")
    HudGui.BackColor := "32395E"
    HudGui.SetFont("s9 Bold c3BCC97", "Segoe UI")
    HudGui.AddText("w350", "1707")
    HudGui.SetFont("s9 Norm cFFFFFF", "Segoe UI")
    HudGeral := HudGui.AddText("w350", "Pronto! Pressione [Insert] para iniciar.")
    HudGui.SetFont("s9 Bold c3BCC97", "Segoe UI")
    HudItem := HudGui.AddText("w350", "Aguardando...")
    HudGui.SetFont("s8 Norm cCBD5E1", "Segoe UI")
    HudCont := HudGui.AddText("w350", "Status: Pronto")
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
AtualizarMonitor("PRONTO", "Pronto! Pressione [Insert] para iniciar.", "Aguardando gatilho [Insert]...", 0, 8, "—")

F3::ExitApp()

F1::Pause(-1)

global RegistrosTabela := [
    Map("98243", "158289"),
    Map("98243", "133282"),
    Map("98243", "92351"),
    Map("98243", "103351"),
    Map("98243", "91399"),
    Map("98243", "426"),
    Map("98243", "169669"),
    Map("98243", "156408"),
]

Insert:: {
    global RegistrosTabela
    totalItens := RegistrosTabela.Length
    for idx, linhaAtual in RegistrosTabela {
        linhaAtual["idx"] := String(idx)
        msgItemAtual := "Processando item " . (linhaAtual.Has("idx") ? linhaAtual["idx"] : "")
        AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "Iniciando linha " idx)
        ; --- Passo 1: Clicar — duplo ---
        AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "Clicar — duplo")
        Click(2265, 76, 2)
        Sleep(300)

        ; --- Passo 2: Colar — coluna via clipboard ---
        AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "Colar — coluna via clipboard")
        if linhaAtual.Has("") {
            A_Clipboard := linhaAtual[""]
            Sleep(60)
            Send("^v")
        }
        Sleep(250)

        ; --- Passo 3: DIGITAR — tecla ---
        AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "DIGITAR — tecla")
        Send("{F5}")
        Sleep(50)

        ; --- Passo 4: Clicar — loop ---
        AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "Clicar — loop")
        if !WinWait("Visualizando Impressão (Remoto)", , 30) {
            MsgBox("Janela não abriu no tempo limite: Visualizando Impressão (Remoto)", "AutoFlow", "Icon!")
            return
        }
        WinActivate("Visualizando Impressão (Remoto)")
        Sleep(120)
        tLim_4 := A_TickCount + 30000
        while !WinExist("Imprimir (Remoto)") {
            if (A_TickCount >= tLim_4)
                break
            Click(1941, 33)
            Sleep(250)
        }
        Sleep(250)

        ; --- Passo 5: CLICAR — esquerdo ---
        AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "CLICAR — esquerdo")
        if !WinWait("Imprimir (Remoto)", , 30) {
            MsgBox("Janela não abriu no tempo limite: Imprimir (Remoto)", "AutoFlow", "Icon!")
            return
        }
        WinActivate("Imprimir (Remoto)")
        Sleep(120)
        Click(2799, 308)
        Sleep(150)

        ; --- Passo 6: CLICAR — esquerdo ---
        AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "CLICAR — esquerdo")
        Click(2782, 327)
        Sleep(100)

        ; --- Passo 7: Clicar — esquerdo ---
        AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "Clicar — esquerdo")
        Click(2995, 657)
        Sleep(100)

        ; --- Passo 8: Clicar — esquerdo ---
        AtualizarMonitor("EXECUTANDO", "Executando loop de automação...", msgItemAtual, idx, totalItens, "Clicar — esquerdo")
        if !WinWait("Imprimindo (Remoto)", , 30) {
            MsgBox("Janela não abriu no tempo limite: Imprimindo (Remoto)", "AutoFlow", "Icon!")
            return
        }
        if !WinWaitClose("Imprimindo (Remoto)", , 30) {
            MsgBox("Janela não fechou no tempo limite: Imprimindo (Remoto)", "AutoFlow", "Icon!")
            return
        }
        Sleep(100)
        Click(2410, 34)
        Sleep(100)

    }
    AtualizarMonitor("CONCLUIDO", "Concluído! Todas as linhas foram finalizadas.", "Loop finalizado.", totalItens, totalItens, "Concluído")
}