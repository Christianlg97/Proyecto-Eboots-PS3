@echo off
setlocal EnableExtensions DisableDelayedExpansion
set "MK_CALLER=%CD%"
title MagicKey - EBOOT y SPRX para DEX / CEX / HEN
cd /d "%~dp0"

rem ======================================================================
rem  MagicKey
rem  Descifra EBOOT/SPRX firmados a ELF/PRX editables y los vuelve a
rem  firmar para las tres ramas: DEX, CEX y HEN.
rem
rem  Este .cmd es el menu. Las operaciones con archivos estan en
rem  engine\core.js (Node.js): descifrar, firmar, verificar, invertir y
rem  estado. engine\apply-patches.js [9] y engine\master-json.js [J]
rem  reutilizan ese mismo nucleo.
rem
rem  Motor (engine\): scetool, unfself, make_fself + data\keys
rem  Firmas verificadas contra los binarios del proyecto:
rem    DEX  EBOOT : make_fself -u        FSELF debug, key revision 8000
rem    CEX  EBOOT : scetool  RETAIL      retail 0004, comprimido
rem    HEN  EBOOT : identico a CEX       (como el CEX-HEN de MW3 Synergy)
rem    SPRX       : RETAIL en las 3 ramas (como todos los SPRX del proyecto)
rem  Invertir (opcion 8): cada EBOOT y SPRX firmado de input pasa a la
rem  firma contraria. Retail 0004 a debug 8000 (output\DEX) y debug 8000
rem  a retail 0004 (output\CEX y output\HEN).
rem
rem  Carpetas:  input\         todo junto: .BIN .ELF (EBOOT)  .sprx .prx (SPRX)
rem             output\DEX\    output\CEX\    output\HEN\   (EBOOT y SPRX juntos)
rem             patches\  config\  sin subcarpetas: el destino va en cada JSON
rem  La plataforma de origen se detecta por la firma, no por la carpeta.
rem
rem  Uso:  MagicKey.cmd          menu interactivo
rem        MagicKey.cmd 1..4, 8, 9  ejecuta esa opcion sin menu
rem        MagicKey.cmd export-json [archivo] / crear-json [maestro] / aplicar-json
rem  Version de app: se copia de la cabecera SELF del original firmado.
rem  Para forzarla:  set MK_APPVER=<16 hex>   y, si hace falta, set MK_CAPFLAGS=<64 hex>
rem ======================================================================

set "MK=%~dp0"
set "MK=%MK:~0,-1%"
set "ENG=%MK%\engine"
set "IN=%MK%\input"
set "OUT=%MK%\output"
set "CONFIG=%MK%\config"
set "PATCH=%MK%\patches"
rem Rutas alternativas para pruebas aisladas.
if defined MK_INPUT set "IN=%MK_INPUT%"
if defined MK_OUTPUT set "OUT=%MK_OUTPUT%"
if defined MK_CONFIG set "CONFIG=%MK_CONFIG%"
if defined MK_PATCHES set "PATCH=%MK_PATCHES%"
set "MK_RC=0"
set "OVR="
set "LEGACY_DONE="

for /f %%a in ('echo prompt $E^| cmd') do set "ESC=%%a"
set "cR=%ESC%[0m"
set "cB=%ESC%[1m"
set "cT=%ESC%[96m"
set "cG=%ESC%[92m"
set "cY=%ESC%[93m"
set "cE=%ESC%[91m"
set "cD=%ESC%[90m"
set "cO=%ESC%[38;5;208m"

set "AUTO=0"
if not "%~1"=="" set "AUTO=1"
call :ensure_dirs
call :check_engine
if errorlevel 1 goto :fatal
if "%AUTO%"=="0" goto :menu

