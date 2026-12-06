@echo off
setlocal EnableExtensions DisableDelayedExpansion
title MagicKey - EBOOT y SPRX para DEX / CEX / HEN
cd /d "%~dp0"

rem ======================================================================
rem  MagicKey
rem  Descifra EBOOT/SPRX firmados a ELF/PRX editables y los vuelve a
rem  firmar para las tres ramas: DEX, CEX y HEN.
rem
rem  Motor (engine\): scetool, unfself, make_fself + data\keys
rem  Firmas verificadas contra los binarios del proyecto:
rem    DEX  EBOOT : make_fself -u        FSELF debug, key revision 8000
rem    CEX  EBOOT : scetool  RETAIL      retail 0004, comprimido
rem    HEN  EBOOT : identico a CEX       (como el CEX-HEN de MW3 Synergy)
rem    SPRX       : RETAIL en las 3 ramas (como todos los SPRX del proyecto)
rem  Invertir (opcion 8): cada EBOOT y SPRX firmado de input pasa a la
rem  firma contraria. Retail 0004 a debug 8000 (output\DEX) y debug 8000
rem  a retail 0004 (output\CEX y output\HEN). Usa el .ELF / .prx de [1]
rem  si existe; si no, descifra el original.
rem
rem  Uso:  MagicKey.cmd          menu interactivo
rem        MagicKey.cmd 1..4, 8, 9  ejecuta esa opcion sin menu
rem  [9] Parchear: patches\EBOOT o patches\SPRX, descifra si hace falta,
rem  aplica el parche compatible y firma/verifica sin editar input.
rem ======================================================================

set "MK=%~dp0"
set "MK=%MK:~0,-1%"
set "ENG=%MK%\engine"
set "IN=%MK%\input"
set "OUT=%MK%\output"
set "TMPV=%TEMP%\MagicKey_verify"
rem Rutas internas para las pasadas aisladas de [9] y las pruebas.
if defined MK_INPUT set "IN=%MK_INPUT%"
if defined MK_OUTPUT set "OUT=%MK_OUTPUT%"
set "MK_RC=0"
set "RETAIL=--sce-type=SELF --compress-data=TRUE --key-revision=04 --self-auth-id=1010000001000003 --self-vendor-id=01000002 --self-type=APP --self-add-shdrs=TRUE --self-ctrl-flags=4000000000000000000000000000000000000000000000000000000000000002"
rem  app version del SELF: 0001000000000000 = 01.00 (casi todo el repo)
rem                        0100000000000000 = 100.00 (los SPRX de MW3: Eternal y Synergy)
rem  Se detecta leyendo el original firmado que haya junto al .ELF/.prx (:detect_appver).
rem  Para forzarlo:  set MK_APPVER=0100000000000000   y, si hace falta, set MK_CAPFLAGS=<64 hex>
set "APPVER_DEF=0001000000000000"
set "APPVER=%APPVER_DEF%"
set "CAPFLAGS="
if defined MK_CAPFLAGS set "CAPFLAGS=--self-cap-flags=%MK_CAPFLAGS%"

for /f %%a in ('echo prompt $E^| cmd') do set "ESC=%%a"
set "cR=%ESC%[0m"
set "cB=%ESC%[1m"
set "cT=%ESC%[96m"
set "cG=%ESC%[92m"
set "cY=%ESC%[93m"
set "cE=%ESC%[91m"
set "cD=%ESC%[90m"
set "cO=%ESC%[38;5;208m"

call :ensure_dirs
call :check_engine
if errorlevel 1 goto :fatal

set "AUTO=0"
if "%~1"=="" goto :menu
set "AUTO=1"
if "%~1"=="1" call :op_decrypt
if "%~1"=="2" call :op_sign
if "%~1"=="3" call :op_convert
if "%~1"=="4" call :op_status
if "%~1"=="8" call :op_invert
if "%~1"=="9" call :op_patch
set "MK_RC=%errorlevel%"
goto :end

