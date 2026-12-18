# AutoFlow AHK

Fábrica visual de modelos de automação para Windows que gera scripts **AutoHotkey v2.0** a partir de blocos configuráveis, com suporte a planilhas CSV/TXT, captura de coordenadas/janelas via **WinSpy** integrado e **monitor HTML flutuante** em tempo real.

## Funcionalidades

- **Editor visual por abas:** crie e gerencie vários fluxos independentes na mesma interface (`autoflow_app.py` + `pywebview`), com temas **Claro** e **Escuro** e tutorial guiado na primeira abertura.
- **7 categorias de blocos de ação:**
  - **Clicar:** clique esquerdo, direito, duplo, arrastar e loop de cliques (por quantidade, por tempo ou até uma janela existir).
  - **Digitar:** texto fixo, coluna de CSV/TXT ou tecla/atalho.
  - **Colar:** área de transferência (`Ctrl+V`), texto seguro via clipboard (preservando o conteúdo anterior) ou múltiplas colunas CSV com tecla separadora.
  - **Copiar:** `Ctrl+C` ou `Ctrl+A` + `Ctrl+C`.
  - **Deletar:** `Backspace`, `Delete` ou selecionar tudo e apagar.
  - **Janela:** esperar abrir, esperar fechar ou focar janela.
  - **Comando / Vínculo:** código AHK v2 direto, condicionado a `WinActive` ou vinculado a atalho (`Hotkey`).
- **Integração com CSV e TXT:** detecção automática de delimitador (`;`, `,` ou `TAB`) e codificação (`UTF-8`, `CP1252`, `Latin-1`), seleção de linha inicial e opção de loop contínuo ou execução única.
- **WinSpy integrado:** overlay em subprocesso dedicado (`tkinter`) para capturar ponto `(X, Y)`, área (início → fim) e título da janela alvo, com detecção opcional de botão/campo via UI Automation (`uiautomation`).
- **Controles de execução por passo:** `WinWait` antes da ação, `WinWaitClose` depois, pausa aguardando tecla do usuário (`KeyWait`) e `Sleep` configurável.
- **Atalhos globais configuráveis:** teclas de Início (padrão `Insert`), Pausa (`Pause`) e Encerrar (`ExitApp`).
- **Monitor HTML flutuante:** gerado automaticamente (`monitor_generator.py`) ao lado do script `.ahk`, exibindo status, item atual e progresso (`atual / total`) em janela compacta via Microsoft Edge `--app` (com fallback para o navegador padrão). Fecha automaticamente junto com o script quando configurado.

## Pré-requisitos

- **Windows 10 ou Windows 11**
- **Python 3.8+** (com `tkinter`, já incluído no instalador oficial do Windows)
- **AutoHotkey v2.0** (para testar e executar os scripts `.ahk` gerados)
- **Microsoft Edge WebView2 Runtime** (necessário para a janela do `pywebview`)
- **Bibliotecas Python:**
  - `pywebview` (obrigatória; instala `pythonnet` no Windows)
  - `uiautomation` (opcional; permite identificar o nome e o tipo do controle sob o cursor no WinSpy)

## Instalação rápida (automática)

1. Baixe ou clone este repositório.
2. Execute **`instalar_dependencias.bat`** com dois cliques.
3. O instalador verificará e configurará automaticamente:
   - Python 3 (via `winget`, se não estiver instalado);
   - `pywebview` (obrigatório) e `uiautomation` (opcional) via `pip`;
   - Microsoft Edge WebView2 Runtime (via `winget`, se ausente);
   - AutoHotkey v2.0 (via `winget`, se ausente);
   - Validação final de todos os componentes.

> Caso o computador não tenha `winget` ou possua bloqueio de rede/proxy, o próprio script indicará os links oficiais para instalação manual ([Python](https://www.python.org/downloads/), [WebView2 Runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) e [AutoHotkey v2](https://www.autohotkey.com/v2/)).

### Instalação manual (alternativa)

```bash
pip install pywebview
pip install uiautomation   # opcional (nome/tipo do controle no WinSpy)
```

## Como executar

Na pasta do projeto:

```bash
python autoflow_app.py
```

### Modos CLI do WinSpy (uso interno)

O próprio `autoflow_app.py` também aciona o WinSpy em processo separado com as flags:

```bash
python autoflow_app.py --winspy-ponto
python autoflow_app.py --winspy-area
python autoflow_app.py --winspy-janela
```

## Estrutura do projeto

```text
AutoFlow-AHK/
├── autoflow_app.py           # Backend Python, gerador AHK v2, WinSpy e API do pywebview
├── monitor_generator.py      # Gerador do monitor HTML flutuante de status
├── index.html                # Interface visual principal
├── onboarding_tutorial.js    # Modal de boas-vindas e tour guiado em 5 passos
├── instalar_dependencias.bat # Instalador automático de dependências no Windows
├── icone.ico                 # Ícone da janela (opcional)
├── autoflow_data/            # Criada automaticamente (estado.json, status_vivo.json, webview_cache/)
└── Scripts/                  # Pasta padrão de saída (.ahk, _monitor.html e _status.json)
```

## Como usar

1. Abra o AutoFlow AHK e crie ou selecione uma aba de modelo.
2. (Opcional) Vincule uma planilha **CSV/TXT** e defina a linha inicial.
3. Clique em **`+`** para montar a sequência de blocos, usando o **WinSpy** para capturar coordenadas, áreas ou janelas.
4. Configure os atalhos globais (Início, Pausa e Encerrar) e personalize o **Monitor HTML Flutuante**.
5. Gere o arquivo `.ahk` ou clique em **Testar** (para testar diretamente pela interface, é obrigatório definir uma tecla de **Encerrar**).
6. Os arquivos gerados (`<nome>.ahk`, `<nome>_monitor.html` e `<nome>_status.json`) ficam salvos na pasta configurada em **Configurações Gerais** (padrão: `Scripts/`).

## Observações

- Se `uiautomation` não estiver instalado, o WinSpy continua funcionando usando apenas a captura nativa de coordenadas e título de janela via API do Windows (`user32`).
- O monitor HTML usa estilos e fonte via CDN quando há acesso à internet; em ambiente totalmente offline, o monitoramento continua funcionando normalmente com layout simplificado.
- Os scripts gerados utilizam `#Requires AutoHotkey v2.0` e `CoordMode("Mouse", "Screen")`.