if "%~1"=="1" call :op_decrypt
if "%~1"=="2" call :op_sign
if "%~1"=="3" call :op_convert
if "%~1"=="4" call :op_status
if "%~1"=="8" call :op_invert
if "%~1"=="9" call :op_patch
if /i "%~1"=="export-json" call :op_json_export "%~2"
if /i "%~1"=="crear-json" call :op_json_build "%~2"
if /i "%~1"=="aplicar-json" call :op_json_apply
set "MK_RC=%errorlevel%"
goto :end

rem ======================================================================
rem  MENU
rem ======================================================================
:menu
set "LEGACY_DONE="
set "OVR="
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
echo     %cT%[J]%cR%  JSON        %cD%exportar maestro completo, editar y crear parche%cR%
echo     %cT%[0]%cR%  Salir
echo.
choice /c 123456789J0 /n /m "    Elige una opcion: "
set "OPT=%errorlevel%"
if "%OPT%"=="11" goto :end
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
if "%OPT%"=="10" call :op_json_menu
if not "%OPT%"=="5" call :wait
goto :menu

rem ======================================================================
rem  [1] DESCIFRAR   [2] FIRMAR   [3] CONVERTIR   [4] ESTADO   [8] INVERTIR
rem  (el trabajo lo hace engine\core.js)
rem ======================================================================
:op_decrypt
call :header "1 - DESCIFRAR   (input a .ELF / .prx editables)"
call :ask_overwrite
call :core decrypt
exit /b %errorlevel%

:op_sign
call :header "2 - FIRMAR   (.ELF / .prx a output DEX + CEX + HEN)"
call :pre_output
call :core sign
exit /b %errorlevel%

:op_convert
call :header "1 - DESCIFRAR   (input a .ELF / .prx editables)"
call :pre_output
call :ask_overwrite
call :core decrypt
if errorlevel 1 exit /b 1
echo.
call :header "2 - FIRMAR   (.ELF / .prx a output DEX + CEX + HEN)"
call :core sign
exit /b %errorlevel%

:op_status
call :header "4 - ESTADO"
call :core status
exit /b %errorlevel%

:op_invert
call :header "8 - INVERTIR   (retail a debug  /  debug a retail)"
call :pre_output
call :core invert
exit /b %errorlevel%

:core
rem core  decrypt^|sign^|invert^|status   ->  node engine\core.js sobre input y output
call :need_node
if errorlevel 1 exit /b 1
node.exe "%ENG%\core.js" %1 "%IN%" "%OUT%" %OVR%
exit /b %errorlevel%

:ask_overwrite
rem Solo en el menu: pregunta una vez si se sobrescriben los editables existentes.
set "OVR="
if "%AUTO%"=="1" exit /b 0
set /a NEDIT=0
for %%F in ("%IN%\*.BIN") do if exist "%%~dpnF.ELF" call :ovr_item "%%~nF.ELF"
for %%F in ("%IN%\*.sprx") do if exist "%%~dpnF.prx" call :ovr_item "%%~nF.prx"
if %NEDIT%==0 exit /b 0
choice /c SN /n /m "           Sobrescribirlos con un descifrado nuevo? [S/N] "
if not errorlevel 2 set "OVR=--overwrite"
echo.
exit /b 0

:ovr_item
if %NEDIT%==0 echo   %cY%[?]%cR%      Ya existen editables que pueden tener tus ediciones:
set /a NEDIT+=1
echo            %~1
exit /b 0

:pre_output
rem Avisa si output conserva archivos de otra pasada; en el menu ofrece vaciarlo.
set /a NOLD=0
for %%T in (DEX CEX HEN) do for %%F in ("%OUT%\%%T\*") do call :count_old "%%~nxF"
if %NOLD%==0 exit /b 0
if "%AUTO%"=="0" goto :pre_output_ask
echo   %cY%[AVISO]%cR%  output ya tiene archivos de pasadas anteriores: %NOLD%. Se sobrescriben los del mismo nombre y el resto se queda.
echo.
exit /b 0
:pre_output_ask
echo   %cY%[?]%cR%      output ya tiene archivos de pasadas anteriores: %NOLD%. Podrian mezclarse con esta pasada.
choice /c SN /n /m "           Vaciar output antes de seguir? [S/N] "
if not errorlevel 2 call :clean_out
echo.
exit /b 0