rem ======================================================================
rem  MENU
rem ======================================================================
:menu
cls
echo.
echo   %cT%+==============================================================+%cR%
echo   %cT%^|%cR%                  %cB%M  A  G  I  C     K  E  Y%cR%                   %cT%^|%cR%
echo   %cT%^|%cR%        EBOOT y SPRX  para  %cO%DEX%cR%  /  %cG%CEX%cR%  /  %cY%HEN%cR%   -   PS3     %cT%^|%cR%
echo   %cT%+==============================================================+%cR%
echo.
echo     %cT%[1]%cR%  Descifrar   %cD%input  -^>  .ELF / .prx editables%cR%
echo     %cT%[2]%cR%  Firmar      %cD%.ELF / .prx  -^>  output DEX + CEX + HEN%cR%
echo     %cT%[3]%cR%  Convertir   %cD%descifrar y firmar sin editar  (1 + 2)%cR%
echo     %cT%[4]%cR%  Estado      %cD%que hay en input y output, con su firma%cR%
echo     %cT%[5]%cR%  Carpeta     %cD%abrir MagicKey en el Explorador%cR%
echo     %cT%[6]%cR%  Limpiar     %cD%vaciar output y/o borrar editables%cR%
echo     %cT%[7]%cR%  Ayuda       %cD%como se usa%cR%
echo     %cT%[8]%cR%  Invertir    %cD%retail a debug / debug a retail  (EBOOT y SPRX)%cR%
echo     %cT%[9]%cR%  Parchear    %cD%descifrar, aplicar patches y firmar en output%cR%
echo     %cT%[0]%cR%  Salir
echo.
choice /c 1234567890 /n /m "    Elige una opcion: "
set "OPT=%errorlevel%"
if "%OPT%"=="10" goto :end
echo.
if "%OPT%"=="1" call :op_decrypt
if "%OPT%"=="2" call :op_sign
if "%OPT%"=="3" call :op_convert
if "%OPT%"=="4" call :op_status
if "%OPT%"=="5" call :op_open
if "%OPT%"=="6" call :op_clean
if "%OPT%"=="7" call :op_help
if "%OPT%"=="8" call :op_invert
if "%OPT%"=="9" call :op_patch
if not "%OPT%"=="5" call :wait
goto :menu

rem ======================================================================
rem  [1] DESCIFRAR
rem ======================================================================
:op_decrypt
call :header "1 - DESCIFRAR   (input a .ELF / .prx editables)"
set /a NOK=0, NERR=0, NSKIP=0
for %%T in (DEX CEX HEN) do (
  for %%F in ("%IN%\Eboot\%%T\*.BIN") do call :decrypt_one "%%~fF" %%T EBOOT
  for %%F in ("%IN%\SPRX\%%T\*.sprx") do call :decrypt_one "%%~fF" %%T SPRX
)
call :summary
if %NERR% GTR 0 exit /b 1
exit /b 0

:decrypt_one
set "F=%~f1"
set "DT=%~2"
set "KIND=%~3"
set "SHOW=%KIND%\%DT%\%~nx1"
set "EXT=prx"
if /i "%KIND%"=="EBOOT" set "EXT=ELF"
set "DST=%~dpn1.%EXT%"
set "DNAME=%~n1.%EXT%"

call :sig "%F%"
set "MODE=%SIG%"
if "%SIG%"=="UNKNOWN" goto :dec_bad
if "%SIG%"=="DEX" if /i not "%DT%"=="DEX" call :warn_type "%SHOW%" "DEX (firma 8000)"
if "%SIG%"=="RETAIL" if /i "%DT%"=="DEX" call :warn_type "%SHOW%" "retail (firma %KREV%)"

set "GO=1"
if exist "%DST%" call :ask_overwrite "%DNAME%"
if "%GO%"=="0" goto :dec_skip

del /q "%DST%" 2>nul
if "%MODE%"=="ELF" copy /y "%F%" "%DST%" >nul
if "%MODE%"=="DEX" "%ENG%\unfself.exe" "%F%" "%DST%" >nul 2>&1
if "%MODE%"=="RETAIL" call :sce_dec "%F%" "%DST%"

