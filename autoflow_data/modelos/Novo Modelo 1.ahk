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

AtualizarStatus("PRONTO", "Pronto! Pressione [Insert] para iniciar.", "Aguardando gatilho...", 0, 19, "Início")

F1::Pause(-1)
F3::ExitApp()

Insert:: {
    Registros := [
        Map("94661", "98456", "_linha_csv", "1"),
        Map("94661", "158269", "_linha_csv", "2"),
        Map("94661", "165327", "_linha_csv", "3"),
        Map("94661", "168906", "_linha_csv", "4"),
        Map("94661", "123161", "_linha_csv", "5"),
        Map("94661", "169844", "_linha_csv", "6"),
        Map("94661", "168924", "_linha_csv", "7"),
        Map("94661", "108157", "_linha_csv", "8"),
        Map("94661", "169990", "_linha_csv", "9"),
        Map("94661", "134383", "_linha_csv", "10"),
        Map("94661", "116385", "_linha_csv", "11"),
        Map("94661", "161937", "_linha_csv", "12"),
        Map("94661", "133696", "_linha_csv", "13"),
        Map("94661", "134306", "_linha_csv", "14"),
        Map("94661", "113848", "_linha_csv", "15"),
        Map("94661", "102330", "_linha_csv", "16"),
        Map("94661", "167593", "_linha_csv", "17"),
        Map("94661", "156408", "_linha_csv", "18"),
        Map("94661", "421", "_linha_csv", "19")
    ]
    TotalItens := Registros.Length
    for idx, item in Registros {
        linhaReal := item["_linha_csv"]
        textoItem := "Processando linha {idx} {94661}"
        textoItem := StrReplace(textoItem, "{idx}", linhaReal)
        for colNome, colVal in item {
            textoItem := StrReplace(textoItem, "{" colNome "}", colVal)
        }
    }
    AtualizarStatus("CONCLUIDO", "Concluído! Todas as linhas foram finalizadas.", "Todas as linhas concluídas", TotalItens, TotalItens, "Fim")
}