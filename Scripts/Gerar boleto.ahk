#Requires AutoHotkey v2.0
#SingleInstance Force
CoordMode("Mouse", "Screen")
CoordMode("Pixel", "Screen")
SetTitleMatchMode(2)
SetMouseDelay(25)
SetKeyDelay(25)

StatusFileVivo := "C:\Users\D8059GD\Documents\AutoFlow AHK\autoflow_data\status_vivo.json"
StatusFileLocal := "C:\Users\D8059GD\Documents\AutoFlow AHK\Scripts\Gerar boleto_status.json"
MonitorHtmlPath := "C:\Users\D8059GD\Documents\AutoFlow AHK\Scripts\Gerar boleto_monitor.html"
MonitorWinTitle := "Gerar boleto - Monitor"
global MonitorPID := 0

GravarArquivoJson(caminho, json) {
    try {
        if FileExist(caminho)
            FileDelete(caminho)
        FileAppend(json, caminho, "UTF-8")
    }
}

AtualizarStatus(estado, geral, item, atual, total, passo) {
    global StatusFileVivo, StatusFileLocal
    json := '{"estado":"' EscaparJson(estado) '","geral":"' EscaparJson(geral) '","item":"' EscaparJson(item) '","atual":' atual ',"total":' total ',"passo":"' EscaparJson(passo) '","script_aberto":true}'
    GravarArquivoJson(StatusFileVivo, json)
    GravarArquivoJson(StatusFileLocal, json)
}

EscaparJson(txt) {
    s := String(txt)
    s := StrReplace(s, "\", "\\")
    s := StrReplace(s, '"', '\"')
    s := StrReplace(s, "`n", " ")
    s := StrReplace(s, "`r", "")
    return s
}

AbrirMonitorHtml() {
    global MonitorHtmlPath, MonitorPID
    if !FileExist(MonitorHtmlPath)
        return
    url := "file:///" StrReplace(MonitorHtmlPath, "\", "/")
    w := 340, h := 215
    posX := A_ScreenWidth - w - 20
    posY := A_ScreenHeight - h - 60
    try {
        Run('msedge.exe --new-window --app="' url '" --window-size=' w ',' h ' --window-position=' posX ',' posY, , , &MonitorPID)
    } catch {
        try Run(MonitorHtmlPath)
    }
}

FecharMonitorHtml(*) {
    global StatusFileVivo, StatusFileLocal, MonitorPID, MonitorWinTitle
    jsonFechar := '{"estado":"FECHAR","script_aberto":false}'
    GravarArquivoJson(StatusFileVivo, jsonFechar)
    GravarArquivoJson(StatusFileLocal, jsonFechar)
    if (MonitorWinTitle != "" && WinExist(MonitorWinTitle))
        try WinClose(MonitorWinTitle)
    if (MonitorPID && ProcessExist(MonitorPID))
        try ProcessClose(MonitorPID)
}

ColarTextoSeguro(txt) {
    ClipSaved := ClipboardAll()
    A_Clipboard := ""
    A_Clipboard := String(txt)
    if !ClipWait(2) {
        A_Clipboard := ClipSaved
        ClipSaved := ""
        return
    }
    Sleep(35)
    SendInput("^v")
    Sleep(90)
    A_Clipboard := ClipSaved
    ClipSaved := ""
}

AtualizarStatus("PRONTO", "Pronto! Pressione [Insert] para iniciar.", "Aguardando gatilho...", 0, 1, "Início")
AbrirMonitorHtml()
OnExit(FecharMonitorHtml)

$F1::Pause(-1)
$F3:: {
    FecharMonitorHtml()
    ExitApp()
}

Insert:: {
    TotalItens := 0
    idx := 0
    item := Map()
    Loop {
        idx := A_Index
        textoBase := "Processando código {Codigo}"
        textoItem := (textoBase != "" ? textoBase . " • Ciclo #" . idx : "Ciclo #" . idx)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#1 Clicar — duplo")
        Click(1120, 247, 2)
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#2 Clicar — esquerdo")
        Click(1162, 431)
        KeyWait("Down", "D")
        KeyWait("Down")
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#3 Clicar — esquerdo")
        Click(493, 883)
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#4 Digitar — tecla")
        SendInput("{F10}")
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#5 Clicar — esquerdo")
        Click(495, 882)
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#6 Clicar — esquerdo")
        Click(0, 0)
        Sleep(500)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#7 Digitar — tecla")
        SendInput("{F12}")
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#8 Clicar — esquerdo")
        WinWait("Confirma��o (Remoto)", , 30)
        Click(918, 551)
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#9 Clicar — loop")
        InicioLoop := A_TickCount
        while !WinExist("Imprimir (Remoto)") {
            if (A_TickCount - InicioLoop > 30000)
                break
            Click(18, 38, "Left")
            Sleep(100)
        }
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#10 Clicar — esquerdo")
        Click(954, 311)
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#11 Clicar — esquerdo")
        Click(974, 329)
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#12 Clicar — esquerdo")
        Click(1078, 657)
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#13 Clicar — esquerdo")
        Click(519, 38)
        WinWaitClose("Imprimindo (Remoto)", , 30)
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#14 Clicar — esquerdo")
        Click(997, 548)
        Sleep(250)
        AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#15 Clicar — esquerdo")
        Click(1071, 429)
        Sleep(250)
    }
    AtualizarStatus("CONCLUIDO", "Concluído! Todas os boletos foram impressos.", "Todas as linhas concluídas", TotalItens, TotalItens, "Fim")
}