call :sig "%DST%"
if not "%SIG%"=="ELF" goto :dec_fail
set /a NOK+=1
echo   %cG%[OK]%cR%     %SHOW%   %cD%-^>%cR%   %DNAME%   %cD%[%MODE%]%cR%
exit /b 0

:dec_bad
set /a NERR+=1
echo   %cE%[ERROR]%cR%  %SHOW%   %cD%no es un SELF ni un ELF valido%cR%
exit /b 1

:dec_fail
set /a NERR+=1
del /q "%DST%" 2>nul
echo   %cE%[ERROR]%cR%  %SHOW%   %cD%no se pudo descifrar. Si es de PSN (NPDRM) usa TrueAncestor.%cR%
exit /b 1

:dec_skip
set /a NSKIP+=1
echo   %cY%[OMITIDO]%cR% %SHOW%   %cD%se conserva tu %DNAME%%cR%
exit /b 0

:warn_type
echo   %cY%[AVISO]%cR%  %~1 esta en la carpeta %DT% pero su firma es %~2: se trata como tal.
exit /b 0

:ask_overwrite
if "%AUTO%"=="1" set "GO=0"
if "%AUTO%"=="1" exit /b 0
echo   %cY%[?]%cR%      Ya existe %~1 y puede tener tus ediciones.
choice /c SN /n /m "           Sobrescribir? [S/N] "
set "GO=1"
if errorlevel 2 set "GO=0"
exit /b 0

rem ======================================================================
rem  [2] FIRMAR
rem ======================================================================
:op_sign
call :header "2 - FIRMAR   (.ELF / .prx a output DEX + CEX + HEN)"
set /a NOK=0, NERR=0, NSKIP=0, NEB=0
for %%T in (DEX CEX HEN) do for %%F in ("%IN%\Eboot\%%T\*.ELF") do set /a NEB+=1
if %NEB% GTR 1 echo   %cY%[AVISO]%cR%  Hay %NEB% EBOOT editables: si se llaman igual, el ultimo sobrescribe al anterior.
if %NEB% GTR 1 echo.
for %%T in (DEX CEX HEN) do (
  for %%F in ("%IN%\Eboot\%%T\*.ELF") do call :sign_one "%%~fF" %%T EBOOT
  for %%F in ("%IN%\SPRX\%%T\*.prx") do call :sign_one "%%~fF" %%T SPRX
)
if exist "%TMPV%" rd /s /q "%TMPV%" 2>nul
call :summary
if %NOK% GTR 0 echo   %cD%Siguiente paso: copia output\^<RAMA^>\EBOOT y \SPRX a Release\^<RAMA^>\COD_^<Juego^>\%cR%
if %NERR% GTR 0 exit /b 1
exit /b 0

:sign_one
set "SRC=%~f1"
set "DT=%~2"
set "KIND=%~3"
set "SHOW=%KIND%\%DT%\%~nx1"
set "SUB=SPRX"
set "ONAME=%~n1.sprx"
if /i "%KIND%"=="EBOOT" set "SUB=EBOOT"
if /i "%KIND%"=="EBOOT" set "ONAME=%~n1.BIN"

call :sig "%SRC%"
if not "%SIG%"=="ELF" goto :sign_notelf

echo   %cB%%SHOW%%cR%

rem --- CEX y HEN: retail (HEN es el mismo archivo que CEX) --------------
call :sign_retail "%SRC%" %SUB% "%ONAME%"

rem --- DEX: FSELF para EBOOT, retail para SPRX --------------------------
if /i "%KIND%"=="SPRX" goto :sign_dex_sprx
call :sign_debug "%SRC%" %SUB% "%ONAME%"
set "S_DEX=FSELF 8000"
goto :sign_report
:sign_dex_sprx
set "O_DEX=%OUT%\DEX\%SUB%\%ONAME%"
del /q "%O_DEX%" 2>nul
copy /y "%O_CEX%" "%O_DEX%" >nul 2>&1
call :verify "%O_DEX%" "%SRC%" RETAIL
set "V_DEX=%VER%"
set "S_DEX=retail 0004"