:count_old
if /i "%~1"==".gitkeep" exit /b 0
if /i "%~1"=="desktop.ini" exit /b 0
set /a NOLD+=1
exit /b 0

rem ======================================================================
rem  [9] PARCHEAR  (trabajo temporal; input se conserva)
rem ======================================================================
:op_patch
call :header "9 - PARCHEAR   (descifrar, parchear y firmar)"
call :pre_output
call :need_node
if errorlevel 1 exit /b 1
node.exe "%ENG%\apply-patches.js" "%MK%" "%IN%" "%OUT%"
exit /b %errorlevel%

rem ======================================================================
rem  [J] JSON MAESTRO
rem ======================================================================
:op_json_menu
call :header "J - JSON MAESTRO"
echo     [1] Exportar imagen completa, instrucciones y textos a config
echo     [2] Crear parche JSON desde los maestros editados
echo     [3] Aplicar solo parches JSON de patches y firmar en output
echo     [0] Volver
echo.
choice /c 1230 /n /m "    Elige: "
set "JOPT=%errorlevel%"
if "%JOPT%"=="1" call :op_json_export
if "%JOPT%"=="2" call :op_json_build
if "%JOPT%"=="3" call :op_json_apply
exit /b %errorlevel%

:op_json_export
call :need_node
if errorlevel 1 exit /b 1
set "JSONFILE=%~1"
if "%AUTO%"=="0" echo   Ruta del SPRX/BIN/PRX/ELF; Enter usa todos los archivos de input.
if "%AUTO%"=="0" set /p "JSONFILE=    Archivo: "
set "JSONFILE=%JSONFILE:"=%"
node.exe "%ENG%\master-json.js" export "%MK%" "%IN%" "%CONFIG%" "%PATCH%" "%JSONFILE%"
exit /b %errorlevel%

:op_json_build
call :need_node
if errorlevel 1 exit /b 1
node.exe "%ENG%\master-json.js" build "%MK%" "%IN%" "%CONFIG%" "%PATCH%" "%~1"
exit /b %errorlevel%

:op_json_apply
call :pre_output
call :need_node
if errorlevel 1 exit /b 1
node.exe "%ENG%\apply-patches.js" "%MK%" "%IN%" "%OUT%" json-only
exit /b %errorlevel%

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
for %%f in ("%IN%\*.ELF" "%IN%\*.prx") do (del /q "%%~ff" & set /a ND+=1)
echo   %cG%[OK]%cR%  editables borrados: %ND% archivo(s).
exit /b 0

