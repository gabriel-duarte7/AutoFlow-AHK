@echo off
setlocal
set "CSC=C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe"

if exist "icone.ico" (
    "%CSC%" /nologo /target:winexe /optimize+ /win32icon:icone.ico /reference:System.Windows.Forms.dll /out:"AutoFlow AHK.exe" Launcher.cs
) else (
    "%CSC%" /nologo /target:winexe /optimize+ /reference:System.Windows.Forms.dll /out:"AutoFlow AHK.exe" Launcher.cs
    echo Aviso: icone.ico nao encontrado, executavel gerado sem icone personalizado.
)

if exist "AutoFlow AHK.exe" (
    echo AutoFlow AHK.exe criado com sucesso!
) else (
    echo Falha ao gerar o executavel.
)
pause