:sign_report
call :line DEX "%O_DEX%" "%S_DEX%" "%V_DEX%" "%SUB%"
call :line CEX "%O_CEX%" "retail 0004" "%V_CEX%" "%SUB%"
call :line HEN "%O_HEN%" "retail 0004" "%V_HEN%" "%SUB%"
echo.
if "%V_DEX%%V_CEX%%V_HEN%"=="OKOKOK" (set /a NOK+=1) else (set /a NERR+=1)
exit /b 0

:sign_notelf
set /a NERR+=1
echo   %cE%[ERROR]%cR%  %SHOW%   %cD%no es un ELF/PRX descifrado. Usa antes la opcion [1].%cR%
exit /b 1

:sign_retail
rem sign_retail  elf_origen  EBOOT^|SPRX  nombre   ->  O_CEX O_HEN V_CEX V_HEN
call :detect_appver "%~1" %~2
set "O_CEX=%OUT%\CEX\%~2\%~3"
set "O_HEN=%OUT%\HEN\%~2\%~3"
del /q "%O_CEX%" 2>nul
del /q "%O_HEN%" 2>nul
call :sce_enc "%~1" "%O_CEX%"
call :verify "%O_CEX%" "%~1" RETAIL
set "V_CEX=%VER%"
set "V_HEN=FALLO"
if exist "%O_CEX%" copy /y "%O_CEX%" "%O_HEN%" >nul 2>&1
if not exist "%O_HEN%" exit /b 0
fc /b "%O_HEN%" "%O_CEX%" >nul 2>&1
if not errorlevel 1 set "V_HEN=%V_CEX%"
exit /b 0

:sign_debug
rem sign_debug  elf_origen  EBOOT^|SPRX  nombre   ->  O_DEX V_DEX  (FSELF 8000)
set "O_DEX=%OUT%\DEX\%~2\%~3"
del /q "%O_DEX%" 2>nul
"%ENG%\make_fself.exe" -u "%~1" "%O_DEX%" >nul 2>&1
call :verify "%O_DEX%" "%~1" DEX
set "V_DEX=%VER%"
exit /b 0

:line
rem line  RAMA  archivo  firma  OK^|FALLO  EBOOT^|SPRX
set "LC=%cO%"
if "%~1"=="CEX" set "LC=%cG%"
if "%~1"=="HEN" set "LC=%cY%"
set "LV=%cG%verificado%cR%"
if not "%~4"=="OK" set "LV=%cE%FALLO%cR%"
echo       %LC%%~1%cR%   output\%~1\%~5\%~nx2   %cD%[%~3]%cR%   %LV%
exit /b 0

rem ======================================================================
rem  [3] CONVERTIR  (1 + 2)
rem ======================================================================
:op_convert
call :op_decrypt
if errorlevel 1 exit /b 1
echo.
call :op_sign
exit /b %errorlevel%

rem ======================================================================
rem  [9] PARCHEAR  (trabajo temporal; input se conserva)
rem ======================================================================
:op_patch
call :header "9 - PARCHEAR   (descifrar, parchear y firmar)"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo   %cE%[ERROR]%cR%  La opcion [9] necesita Node.js instalado y disponible en PATH.
  exit /b 1
)
node.exe "%ENG%\apply-patches.js" "%MK%" "%IN%" "%OUT%"
exit /b %errorlevel%

rem ======================================================================
rem  [4] ESTADO
rem ======================================================================
:op_status
call :header "4 - ESTADO"
set /a NST=0
echo   %cB%input%cR%
for %%K in (Eboot SPRX) do for %%T in (DEX CEX HEN) do for %%F in ("%IN%\%%K\%%T\*") do call :status_line "%%~fF" "%%K\%%T"
if %NST%==0 echo     %cD%(vacio)%cR%
set /a NST=0
echo.
echo   %cB%output%cR%
for %%T in (DEX CEX HEN) do for %%K in (EBOOT SPRX) do for %%F in ("%OUT%\%%T\%%K\*") do call :status_line "%%~fF" "%%T\%%K"
if %NST%==0 echo     %cD%(vacio)%cR%
exit /b 0

