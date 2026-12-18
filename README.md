# AutoFlow AHK — Fábrica de Modelos de Automação

Aplicação desktop para Windows que permite montar script de automação e fluxos visuais de automação sem escrever código manualmente usando o AHK, vincular planilhas CSV/TXT, capturar coordenadas e janelas com um **WinSpy** integrado e gerar scripts prontos em **AutoHotkey v2.0** com monitor de execução em tempo real.

![Windows](https://img.shields.io/badge/Plataforma-Windows-0078D6?logo=windows&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.x-3776AB?logo=python&logoColor=white)
![WebView2](https://img.shields.io/badge/UI-pywebview%20%2F%20WebView2-14B8A6)
![AutoHotkey](https://img.shields.io/badge/Sa%C3%ADda-AutoHotkey%20v2.0-334455)

---

## Instalação rápida (automática)

1. Baixe ou clone este repositório.
2. Execute **`instalar_dependencias.bat`** com dois cliques.
3. O instalador verificará e configurará automaticamente:
   - Python 3 (via `winget`, se não estiver instalado);
   - `pywebview` (obrigatório) e `uiautomation` (opcional) via `pip`;
   - Microsoft Edge WebView2 Runtime (via `winget`, se ausente);
   - AutoHotkey v2.0 (via `winget`, se ausente);
   - Validação final de todos os componentes.
  
1. Link de instalação do AutoHotkey: https://www.autohotkey.com/

> Caso o computador não tenha `winget` ou possua bloqueio de rede/proxy, o próprio script indicará os links oficiais para instalação manual ([Python](https://www.python.org/downloads/), [WebView2 Runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) e [AutoHotkey v2](https://www.autohotkey.com/v2/)).

### Instalação manual (alternativa)

```bash
pip install pywebview
pip install uiautomation   # opcional (nome/tipo do controle no WinSpy)
```

## Principais Recursos

- **Construtor visual em múltiplos modelos (abas):** crie, renomeie, salve e exclua fluxos independentes em uma mesma interface, com temas **Claro** e **Escuro**.
- **Atalhos globais com proteção de segurança:** defina teclas para **Iniciar** (`Insert` por padrão), **Pausar** e **Encerrar**. O app bloqueia o botão **Testar** se não houver tecla de encerramento definida e exibe aviso ao gerar scripts sem atalho de pausa ou saída.
- **WinSpy integrado (suporte a múltiplos monitores):** captura pontos (`X, Y`), áreas de arraste e títulos de janela em subprocessos dedicados, com identificação opcional de controles via UI Automation.
- **Integração com tabelas e CSV:** importe arquivos `.csv` ou `.txt` (detecção automática de codificação e delimitador `;`, `,` ou `Tab`) ou crie/edite tabelas manualmente. Escolha a linha inicial clicando diretamente na pré-visualização e use **Modo Loop** ou **Ciclo Único**.
- **Monitor HTML flutuante em tempo real:** acompanhe estado, mensagem geral, item atual (com placeholders `{Coluna}`), passo e progresso tanto na barra lateral quanto em uma janela flutuante dedicada.
- **Persistência automática:** modelos, tabelas e preferências são salvos com gravação atômica em `autoflow_data/estado.json`, com suporte a salvamento automático (auto-save) e aviso ao fechar com alterações pendentes.
- **Colagem segura:** os scripts gerados preservam o conteúdo anterior da área de transferência (`ClipboardAll()`) ao colar textos ou células do CSV via `Ctrl + V`.

---

## Ações Suportadas no Fluxo

| Categoria | Modos disponíveis |
| :--- | :--- |
| **Clicar** | Clique esquerdo simples, direito, duplo clique, clique em loop (por quantidade, tempo ou até abrir janela) e segurar/arrastar (área) |
| **Digitar** | Texto fixo (`SendText`), valor de coluna da tabela ou tecla/atalho capturado pelo teclado |
| **Colar (Ctrl + V)** | Conteúdo atual do clipboard, texto fixo ou célula(s) do CSV em ordem personalizada (com tecla separadora como `Tab` ou `Enter`) |
| **Copiar** | Copiar seleção atual (`Ctrl + C`) ou selecionar tudo e copiar (`Ctrl + A` → `Ctrl + C`) |
| **Deletar** | Selecionar tudo e apagar (`Ctrl + A` → `Backspace`), `Backspace` ou `Delete` com número de repetições |
| **Janela** | Esperar abrir, esperar abrir e fechar, ou focar/ativar janela |
| **Comando** | Comando AutoHotkey v2 direto na sequência, condicionado à janela ativa ou vinculado a uma tecla de atalho |

**Opções adicionais em qualquer passo:**
- Nome personalizado ou descrição automática.
- Esperar janela abrir antes do passo (com timeout configurável, WinSpy ou lista de janelas abertas).
- Esperar janela fechar após o passo (com timeout configurável).
- Pausar até o usuário pressionar uma tecla específica.
- Pausa (`Sleep`) após o passo em `ms` ou `seg`.

---

## Monitor HTML Flutuante

Configurável por modelo diretamente na interface:

- **Mensagens personalizáveis:** pronto, loop geral, detalhe do item atual (aceita `{NomeDaColuna}`) e conclusão.
- **Modos de exibição:** `Completo` (status + barra), `Compacto` (sem progresso) ou `Apenas item atual`.
- **Posições na tela:** Inferior Direita, Superior Direita, Inferior Esquerda ou Superior Centro.
- **Ciclo de vida:** abrir e fechar junto com o script (`OnExit`), abrir com o script e manter aberto, ou não abrir automaticamente.
- **Pré-visualização ao vivo** dentro do próprio modal de configuração.

O monitor é aberto via Microsoft Edge em modo app (`msedge.exe --new-window --app=...`), com fallback para o navegador padrão caso o comando falhe.

---

## Estrutura do Projeto

```text
AutoFlow-AHK/
├── autoflow_app.py          # Backend Python, API pywebview, WinSpy CLI e gerador AHK v2
├── monitor_generator.py     # Gerador do monitor HTML flutuante por modelo
├── index.html               # Interface principal e modais
├── styles.css               # Estilos e variáveis dos temas Claro e Escuro
├── app.js                   # Lógica de interface, estado, captura de teclas e comunicação com o Python
├── onboarding_tutorial.js   # Tutorial guiado da interface
├── icone.ico                # Ícone da janela e do launcher
├── Launcher.cs              # Launcher nativo em C# (opcional, abre sem console)
├── compilar_launcher.bat    # Script para compilar o launcher via csc.exe (opcional)
├── autoflow_data/           # Criada automaticamente em tempo de execução
│   ├── estado.json          # Fluxos, tabelas e configurações salvas
│   ├── status_vivo.json     # Status ao vivo lido pelo painel e monitor
│   └── webview_cache/       # Cache local do WebView2
└── Scripts/                 # Pasta padrão de saída dos arquivos gerados
    ├── <Modelo>.ahk
    ├── <Modelo>_monitor.html
    └── <Modelo>_status.json
```

---

## Pré-requisitos

- **Windows 10 ou 11** (o backend utiliza APIs nativas Win32 via `ctypes`, `os.startfile` e WebView2).
- **Python 3.x** (com suporte a `tkinter`, já incluído na instalação padrão do Windows).
- **AutoHotkey v2.0** instalado para executar e testar os scripts `.ahk` gerados.
- **Microsoft Edge WebView2 Runtime** (já presente por padrão na maioria das instalações do Windows 10/11).
- **Pacotes Python:**
  - `pywebview` (obrigatório)
  - `uiautomation` (opcional — habilita a captura do nome e tipo do controle sob o cursor no WinSpy)

---

## Como Executar

1. Instale a dependência obrigatória (e a opcional, se desejar):

```bash
pip install pywebview
pip install uiautomation
```

2. Na pasta do projeto, execute:

```bash
python autoflow_app.py
```

Ou, para iniciar sem abrir janela de terminal:

```bash
pythonw autoflow_app.py
```

---

## Arquivos Gerados e Configurações Gerais

Em **Menu (☰) → Configurações Gerais**, você pode ajustar:

- Atalho padrão de início para novos modelos (`Insert`).
- `Sleep` padrão entre passos (`250 ms`).
- `SetMouseDelay` (`25 ms`) e `SetKeyDelay` (`25 ms`).
- Pasta de saída dos scripts `.ahk` e monitores `.html`.
- Salvamento automático e ativação padrão do Monitor HTML flutuante.

Cada script gerado inclui `#Requires AutoHotkey v2.0`, `#SingleInstance Force`, `CoordMode("Mouse", "Screen")`, `SetTitleMatchMode(2)` e hotkeys prefixadas com `$` para evitar auto-disparo.

---

## Notas Técnicas

- **WinSpy:** o script é reinvocado com `--winspy-ponto`, `--winspy-area` ou `--winspy-janela` para rodar a interface Tkinter na thread principal de um subprocesso, minimizando e restaurando a janela principal automaticamente.
- **CSV / TXT:** aceita codificações `utf-8-sig`, `utf-8`, `cp1252` e `latin-1`. Colunas vazias ou apenas numéricas são renomeadas para `Coluna_N`; nomes repetidos recebem sufixo numérico.
- **Sincronização do Monitor:** tanto o `.ahk` quanto o backend gravam/substituem os arquivos JSON usando arquivo `.tmp` temporário para evitar leitura parcial.

---

## Pendências Conhecidas

- [ ] Remover bloco duplicado no topo de `app.js` caso ainda esteja usando uma revisão com redeclaração de `state`.
- [ ] Alinhar `SetKeyDelay` no grid 2×2 dentro de `#modalConfigGerais` em `index.html`.
- [ ] Adicionar fallback (`execCommand("copy")`) ao botão de copiar código em `#modalCodigo`.
- [ ] Sincronizar o `data-theme` inicial de `<html>` com o tema padrão para evitar piscada na abertura.
- [ ] Mover estilos inline de `chkFluxoLoop` para `styles.css`.
- [ ] Adicionar confirmação em `limparPassosFluxo()` e botão de exclusão em `renderizarListaTabelas()`.
