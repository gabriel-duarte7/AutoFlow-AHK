#Requires AutoHotkey v2.0
#SingleInstance Force
CoordMode("Mouse", "Screen")
CoordMode("Pixel", "Screen")
SetTitleMatchMode(2)
SetMouseDelay(25)
SetKeyDelay(25)

StatusFile := "C:\Users\D8059GD\Documents\AutoFlow AHK\autoflow_data\status_vivo.json"

AtualizarStatus(estado, geral, item, atual, total, passo) {
    global StatusFile
    json := '{"estado":"' EscaparJson(estado) '","geral":"' EscaparJson(geral) '","item":"' EscaparJson(item) '","atual":' atual ',"total":' total ',"passo":"' EscaparJson(passo) '"}'
    try {
        if FileExist(StatusFile)
            FileDelete(StatusFile)
        FileAppend(json, StatusFile, "UTF-8")
    }
}

EscaparJson(txt) {
    s := String(txt)
    s := StrReplace(s, "\", "\\")
    s := StrReplace(s, '"', '\"')
    s := StrReplace(s, "`n", " ")
    s := StrReplace(s, "`r", "")
    return s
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

F1::Pause(-1)
F3::ExitApp()

Insert:: {
    TotalItens := 1
    idx := 1
    item := Map()
    textoItem := "Processando linha {idx}"
    textoItem := StrReplace(textoItem, "{idx}", "1")
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#1 Clicar — duplo")
    Click(1123, 246, 2)
    KeyWait("Down", "D")
    KeyWait("Down")
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#2 Clicar — esquerdo")
    Click(1164, 430)
    Sleep(1500)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#3 Clicar — esquerdo")
    Click(503, 881)
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#4 Clicar — esquerdo")
    Click(508, 883)
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#5 Digitar — tecla")
    SendInput("{F10}")
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#6 Clicar — esquerdo")
    WinWait("Imprimindo (Remoto)", , 30)
    Click(495, 879)
    WinWaitClose("Imprimindo (Remoto)", , 30)
    Sleep(1000)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#7 Digitar — tecla")
    SendInput("{F12}")
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#8 Clicar — esquerdo")
    WinWait("Confirmação (Remoto)", , 30)
    Click(914, 549)
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#9 Clicar — loop")
    WinWait("Visualizando Impressão (Remoto)", , 30)
    InicioLoop := A_TickCount
    while !WinExist("Imprimir (Remoto)") {
        if (A_TickCount - InicioLoop > 30000)
            break
        Click(17, 36, "Left")
        Sleep(250)
    }
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#10 Clicar — esquerdo")
    Click(924, 310)
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#11 Clicar — esquerdo")
    Click(884, 329)
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#12 Clicar — esquerdo")
    WinWait("Imprimindo (Remoto)", , 30)
    Click(517, 37)
    WinWaitClose("Imprimindo (Remoto)", , 30)
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#13 Clicar — esquerdo")
    Click(1002, 547)
    Sleep(250)
    AtualizarStatus("EXECUTANDO", "Executando loop de automação...", textoItem, idx, TotalItens, "#14 Clicar — esquerdo")
    Click(1055, 430)
    Sleep(250)
    AtualizarStatus("CONCLUIDO", "Concluído! Todas as linhas foram finalizadas.", "Todas as linhas concluídas", TotalItens, TotalItens, "Fim")
}