:status_line
if /i "%~nx1"==".gitkeep" exit /b 0
if /i "%~nx1"=="desktop.ini" exit /b 0
set /a NST+=1
call :sig "%~1"
set "ST=%cE%desconocido%cR%"
if "%SIG%"=="DEX" set "ST=%cO%FSELF debug 8000%cR%"
if "%SIG%"=="RETAIL" set "ST=%cG%retail %KREV%%cR%"
if "%SIG%"=="ELF" set "ST=%cT%ELF editable%cR%"
echo     %~2\%~nx1   %ST%   %cD%%~z1 bytes%cR%
exit /b 0

rem ======================================================================
rem  [8] INVERTIR FIRMA  (retail a debug / debug a retail)
rem ======================================================================
:op_invert
call :header "8 - INVERTIR   (retail a debug  /  debug a retail)"
set /a NOK=0, NERR=0, NSKIP=0
if exist "%TMPV%" rd /s /q "%TMPV%" 2>nul
for %%T in (DEX CEX HEN) do (
  for %%F in ("%IN%\Eboot\%%T\*.BIN") do call :invert_one "%%~fF" %%T EBOOT
  for %%F in ("%IN%\SPRX\%%T\*.sprx") do call :invert_one "%%~fF" %%T SPRX
)
if exist "%TMPV%" rd /s /q "%TMPV%" 2>nul
call :summary
if %NOK% GTR 0 echo   %cD%Siguiente paso: copia output\^<RAMA^>\EBOOT y \SPRX a Release\^<RAMA^>\COD_^<Juego^>\%cR%
exit /b 0

:invert_one
set "F=%~f1"
set "DT=%~2"
set "KIND=%~3"
set "SHOW=%KIND%\%DT%\%~nx1"
set "ONAME=%~nx1"
set "SUB=SPRX"
set "EXT=prx"
if /i "%KIND%"=="EBOOT" set "SUB=EBOOT"
if /i "%KIND%"=="EBOOT" set "EXT=ELF"
set "EDIT=%~dpn1.%EXT%"
set "ENAME=%~n1.%EXT%"

call :sig "%F%"
set "FROM=%SIG%"
set "FKREV=%KREV%"
if not "%FROM%"=="DEX" if not "%FROM%"=="RETAIL" goto :inv_notself
if "%FROM%"=="DEX" if /i not "%DT%"=="DEX" call :warn_type "%SHOW%" "DEX (firma 8000)"
if "%FROM%"=="RETAIL" if /i "%DT%"=="DEX" call :warn_type "%SHOW%" "retail (firma %FKREV%)"

rem --- Origen: el editable de [1] si existe; si no, se descifra aqui ----
set "USED_EDIT=1"
set "SRC=%EDIT%"
set "SRCTXT=tu %ENAME% (de la opcion 1)"
if exist "%EDIT%" goto :inv_have_src
set "USED_EDIT=0"
set "SRC=%TMPV%\inv.elf"
set "SRCTXT=descifrado del original"
if not exist "%TMPV%" mkdir "%TMPV%"
del /q "%SRC%" 2>nul
if "%FROM%"=="DEX" "%ENG%\unfself.exe" "%F%" "%SRC%" >nul 2>&1
if "%FROM%"=="RETAIL" call :sce_dec "%F%" "%SRC%"
:inv_have_src
call :sig "%SRC%"
if not "%SIG%"=="ELF" goto :inv_fail
if "%FROM%"=="DEX" goto :inv_to_retail

rem --- retail a debug: FSELF 8000 en output\DEX -------------------------
echo   %cB%%SHOW%%cR%   %cD%retail %FKREV% -^> debug 8000   origen: %SRCTXT%%cR%
call :inv_mark DEX
call :sign_debug "%SRC%" %SUB% "%ONAME%"
call :line DEX "%O_DEX%" "FSELF 8000" "%V_DEX%" "%SUB%"
echo.
if "%V_DEX%"=="OK" (set /a NOK+=1) else (set /a NERR+=1)
exit /b 0

