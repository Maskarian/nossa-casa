Unicode true
SetCompressor /SOLID lzma
!include MUI2.nsh
Name "Nossa casa"
OutFile "Instalar Nossa Casa.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\NossaCasa"
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\NossaCasa"
!define MUI_ICON app\icone.ico
!define MUI_UNICON app\icone.ico
!define MUI_WELCOMEPAGE_TITLE "Instalar o Nossa casa"
!define MUI_WELCOMEPAGE_TEXT "Tarefas da casa por cômodo e cuidado com as plantas.$\r$\n$\r$\nUse este mesmo instalador nos dois computadores. Uma pessoa cria a casa, e a outra entra com o convite."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o Nossa casa"
!define MUI_FINISHPAGE_RUN_FUNCTION Abrir
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"
VIProductVersion ${VERSAO}.0.0
VIAddVersionKey /LANG=1046 ProductName "Nossa casa"
VIAddVersionKey /LANG=1046 FileDescription "Instalador do Nossa casa"
VIAddVersionKey /LANG=1046 FileVersion "${VERSAO}"
VIAddVersionKey /LANG=1046 LegalCopyright ""
; Fecha so os programas que rodam de dentro desta pasta. O Python do Doca e de outros programas nao e tocado.
!macro FUNCAO_FECHAR un
Function ${un}Encerrar
  System::Call 'kernel32::CreateToolhelp32Snapshot(i 2, i 0) p .r0'
  System::Alloc 556
  Pop $1
  System::Call '*$1(i 556)'
  StrLen $8 "$INSTDIR\python\"
  System::Call 'kernel32::Process32FirstW(p r0, p r1) i .r2'
  volta:
    StrCmp $2 0 fim
    System::Call '*$1(i, i, i .r3)'
    System::Call 'kernel32::OpenProcess(i 0x101001, i 0, i r3) p .r4'
    StrCmp $4 0 seguinte
    StrCpy $5 ""
    System::Call 'kernel32::QueryFullProcessImageNameW(p r4, i 0, w .r5, *i ${NSIS_MAX_STRLEN}) i .r7'
    StrCpy $6 $5 $8
    StrCmp $6 "$INSTDIR\python\" 0 larga
      System::Call 'kernel32::TerminateProcess(p r4, i 0)'
      System::Call 'kernel32::WaitForSingleObject(p r4, i 5000)'
    larga:
    System::Call 'kernel32::CloseHandle(p r4)'
    seguinte:
    System::Call 'kernel32::Process32NextW(p r0, p r1) i .r2'
    Goto volta
  fim:
  System::Free $1
  System::Call 'kernel32::CloseHandle(p r0)'
FunctionEnd
Function ${un}Fechar
  tenta:
  Call ${un}Encerrar
  Sleep 500
  ClearErrors
  IfFileExists "$INSTDIR\python\python3.dll" 0 livre
  FileOpen $0 "$INSTDIR\python\python3.dll" a
  IfErrors preso
  FileClose $0
  IfFileExists "$INSTDIR\python\pythonw.exe" 0 livre
  FileOpen $0 "$INSTDIR\python\pythonw.exe" a
  IfErrors preso
  FileClose $0
  Goto livre
  preso:
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "O Nossa casa ainda está aberto. Feche a janela dele, espere uns 15 segundos e clique em Repetir.$\r$\n$\r$\nSe continuar, reinicie o computador e abra este instalador de novo." /SD IDCANCEL IDRETRY tenta
  Abort "O Nossa casa ainda estava aberto. Nada foi alterado."
  livre:
FunctionEnd
!macroend
!insertmacro FUNCAO_FECHAR ""
!insertmacro FUNCAO_FECHAR "un."
Function Abrir
  SetOutPath "$INSTDIR\app"
  Exec '"$INSTDIR\python\pythonw.exe" -I "$INSTDIR\app\main.py"'
FunctionEnd
Section
  Call Fechar
  RMDir /r "$INSTDIR\app"
  RMDir /r "$INSTDIR\python"
  SetOutPath "$INSTDIR\python"
  File /r python\*.*
  SetOutPath "$INSTDIR\app"
  File /r app\*.*
  CreateShortCut "$DESKTOP\Nossa casa.lnk" "$INSTDIR\python\pythonw.exe" '-I "$INSTDIR\app\main.py"' "$INSTDIR\app\icone.ico"
  CreateShortCut "$SMPROGRAMS\Nossa casa.lnk" "$INSTDIR\python\pythonw.exe" '-I "$INSTDIR\app\main.py"' "$INSTDIR\app\icone.ico"
  CreateShortCut "$SMPROGRAMS\Nossa casa (configurar).lnk" "$INSTDIR\python\pythonw.exe" '-I "$INSTDIR\app\main.py" --configurar' "$INSTDIR\app\icone.ico"
  WriteRegStr HKCU "Software\Classes\nossacasa" "" "Nossa casa"
  WriteRegStr HKCU "Software\Classes\nossacasa" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\nossacasa\shell\open\command" "" '"$INSTDIR\python\pythonw.exe" -I "$INSTDIR\app\main.py" "%1"'
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  WriteRegStr HKCU "${UN}" DisplayName "Nossa casa"
  WriteRegStr HKCU "${UN}" DisplayVersion "${VERSAO}"
  WriteRegStr HKCU "${UN}" DisplayIcon "$INSTDIR\app\icone.ico"
  WriteRegStr HKCU "${UN}" UninstallString '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${UN}" NoModify 1
  WriteRegDWORD HKCU "${UN}" NoRepair 1
SectionEnd
Section Uninstall
  Call un.Fechar
  Delete "$DESKTOP\Nossa casa.lnk"
  Delete "$SMPROGRAMS\Nossa casa.lnk"
  Delete "$SMPROGRAMS\Nossa casa (configurar).lnk"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "NossaCasa"
  DeleteRegKey HKCU "${UN}"
  DeleteRegKey HKCU "Software\Classes\nossacasa"
  Delete "$LOCALAPPDATA\NossaCasa\chave.bin"
  RMDir /r "$LOCALAPPDATA\NossaCasa\versoes"
  RMDir /r "$INSTDIR\app"
  RMDir /r "$INSTDIR\python"
  Delete "$INSTDIR\Desinstalar.exe"
  SetOutPath "$TEMP"
  RMDir "$INSTDIR"
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Apagar também o acesso salvo neste computador? As tarefas continuam na sua conta da Cloudflare." /SD IDNO IDNO fim
  RMDir /r "$LOCALAPPDATA\NossaCasa"
  fim:
SectionEnd