:op_help
call :header "7 - AYUDA"
echo   %cB%Flujo%cR%
echo     1. Pon todo en  input\  sin subcarpetas:  EBOOT  .BIN / .ELF     SPRX  .sprx / .prx
echo        Da igual de que rama venga: MagicKey detecta DEX (8000) o retail (0004) por la firma.
echo     2. Opcion [1]: crea  EBOOT.ELF  y  ^<nombre^>.prx  junto al original. Editalos ahi.
echo     3. Opcion [2]: firma los .ELF / .prx en  output\DEX\  output\CEX\  output\HEN\
echo        (EBOOT y SPRX juntos) y verifica cada salida descifrandola y comparandola.
echo        Si output tiene archivos de otra pasada, MagicKey ofrece vaciarlo antes.
echo     *  Opcion [3]: hace 1 + 2 de golpe. Sirve para pasar un EBOOT DEX a CEX / HEN sin editarlo.
echo     *  Opcion [8]: cada EBOOT y SPRX firmado de input pasa a la firma CONTRARIA:
echo          retail 0004 -^> debug 8000   en output\DEX\
echo          debug 8000  -^> retail 0004  en output\CEX\ y output\HEN\
echo        Si existe tu .ELF / .prx de la opcion [1], firma ese (con tus ediciones); si no, descifra el original.
echo     *  Opcion [9]: aplica los parches de patches\ (cada receta indica si es para EBOOT o SPRX).
echo        Descifra si hace falta, comprueba SHA-256, aplica el parche y firma las tres ramas.
echo        Conserva input y verifica todo antes de copiar a output. Los parches de fuentes usan Git.
echo        Un .patch de fuentes necesita su .json y las fuentes de engine\patch-sources\.
echo     *  Opcion [J]: exporta un JSON maestro completo a config\.
echo        Edita labels[].text, crea el parche JSON y aplicalo con [J] / [3].
echo        El maestro incluye todos los bytes y una vista PowerPC; no recupera C/C++.
echo        Ordenar el JSON no cambia el orden del menu en la consola.
echo.
echo   %cB%Firmas%cR%
echo     %cO%DEX%cR%   EBOOT: FSELF debug  (make_fself, 8000)    SPRX: retail 0004   (con [8]: debug 8000)
echo     %cG%CEX%cR%   EBOOT: retail 0004 comprimido (scetool)  SPRX: retail 0004
echo     %cY%HEN%cR%   identico a CEX  (mismo archivo, como el CEX-HEN de MW3 Synergy)
echo     %cD%Un SPRX debug 8000 solo carga en DEX; un SPRX retail vale en las tres ramas.%cR%
echo     %cD%La version de app se copia de la cabecera del original firmado; sin original, 01.00.%cR%
echo.
echo   %cB%Requisitos%cR%  Node.js en PATH para todas las opciones de archivos; Git para parches de fuentes.
echo.
echo   %cB%Despues%cR%
echo     Copia output\^<RAMA^>\ a  Release\^<entrega^>\  con su LEEME.md y actualiza AGENTS.md y README.md.
echo     En la consola, los SPRX van en /dev_hdd0/tmp/  (todos los de la cadena de carga).
echo.
echo   %cB%Sin menu%cR%   MagicKey.cmd 1  /  2  /  3  /  4  /  8  /  9   %cD%(conserva tus editables)%cR%
echo                        export-json [archivo]  /  crear-json [maestro]  /  aplicar-json
exit /b 0

rem ======================================================================
rem  UTILIDADES
rem ======================================================================
:header
echo   %cT%== MagicKey ^| %~1 ==%cR%
echo.
rem Aviso, una vez por operacion, para quien siga usando las subcarpetas antiguas.
if defined LEGACY_DONE exit /b 0
set "LEGACY_DONE=1"
for %%K in (Eboot SPRX) do if exist "%IN%\%%K\" call :legacy "input\%%K" input
for %%K in (EBOOT SPRX) do if exist "%PATCH%\%%K\" call :legacy "patches\%%K" patches
for %%K in (EBOOT SPRX) do if exist "%CONFIG%\%%K\" call :legacy "config\%%K" config
exit /b 0

:legacy
echo   %cY%[AVISO]%cR%  %~1\ es de la estructura anterior y no se lee. Mueve sus archivos a %~2\
exit /b 0

:need_node
where node.exe >nul 2>&1
if not errorlevel 1 exit /b 0
echo   %cE%[ERROR]%cR%  MagicKey necesita Node.js instalado y disponible en PATH. Descargalo de nodejs.org
exit /b 1

:wait
echo.
echo   %cD%Pulsa una tecla para volver al menu...%cR%
pause >nul
exit /b 0

:ensure_dirs
for %%D in ("%IN%" "%OUT%\DEX" "%OUT%\CEX" "%OUT%\HEN" "%PATCH%" "%CONFIG%") do if not exist "%%~D" mkdir "%%~D"
exit /b 0

:check_engine
set "MISS="
for %%f in (scetool.exe zlib1.dll unfself.exe make_fself.exe core.js data\keys data\ldr_curves data\vsh_curves) do call :check_file "%%f"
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
if "%AUTO%"=="0" pause
endlocal
exit /b 1

:end
endlocal & exit /b %MK_RC%