:inv_to_retail
rem --- debug a retail: 0004 en output\CEX y output\HEN ------------------
echo   %cB%%SHOW%%cR%   %cD%debug 8000 -^> retail 0004   origen: %SRCTXT%%cR%
call :inv_mark CEX
call :sign_retail "%SRC%" %SUB% "%ONAME%"
call :line CEX "%O_CEX%" "retail 0004" "%V_CEX%" "%SUB%"
call :line HEN "%O_HEN%" "retail 0004" "%V_HEN%" "%SUB%"
echo.
if "%V_CEX%%V_HEN%"=="OKOK" (set /a NOK+=1) else (set /a NERR+=1)
exit /b 0

:inv_notself
set /a NERR+=1
if "%FROM%"=="ELF" echo   %cE%[ERROR]%cR%  %SHOW%   %cD%no esta firmado (es un ELF). Para firmar editables usa la opcion [2].%cR%
if not "%FROM%"=="ELF" echo   %cE%[ERROR]%cR%  %SHOW%   %cD%no es un SELF ni un ELF valido%cR%
exit /b 1

:inv_fail
set /a NERR+=1
if "%USED_EDIT%"=="1" echo   %cE%[ERROR]%cR%  %SHOW%   %cD%%ENAME% no es un ELF/PRX valido. Borralo o repite la opcion [1].%cR%
if "%USED_EDIT%"=="0" echo   %cE%[ERROR]%cR%  %SHOW%   %cD%no se pudo descifrar. Si es de PSN (NPDRM) usa TrueAncestor.%cR%
exit /b 1

:inv_mark
rem inv_mark  DEX^|CEX   avisa si otro archivo de esta pasada ya genero la misma salida
set "MARK=%TMPV%\done\%~1-%SUB%-%ONAME%"
set "MREST=output\%~1\%SUB%\%ONAME%"
if /i "%~1"=="CEX" set "MREST=output\CEX y HEN\%SUB%\%ONAME%"
if exist "%MARK%" echo   %cY%[AVISO]%cR%  %MREST% ya salio de otro archivo en esta pasada: se sobrescribe con este.
if not exist "%TMPV%\done" mkdir "%TMPV%\done"
type nul > "%MARK%"
exit /b 0

rem ======================================================================
rem  [5] CARPETA   [6] LIMPIAR   [7] AYUDA
rem ======================================================================
:op_open
start "" explorer.exe "%MK%"
exit /b 0

:op_clean
call :header "6 - LIMPIAR"
echo     %cT%[1]%cR%  Vaciar output
echo     %cT%[2]%cR%  Borrar editables (.ELF / .prx) de input
echo     %cT%[3]%cR%  Las dos cosas
echo     %cT%[0]%cR%  Cancelar
echo.
choice /c 1230 /n /m "    Elige: "
set "CL=%errorlevel%"
if "%CL%"=="4" exit /b 0
if "%CL%"=="1" call :clean_out
if "%CL%"=="2" call :clean_edit
if "%CL%"=="3" call :clean_out
if "%CL%"=="3" call :clean_edit
exit /b 0

:clean_out
set /a ND=0
for /r "%OUT%" %%f in (*) do if /i not "%%~nxf"==".gitkeep" (del /q "%%f" & set /a ND+=1)
echo   %cG%[OK]%cR%  output vaciado: %ND% archivo(s).
exit /b 0

:clean_edit
echo   %cY%[?]%cR%   Se perderan las ediciones que no hayas firmado.
choice /c SN /n /m "        Borrar los .ELF / .prx de input? [S/N] "
if errorlevel 2 exit /b 0
set /a ND=0
for /r "%IN%" %%f in (*.ELF *.prx) do (del /q "%%f" & set /a ND+=1)
echo   %cG%[OK]%cR%  editables borrados: %ND% archivo(s).
exit /b 0

:op_help
call :header "7 - AYUDA"
echo   %cB%Flujo%cR%
echo     1. Pon el EBOOT firmado en  input\Eboot\^<TIPO^>\  y sus SPRX en  input\SPRX\^<TIPO^>\
echo        ^<TIPO^> = rama de la que viene:  DEX (firma 8000)  /  CEX o HEN (firma 0004).
echo        Si lo pones en la carpeta equivocada, MagicKey lo detecta por la firma y avisa.
echo     2. Opcion [1]: crea  EBOOT.ELF  y  ^<nombre^>.prx  junto al original. Editalos ahi.
echo     3. Opcion [2]: firma todo en  output\DEX\  output\CEX\  output\HEN\  (subcarpetas EBOOT y SPRX)
echo        y verifica cada salida descifrandola y comparandola con tu ELF / PRX.
echo     *  Opcion [3]: hace 1 + 2 de golpe. Sirve para pasar un EBOOT DEX a CEX / HEN sin editarlo.
echo     *  Opcion [8]: cada EBOOT y SPRX firmado de input pasa a la firma CONTRARIA:
echo          retail 0004 -^> debug 8000   en output\DEX\
echo          debug 8000  -^> retail 0004  en output\CEX\ y output\HEN\
echo        Si existe tu .ELF / .prx de la opcion [1], firma ese (con tus ediciones); si no, descifra el original.
echo     *  Opcion [9]: usa patches\EBOOT\ o patches\SPRX\ segun el destino del parche.
echo        Descifra si hace falta, comprueba SHA-256, aplica el parche y firma las tres ramas.
echo        Conserva input y verifica todo antes de copiar a output. Necesita Node.js y Git.
echo        Un .patch de fuentes necesita su .json y las fuentes de engine\patch-sources\.
echo.
echo   %cB%Firmas%cR%
echo     %cO%DEX%cR%   EBOOT: FSELF debug  (make_fself, 8000)    SPRX: retail 0004   (con [8]: debug 8000)
echo     %cG%CEX%cR%   EBOOT: retail 0004 comprimido (scetool)  SPRX: retail 0004
echo     %cY%HEN%cR%   identico a CEX  (mismo archivo, como el CEX-HEN de MW3 Synergy)
echo     %cD%Un SPRX debug 8000 solo carga en DEX; un SPRX retail vale en las tres ramas.%cR%
echo.
echo   %cB%Despues%cR%
echo     Copia output\^<RAMA^>\EBOOT y \SPRX a  Release\^<RAMA^>\COD_^<Juego^>\  y actualiza AGENTS.md y README.md.
echo     En la consola, los SPRX van en /dev_hdd0/tmp/  (todos los de la cadena de carga).
echo.
echo   %cB%Sin menu%cR%   MagicKey.cmd 1  /  2  /  3  /  4  /  8  /  9   %cD%(conserva tus editables)%cR%
exit /b 0

rem ======================================================================
rem  UTILIDADES
rem ======================================================================
:sig
rem Lee la firma de un archivo. SIG = DEX ^| RETAIL ^| ELF ^| UNKNOWN  y  KREV = key revision
set "SIG=UNKNOWN"
set "MAGIC="
set "KREV="
if not exist "%~1" exit /b 1
set "MK_FILE=%~f1"
for /f "usebackq tokens=1,2 delims=:" %%a in (`powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -Command "try{$f=[IO.File]::OpenRead($env:MK_FILE);$b=New-Object byte[] 16;[void]$f.Read($b,0,16);$f.Close();[BitConverter]::ToString($b,0,4).Replace('-','')+':'+[BitConverter]::ToString($b,8,2).Replace('-','')}catch{'ERR:ERR'}"`) do (
  set "MAGIC=%%a"
  set "KREV=%%b"
)
if /i "%MAGIC%"=="7F454C46" set "SIG=ELF"
if /i "%MAGIC%"=="53434500" set "SIG=RETAIL"
if /i "%MAGIC%"=="53434500" if /i "%KREV%"=="8000" set "SIG=DEX"
exit /b 0

:verify
rem verify  archivo_firmado  elf_origen  DEX^|RETAIL   ->  VER = OK ^| FALLO
set "VER=FALLO"
if not exist "%~1" exit /b 1
call :sig "%~1"
if not "%SIG%"=="%~3" exit /b 1
if not exist "%TMPV%" mkdir "%TMPV%"
del /q "%TMPV%\v.elf" 2>nul
if "%~3"=="DEX" "%ENG%\unfself.exe" "%~1" "%TMPV%\v.elf" >nul 2>&1
if "%~3"=="RETAIL" call :sce_dec "%~1" "%TMPV%\v.elf"
if not exist "%TMPV%\v.elf" exit /b 1
fc /b "%TMPV%\v.elf" "%~2" >nul 2>&1
if errorlevel 1 exit /b 1
set "VER=OK"
exit /b 0

:sce_dec
pushd "%ENG%"
"%ENG%\scetool.exe" -d "%~1" "%~2" >nul 2>&1
popd
exit /b 0

:sce_enc
pushd "%ENG%"
"%ENG%\scetool.exe" %RETAIL% --self-app-version=%APPVER% %CAPFLAGS% --encrypt "%~1" "%~2" >nul 2>&1
popd
exit /b 0

:detect_appver
rem detect_appver  elf_origen  EBOOT^|SPRX   ->  APPVER (del original firmado, si sigue al lado)
set "APPVER=%APPVER_DEF%"
set "REF="
if /i "%~2"=="SPRX"  set "REF=%~dpn1.sprx"
if /i "%~2"=="EBOOT" set "REF=%~dpn1.BIN"
if defined REF if exist "%REF%" (
  pushd "%ENG%"
  "%ENG%\scetool.exe" -i "%REF%" 2>nul | findstr /C:"Version   100.00" >nul && set "APPVER=0100000000000000"
  popd
)
if defined MK_APPVER set "APPVER=%MK_APPVER%"
exit /b 0

:header
echo   %cT%== MagicKey ^| %~1 ==%cR%
echo.
exit /b 0

:summary
set /a NT=NOK+NERR+NSKIP
if %NT%==0 echo   %cY%Nada que procesar.%cR% Revisa input\Eboot\^<DEX^|CEX^|HEN^>\ y input\SPRX\^<DEX^|CEX^|HEN^>\
if %NT%==0 exit /b 0
echo   Resultado:  %cG%%NOK% OK%cR%   %cE%%NERR% con error%cR%   %cY%%NSKIP% omitido(s)%cR%
exit /b 0

:wait
echo.
echo   %cD%Pulsa una tecla para volver al menu...%cR%
pause >nul
exit /b 0

:ensure_dirs
for %%K in (Eboot SPRX) do for %%T in (DEX CEX HEN) do if not exist "%IN%\%%K\%%T" mkdir "%IN%\%%K\%%T"
for %%T in (DEX CEX HEN) do for %%K in (EBOOT SPRX) do if not exist "%OUT%\%%T\%%K" mkdir "%OUT%\%%T\%%K"
for %%K in (EBOOT SPRX) do if not exist "%MK%\patches\%%K" mkdir "%MK%\patches\%%K"
exit /b 0

:check_engine
set "MISS="
for %%f in (scetool.exe zlib1.dll unfself.exe make_fself.exe data\keys data\ldr_curves data\vsh_curves) do call :check_file "%%f"
if defined MISS exit /b 1
exit /b 0

:check_file
if not exist "%ENG%\%~1" set "MISS=%~1"
if not exist "%ENG%\%~1" exit /b 0
for %%z in ("%ENG%\%~1") do if %%~zz==0 set "MISS=%~1 (0 bytes)"
exit /b 0

:fatal
echo.
echo   %cE%[ERROR]%cR%  Falta o esta vacio el motor:  engine\%MISS%
echo            Restauralo con:  git checkout -- "Tool/MagicKey/engine"
echo.
pause
endlocal
exit /b 1

:end
if exist "%TMPV%" rd /s /q "%TMPV%" 2>nul
endlocal & exit /b %MK_RC%
