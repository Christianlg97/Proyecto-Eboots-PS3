# 🤖 AGENTS.md — Mapa del proyecto para IAs

> **LÉEME ANTES DE EXPLORAR.** Este archivo describe el repositorio completo.
> Con él no necesitas `grep`, `find` ni leer archivos para orientarte.
> Casi todo el repo son **binarios firmados/cifrados**: buscar texto en ellos solo gasta tokens.

---

## 0 · Protocolo rápido (TL;DR)

1. **Ubica archivos con este mapa** (§3 y §4). Si sospechas cambios: `git ls-files` (barato) y compara con §4.
2. **No hagas `grep`/`Read` sobre** `*.BIN`, `*.sprx`, `*.exe`, `*.dll`, `*.rar`, `*.dds`, `data/*`. Son binarios o claves.
3. **Qué carga cada EBOOT en la consola** → §4.1 (ya verificado; no hace falta descifrar nada).
4. **¿Trabajo para HEN?** Lee §5 (preparación para HEN) antes de tocar nada.
5. **¿Descifrar, editar o re-firmar un EBOOT/SPRX?** Usa **MagicKey** (§6), no comandos sueltos.
6. **Si cambias estructura o binarios, actualiza este archivo y el README** (§12). Es la fuente de verdad.

---

## 1 · Qué es

Repositorio de trabajo para **EBOOT.BIN y SPRX modificados (mod menus) de Call of Duty en PS3**.
Cada juego tiene **bases**, una por menú, con el EBOOT y los SPRX que utiliza. Desde la reestructuración de `2e7598a`,
las cinco bases de `main` contienen **un EBOOT DEX por base**. Los siete SPRX versionados usan firma retail.
CEX y HEN son destinos de MagicKey y de `Release/`, sin EBOOT versionados para esas plataformas.

| Plataforma | Consola | Firma del EBOOT | Estado en las bases |
|---|---|---|---|
| 🟠 `DEX` | Consola DEX o CFW **Rebug** en modo DEX | `0x8000` debug | Las cinco bases tienen EBOOT DEX |
| 🟢 `CEX` | Retail con CFW | `0x0004` retail | Salida de MagicKey, pendiente de validar por base |
| 🟡 `HEN` | Retail con PS3HEN (sin CFW) | `0x0004` retail | Salida de MagicKey, pendiente de validar por base |

| Juego | Carpeta | Bases |
|---|---|---|
| CoD: Modern Warfare 3 | `COD_Mw3/` | `Base 1 (Eternal)` · `Base 2 (Synergy)` |
| CoD: Ghosts | `COD_Ghost/` | `Base 1 (Eternal)` · `Base 2 (Synergy)` |
| CoD: Black Ops | `COD_BlackOps/` | `Base 1 (Vortex)` |

Herramientas: **MagicKey** (§6, propia: descifra y firma para las 3 ramas) y **TrueAncestor SELF Resigner v1.98** (original, interactivo).
`Release/` guarda los paquetes terminados, **una carpeta por entrega** con su `LEEME.md`: `Release/xXKinkModZXx/` es la vigente (MW3 Eternal traducido, versión **1.7**) y `Release/Eternal_Fixed/` la anterior (1.0). El árbol antiguo `Release/{CEX,DEX,HEN}/<COD_Juego>/{EBOOT,SPRX}/` se retiró en `4a4ba2c`.
`COD_Mw2/` se retiró a propósito en `c511ae1`.

---

## 2 · Entorno y colaboración

- **SO**: Windows 11 · shell **Git Bash** (sintaxis POSIX, rutas con `/`).
- **No hay Python** (el alias de `python` abre la Microsoft Store). Tampoco `strings`.
  Disponibles: `git`, `xxd`, `md5sum`, `file`, `find`, `head`, `od`, `cmp`, `powershell`.
- **Rutas con espacios, `+` y paréntesis** (`COD_Mw3/Base 1 (Eternal)/EBOOT/`) → **siempre entre comillas**.
- `core.autocrlf=true` · `.gitattributes` fuerza **CRLF en `*.cmd`/`*.bat`**, LF en `*.patch` y marca los binarios como `binary`. Los diffs conservan el espacio de sus líneas de contexto vacías (`whitespace=-blank-at-eol`).
- Rama `main` · remoto `origin` = `github.com/Christianlg97/Proyecto-Eboots-PS3`.
- 👥 **Carpeta de trabajo compartida**: la raíz del proyecto está en Google Drive (*Nube Comunitaria*) y
  **todo el equipo hace commit desde esta misma carpeta**. El índice y `.git/` son compartidos:
  - Ejecuta `git status` antes de empezar: puede haber cambios (o una reestructuración) de otra persona en curso.
  - No dejes cambios a medias en el índice; haz commit o `git restore --staged` al terminar.
  - Drive mete `desktop.ini` dentro de `.git/` → §10.
- **Convención de commits**: español, primera persona, empezando con `- `.
  Ej.: `- Añado la variante HEN de Ghosts y actualizo AGENTS.md`.

---

## 3 · Árbol anotado

```text
Proyecto Eboots PS3/
├── AGENTS.md · CLAUDE.md · GEMINI.md · .github/copilot-instructions.md   ← mapa IA + punteros
├── README.md · .gitignore · .gitattributes · Fix_desktop_ini(commits).cmd
├── 8 scripts .ps1 de análisis local de ELF/PRX (§7)
│
├── COD_Mw3/
│   ├── Base 1 (Eternal)/
│   │   ├── EBOOT/EBOOT.BIN               🟠 DEX multirregión
│   │   └── SPRX/MW3Eternal.sprx          🟢 retail
│   ├── Base 2 (Synergy)/
│   │   ├── EBOOT/DEX/EBOOT.BIN           🟠 DEX
│   │   └── SPRX/MW3_Synergy.sprx         🟢 retail
│   └── Eternal MW3 Free_Estable_BACKUP.rar  copia archivada
│
├── COD_BlackOps/
│   └── Base 1 (Vortex)/
│       ├── EBOOT/EBOOT.BIN               🟠 DEX
│       └── SPRX/Vortex/                  ← árbol de /dev_hdd0/tmp/Vortex/
│           ├── Key.txt                   ⛔ posible clave de licencia, no leer ni citar
│           └── BO1/
│               ├── BO1.sprx              🟢 retail
│               ├── Background/           8 fondos .dds
│               ├── Configurations/BRYAN.ini
│               └── Stats/                solo .gitkeep
│
├── COD_Ghost/
│   ├── Base 1 (Eternal)/
│   │   ├── EBOOT/EBOOT.BIN               🟠 DEX
│   │   └── SPRX/                         Ghosts_Eternal.sprx · Ghosts_Eternal_original.sprx
│   └── Base 2 (Synergy)/
│       ├── EBOOT/EBOOT.BIN               🟠 DEX
│       └── SPRX/                         Ghosts_Synergy.sprx → Synergy_original.sprx
│
├── Release/                             paquetes terminados, uno por entrega
│   ├── xXKinkModZXx/                    🟢 vigente · MW3 Eternal 1.7 (es/autoload/nombres) + LEEME.md
│   │   ├── MW3Eternal.sprx              retail `0004` · parche sobre el SPRX de la base
│   │   └── EBOOT.BIN                    copia del EBOOT DEX de la base, sin cambios
│   └── Eternal_Fixed/                   entrega anterior (1.0) · incluye sin_autoload/
│
└── Tool/
    ├── MW3_Eternal/estabilidad-1.8.patch  cambios de código para perfiles manuales y nombres
    ├── MagicKey/                         🔑 motor propio → §6
    │   ├── MagicKey.cmd                   menú [0–9] · modos sin menú 1, 2, 3, 4, 8 y 9 · CRLF
    │   ├── engine/                        scetool · zlib1.dll · unfself · make_fself · data/
    │   │   ├── apply-patches.js            coordina [9] con las rutinas de MagicKey
    │   │   └── patch-sources/mw3-eternal/ fuentes de partida: patch_mw3_v6.js · texts.js · prx.js
    │   ├── patches/{EBOOT,SPRX}/          .patch + .json · 1.8 instalado solo en SPRX/
    │   ├── patches/README.md              instrucciones y formato de recetas
    │   ├── tests/patching.test.js         pruebas reales, con escrituras solo en TEMP
    │   ├── input/Eboot/{DEX,CEX,HEN}/      EBOOT firmado → <nombre>.ELF editable
    │   ├── input/SPRX/{DEX,CEX,HEN}/       SPRX firmado → <nombre>.prx editable
    │   └── output/{DEX,CEX,HEN}/{EBOOT,SPRX}/
    │
    └── TrueAncestor SELF Resigner/       (v1.98)
        ├── resigner.exe                  menú interactivo (no ejecutar sin pedirlo)
        ├── history.txt                   changelog v1.0 → v1.98
        ├── data/                         claves y curvas de scetool
        ├── tool/                         ejecutables y dependencias del resigner
        └── raps/ · self/ · temp/          licencias · entrada por lotes · intermedios
```

**Rutas de trabajo** (respeta mayúsculas, espacios y paréntesis en scripts):

| Ámbito | Patrón | Ejemplo |
|---|---|---|
| Base | `COD_<Juego>/Base N (<Menú>)` · **N se numera por juego** | `COD_BlackOps/Base 1 (Vortex)` |
| EBOOT DEX | `EBOOT/EBOOT.BIN` en cuatro bases | `COD_Ghost/Base 2 (Synergy)/EBOOT/EBOOT.BIN` |
| EBOOT DEX de MW3 Synergy | `EBOOT/DEX/EBOOT.BIN` | `COD_Mw3/Base 2 (Synergy)/EBOOT/DEX/EBOOT.BIN` |
| SPRX | `SPRX/*.sprx` o el árbol que va en `/dev_hdd0/tmp/` | `SPRX/MW3_Synergy.sprx` · `SPRX/Vortex/BO1/BO1.sprx` |
| Nuevas variantes por plataforma | `EBOOT/<VARIANTE>/EBOOT.BIN` y `SPRX/<VARIANTE>/` si cambian los módulos | `EBOOT/HEN/EBOOT.BIN` |
| Release | `Release/<nombre de la entrega>/` con su `LEEME.md` | `Release/xXKinkModZXx/MW3Eternal.sprx` |

El EBOOT de MW3 Synergy conserva su subcarpeta `DEX/`. Consulta el inventario antes de construir rutas automáticamente.

---

## 4 · Inventario de binarios

Los cinco EBOOT y los siete SPRX son SELF de tipo APP. La cabecera empieza por `SCE\0` (`53434500`).
La *key revision* (offset `0x08`) es `0x8000` para los EBOOT DEX y `0x0004` para los SPRX retail.
El Auth ID registrado para estos binarios es `0x1010000001000003`.

| Juego | Base | Archivo relativo a la base | Bytes | Firma | MD5 (8) |
|---|---|---|---:|---|---|
| MW3 | `Base 1 (Eternal)` | `EBOOT/EBOOT.BIN` | 7 580 632 | `0x8000` debug | `cd40f3d7` |
| MW3 | `Base 1 (Eternal)` | `SPRX/MW3Eternal.sprx` | 160 120 | `0x0004` retail | `473d5caf` |
| MW3 | `Base 2 (Synergy)` | `EBOOT/DEX/EBOOT.BIN` | 7 580 632 | `0x8000` debug | `21cd3aed` |
| MW3 | `Base 2 (Synergy)` | `SPRX/MW3_Synergy.sprx` | 149 232 | `0x0004` retail | `7de2a37a` |
| Black Ops | `Base 1 (Vortex)` | `EBOOT/EBOOT.BIN` | 11 908 448 | `0x8000` debug | `b0792a0a` |
| Black Ops | `Base 1 (Vortex)` | `SPRX/Vortex/BO1/BO1.sprx` | 472 624 | `0x0004` retail | `ac500399` |
| Ghosts | `Base 1 (Eternal)` | `EBOOT/EBOOT.BIN` | 11 777 080 | `0x8000` debug | `eac0d8b4` |
| Ghosts | `Base 1 (Eternal)` | `SPRX/Ghosts_Eternal.sprx` | 20 896 | `0x0004` retail | `04e86cbb` |
| Ghosts | `Base 1 (Eternal)` | `SPRX/Ghosts_Eternal_original.sprx` | 168 928 | `0x0004` retail | `f8f4de84` |
| Ghosts | `Base 2 (Synergy)` | `EBOOT/EBOOT.BIN` | 11 777 080 | `0x8000` debug | `c431cf24` |
| Ghosts | `Base 2 (Synergy)` | `SPRX/Ghosts_Synergy.sprx` | 6 161 | `0x0004` retail | `0e054b27` |
| Ghosts | `Base 2 (Synergy)` | `SPRX/Synergy_original.sprx` | 226 320 | `0x0004` retail | `82eb06b4` |

- **Archivo de respaldo** `COD_Mw3/Eternal MW3 Free_Estable_BACKUP.rar` · 9 359 971 B · MD5 `f8cd42ad` · contenido sin inspeccionar.
- **Datos de Vortex** · ocho fondos `.dds` de 524 416 B, `Configurations/BRYAN.ini`, `Stats/.gitkeep` y `Key.txt`. Consulta las reglas de §11 antes de manipular las claves.
- **Motor de MagicKey** · `engine/` incluye sus propias copias de las dependencias de TrueAncestor.

### 4.1 · Cadena de carga en la consola

Las rutas son relativas a **`/dev_hdd0/tmp/`**. 🔗 indica un cargador.
Las cadenas proceden del análisis previo de los mismos binarios. Los archivos actuales se identificaron por MD5 y por sus objetos de Git.

| Juego | Base DEX | El EBOOT carga | Segundo SPRX | Datos del menú |
|---|---|---|---|---|
| MW3 | `Base 1 (Eternal)` | `MW3Eternal.sprx` | — | `Eternal_Engine/MW3/` |
| MW3 | `Base 2 (Synergy)` | `MW3_Synergy.sprx` | — | `Synergy_Framework/MW3/` |
| Black Ops | `Base 1 (Vortex)` | `Vortex/BO1/BO1.sprx` | — | árbol `Vortex/` |
| Ghosts | `Base 1 (Eternal)` | `Ghosts_Eternal.sprx` 🔗 | Carga de `Ghosts_Eternal_original.sprx` por confirmar | `Eternal_Engine/Ghosts/` (según `_original`) |
| Ghosts | `Base 2 (Synergy)` | `Ghosts_Synergy.sprx` 🔗 | `Synergy_original.sprx` | `Synergy_Framework/Ghosts/` |

Copia todos los SPRX de la cadena a `/dev_hdd0/tmp/` y conserva el árbol `Vortex/BO1/` para Vortex.
Incluye ambos SPRX de Ghosts Eternal al preparar un paquete de esa base. El cargador carece de rutas legibles y su segunda etapa sigue pendiente de confirmar.

### 4.2 · Hallazgos sobre los binarios y antecedentes

- **EBOOT multirregión**. Los de MW3 contienen `BLUS30838`, `BLES01428`–`BLES01434`, `BLJM60404`, `BLJM60422`. El de Black Ops contiene `BLUS30591`, `BLES01031`–`BLES01035`, `BLES01105`, `BLJM60286` y `BLJM60287`.
- **MW3 Eternal**. El EBOOT actual es idéntico al de las antiguas carpetas `BLES` y `BLUS30838`. Su SPRX coincide con el DEX documentado en `b6ec93e`.
- **MW3 DEX Eternal y Synergy**. Comparten EBOOT de base. Difieren en la cabecera SCE y el SPRX que cargan.
- **Ghosts Synergy**. El EBOOT apunta a `Ghosts_Synergy.sprx`. La cadena `Ghosts_Eternal.sprx` permanece en el ELF sin uso.
- **Comparaciones históricas**. Los antiguos EBOOT retail de MW3 Synergy, Black Ops Vortex y ambas bases de Ghosts descifraban al mismo ELF que los DEX respectivos. MW3 Eternal HEN tenía un ELF distinto que cargaba `EternalPaste.sprx` → `EternalMW3.sprx`. Las variantes históricas `HEN` y `HEN + XUID` eran idénticas entre sí. El inventario y los resultados de esa etapa están en `8bcf10f:AGENTS.md`.

---

## 5 · 🟡 Preparar una variante HEN

Las bases actuales aportan el **EBOOT DEX `0x8000`** y los SPRX **retail `0x0004`**. Para PS3HEN, prepara un EBOOT
retail con MagicKey. La verificación de MagicKey comprueba el contenido del ejecutable. La compatibilidad se confirma en una consola con PS3HEN.

1. Copia el EBOOT de la base a `Tool/MagicKey/input/Eboot/DEX/`.
2. Usa **[3] Convertir** para generar `output/HEN/EBOOT/EBOOT.BIN` con el mismo ELF si partes de un espacio de trabajo sin editables previos. Si la variante requiere otro cargador, usa **[1] Descifrar**, edita el ELF y usa **[2] Firmar**.
3. Reúne los SPRX retail de la cadena (§4.1). Para regenerarlos, usa **[3]** o **[1] + [2]** con esos módulos. **[8] Invertir** convierte los SPRX retail a debug `0x8000`, exclusivo de DEX.
4. Revisa con **[4] Estado** que el EBOOT y los SPRX que vas a distribuir indiquen `0004`. Prueba la cadena completa en una consola HEN.
5. Guarda la nueva variante en la base según §3 y copia el paquete a `Release/<nombre de la entrega>/` con su `LEEME.md`. Registra en el mismo commit las rutas, las firmas, la cadena y el resultado de la prueba (§12).

La salida CEX de MagicKey es idéntica a la salida HEN. Un paquete validado en CEX va a su propia carpeta de `Release/`, indicando la plataforma en el `LEEME.md`.

---

## 6 · 🔑 MagicKey (descifrar / editar / firmar para DEX · CEX · HEN)

Motor propio en `Tool/MagicKey/`. Autocontenido: su `engine/` lleva todo lo necesario (no depende de TrueAncestor).
Lee y genera archivos de trabajo en `input/` y `output/`. Usa `%TEMP%\MagicKey_verify` para verificar. Las copias desde las bases y hacia `Release/` son manuales.

### 6.1 · Uso

| Opción | Qué hace | Modo sin menú |
|---|---|---|
| **[1] Descifrar** | Cada `input/Eboot/<T>/*.BIN` → `<nombre>.ELF` y cada `input/SPRX/<T>/*.sprx` → `<nombre>.prx`, **junto al original** | `MagicKey.cmd 1` |
| **[2] Firmar** | Cada `.ELF`/`.prx` de `input/` → `output/{DEX,CEX,HEN}/{EBOOT,SPRX}/<nombre>.BIN\|.sprx` y **verifica** cada salida | `MagicKey.cmd 2` |
| **[3] Convertir** | Ejecuta [1] y [2] en secuencia. Firma también los editables que ya existan. | `MagicKey.cmd 3` |
| **[4] Estado** | Lista `input/` y `output/` con la firma detectada de cada archivo | `MagicKey.cmd 4` |
| **[8] Invertir** | Cada `*.BIN`/`*.sprx` **firmado** de `input/` → **firma contraria**: retail `0004` → FSELF `8000` en `output/DEX/{EBOOT,SPRX}/` (**SPRX incluidos**) · debug `8000` → retail `0004` en `output/CEX/` y `output/HEN/`. Firma el `.ELF`/`.prx` de [1] si existe (con ediciones); si no, descifra a `%TEMP%`. Verifica como [2] | `MagicKey.cmd 8` |
| **[9] Parchear** | Copia entradas a TEMP, descifra si hace falta, aplica `.patch` con su receta al ELF/PRX compatible y firma/verifica las tres plataformas antes de copiar a `output/`. Conserva `input/`; el editable existente tiene prioridad. Necesita Node.js y Git. | `MagicKey.cmd 9` |
| [5] Carpeta · [6] Limpiar · [7] Ayuda | Abre el Explorador, permite vaciar `output` o borrar editables, y muestra la ayuda. [6] confirma el borrado de editables. | solo menú |

- `<T>` es la plataforma de origen (`DEX`, `CEX`, `HEN`). Para las bases actuales, agrupa el EBOOT y sus SPRX en `DEX`. MagicKey distingue el FSELF `8000` del SELF retail por la cabecera. Un SPRX retail de una base DEX puede generar el aviso de firma esperada y se procesa como retail.
- `input/SPRX/<T>/` solo procesa `*.sprx` sueltos (no subcarpetas): para Vortex copia `BO1.sprx` y vuelve a colocarlo en `Vortex/BO1/`.
- Descifrado: `8000` → `unfself` · `0004`/retail → `scetool -d` · ya ELF → se copia. NPDRM (PSN) no soportado → TrueAncestor.
- [1] pregunta antes de sobrescribir un `.ELF` o `.prx` existente en el menú interactivo. En modo sin menú conserva ese editable. [3] puede firmarlo en el segundo paso.
- Verificación de [2] y [8]. MagicKey comprueba el tipo de firma (DEX o retail), descifra la salida a `%TEMP%\MagicKey_verify` y compara el ELF/PRX con el original mediante `fc /b`. Para HEN comprueba que la copia coincide con la salida CEX. Muestra `verificado` o `FALLO` por plataforma.
- [2] y [8] pueden sobrescribir un archivo de `output/` con el mismo nombre. Procesa una base por pasada si los EBOOT se llaman `EBOOT.BIN`. En [8], MagicKey avisa si dos entradas coinciden en la misma ruta de salida durante esa pasada.
- [2] y [8] comparten las subrutinas de firma `:sign_retail` (CEX + HEN) y `:sign_debug` (FSELF `8000`).
- El contenido de `input/` y `output/` está **ignorado por git** (solo se versionan las carpetas con `.gitkeep`).
- [9] usa `patches/EBOOT/` solo para ELF de EBOOT y `patches/SPRX/` solo para PRX de módulos. Cada `.patch` de fuentes necesita su `.json` homónimo y las fuentes completas en `engine/patch-sources/`. Formato y uso: `patches/README.md`.
- [9] incluye `patches/SPRX/estabilidad-1.8.patch`, sincronizado con `Release/xXKinkModZXx/estabilidad-1.8.patch` y `Tool/MW3_Eternal/estabilidad-1.8.patch` (`SHA-256 1663e989…` del diff), con fuentes recuperadas y comprobadas contra los hashes Git de partida. Cambia **solo MW3 Eternal SPRX**. Acepta el PRX original (`SHA-256 b75555aa…`), la entrega exacta 1.7 (`a5b3259f…`) y la primera instantánea 1.8 (`70c4f26e…`); detecta el resultado actualizado (`c7e62628…`) ya aplicado. Para revisiones reconocidas reconstruye desde el SPRX original de la base tras verificar su PRX; no admite modificaciones desconocidas con el nombre de destino.
- Nombres de la 1.8: 52 del equipo + 201 del diccionario = 253 únicos; todos con guion y 73 con números. Máximos de 15 caracteres por nombre y 4 por insignia. Se verifican 2.464 configuraciones con adornos y los huecos reales de las 201 cadenas del PRX. Autor actualizado: `XxKnario97xX`. La prueba PS3 sigue pendiente.
- [9] mantiene el ELF/PRX de archivos ajenos al parche y solo convierte sus firmas. Rechaza colisiones de nombres entre plataformas. Los errores previos a la copia final dejan intactas las salidas anteriores. [1], [2], [3] y [9] devuelven un código distinto de cero ante errores.
- Pruebas: `node --test Tool/MagicKey/tests/patching.test.js`. Comprueban descifrado, parcheo, las tres firmas, app version, original y 1.7, editables y rechazo de errores. Solo escriben en TEMP; no sustituyen la prueba PS3 de la 1.8.
- `MK_INPUT` y `MK_OUTPUT` permiten a [9] aislar las llamadas internas a [1]/[2]; no alteran las rutas por defecto cuando no se definen.

### 6.2 · Salidas por rama

| Rama | EBOOT | SPRX |
|---|---|---|
| 🟠 DEX | FSELF `8000` (`make_fself -u`) · mismo tamaño que los DEX del repo | retail `0004` (como todos los SPRX del repo) · con **[8]**: FSELF `8000` |
| 🟢 CEX | retail `0004` comprimido (`scetool`) | retail `0004` |
| 🟡 HEN | **mismo archivo que CEX** | retail `0004` |

En las pruebas anteriores a la reestructuración, la conversión DEX→CEX de MW3 Synergy dio **el mismo tamaño** (3 911 248 B) que el antiguo `CEX-HEN` y descifró al **mismo ELF**. En Ghosts, la prueba CEX produjo un archivo unos 1,4 KB más pequeño que el de referencia, con ELF idéntico.

Pruebas históricas de [8]: MW3 Synergy `CEX-HEN` → debug da **el mismo tamaño** (7 580 632 B) que el `DEX` del repo y el mismo ELF;
la cabecera SCE (< `0x900`) difiere en ~630 B porque `make_fself` mete claves aleatorias. Ghosts Synergy `dex` → retail
descifra al mismo ELF que el `cex`. `make_fself -u` acepta PRX: el SPRX debug conserva auth `1010000001000003`, vendor
`01000002` y tipo APP, y `unfself` devuelve el PRX byte a byte. **El md5 nunca coincide**: ni `make_fself` ni `scetool`
son deterministas (firmar dos veces el mismo ELF da archivos distintos). Un SPRX `8000` **solo carga en DEX**.

### 6.3 · Comandos internos (para depurar)

```bat
:: desde engine\ (scetool busca data\keys en el directorio actual), SIEMPRE con ruta completa al .exe
"%ENG%\scetool.exe" -d "<retail>" "<salida.elf>"
"%ENG%\unfself.exe" "<fself 8000>" "<salida.elf>"
"%ENG%\make_fself.exe" -u "<entrada.elf>" "<EBOOT.BIN DEX>"
"%ENG%\scetool.exe" --sce-type=SELF --compress-data=TRUE --key-revision=04 --self-auth-id=1010000001000003 ^
  --self-vendor-id=01000002 --self-type=APP --self-app-version=0001000000000000 --self-add-shdrs=TRUE ^
  --self-ctrl-flags=4000000000000000000000000000000000000000000000000000000000000002 --encrypt "<in>" "<out>"
```

⚠ **`--self-app-version` no es igual en todo el repo**: los SPRX de MW3 (Eternal y Synergy) son `0100000000000000`
(**100.00**) y el resto `0001000000000000` (**01.00**). MagicKey ya no lo fija: `:detect_appver` lee el original
firmado que quede junto al `.ELF`/`.prx` (`<nombre>.sprx` o `<nombre>.BIN`) y reutiliza su valor; si no está, usa
`01.00`. Se puede forzar con `set MK_APPVER=<16 hex>` (y `set MK_CAPFLAGS=<64 hex>`) antes de llamar al script.
Los `unknown_3`/`unknown_4` de los capability flags **no se replican**: en cada original traen basura distinta
(incluso texto ASCII suelto) y lo que importa, `Flags 0x7B`, ya es el valor por defecto de `scetool`.

### 6.4 · Al editar `MagicKey.cmd` (importante para IAs)

- **Debe quedar en CRLF.** Con LF, `cmd` salta a etiquetas equivocadas (`no encuentra la etiqueta`, menús que no tocan).
  El Edit de muchas IAs y el `sed -i` de Git Bash **guardan LF**. Después de editar, siempre:
  `sed -i 's/\r$//; s/$/\r/' MagicKey.cmd` y comprueba `tr -cd '\r' < MagicKey.cmd | wc -c` = nº de líneas.
- **Solo ASCII** (sin tildes): la consola usa la página de códigos OEM.
- En `echo`, escapa `^>` `^<` `^|` `^&`. **Nunca** pases `>` dentro de un argumento a `:header` u otra subrutina que lo haga `echo`
  (se convierte en redirección y crea archivos sueltos).
- Llama a los `.exe` con **ruta completa** (`"%ENG%\scetool.exe"`): si `NoDefaultCurrentDirectoryInExePath` está activo,
  `cmd` no los encuentra en la carpeta actual.
- Probar desde Git Bash: `cmd.exe //c` no hereda la carpeta; usa un lanzador con la ruta de Windows completa
  (`cygpath -w`) y los modos `1`–`4` y `8`. No uses el menú en pruebas automáticas (`choice` espera teclado).
- Si actualizas TrueAncestor, actualiza también `engine/` (mismos archivos).

---

## 7 · Archivos de texto (lo único que merece `Read`)

| Archivo | Contenido | Consejo |
|---|---|---|
| `AGENTS.md` / `README.md` | Documentación | — |
| `Tool/MW3_Eternal/estabilidad-1.8.patch` | Parche fuente de estabilidad para MW3 Eternal | Revisado en memoria. Pendiente de prueba en PS3. |
| `Tool/MagicKey/MagicKey.cmd` | Motor MagicKey (batch) | Lee solo la subrutina que necesites (`:op_*`, `:sign_one`, `:invert_one`, `:sign_retail`, `:sign_debug`, `:sig`…) |
| `Tool/MagicKey/engine/apply-patches.js` | Coordinador de [9]: recetas por destino, hashes, temporales, llamadas a [1]/[2] | Usa fuentes originales de `engine/patch-sources/`; no lee claves ni cambia `input/` |
| `Tool/MagicKey/patches/README.md`, `patches/SPRX/estabilidad-1.8.{patch,json}` | Instrucciones, diff de fuentes y receta del parche MW3 Eternal | El diff no se aplica directamente al PRX |
| `Tool/MagicKey/engine/patch-sources/mw3-eternal/{patch_mw3_v6,texts,prx}.js` | Generador, textos y lector PRX de partida (1.7), recuperados de los scratchpads | [9] aplica el diff en una copia temporal antes de ejecutar el generador 1.8 |
| `Tool/MagicKey/tests/patching.test.js` | Prueba del flujo real y aislamiento de errores | `node --test Tool/MagicKey/tests/patching.test.js` |
| `Fix_desktop_ini(commits).cmd` | Borra `desktop.ini` dentro de `.git/` y lanza `git status` | Ejecutar según §10 |
| `analyze_elf.ps1`, `analyze_prx.ps1`, `extract_context.ps1`, `extract_prx_strings.ps1` | Scripts locales de inspección de ELF y PRX | Trabajan con archivos descifrados |
| `analyze_key_context.ps1`, `find_validation_code.ps1`, `search_key.ps1`, `search_prx_validation.ps1` | Scripts de investigación local versionados | Sujetos a las reglas de claves y archivos de trabajo de §11 |
| `COD_BlackOps/.../Configurations/BRYAN.ini` | Configuración del menú Vortex | Solo si la tarea es sobre esa configuración |
| `COD_BlackOps/.../SPRX/Vortex/Key.txt` | Parece una clave de licencia | ⛔ No leer ni copiar a ningún sitio |
| `Tool/TrueAncestor SELF Resigner/history.txt` | Changelog del resigner (v1.0 → v1.98) | Basta con las primeras ~20 líneas |
| `Tool/TrueAncestor SELF Resigner/tool/klics.txt` | 308 líneas `KLICENSEE_HEX  Nombre` (pool para klic_bruteforcer) | Usa `grep -i "<juego>"`, no lo leas entero |
| `.../data/keys` (resigner y `engine/`) | INI de claves de scetool | ⛔ No leer: grande e irrelevante |

---

## 8 · Glosario mínimo

| Término | Significado |
|---|---|
| **EBOOT.BIN** | Ejecutable principal del juego (SELF firmado). |
| **SPRX** | Módulo/plugin PRX firmado; aquí, el mod menu (o su cargador) que carga el EBOOT. |
| **Cargador** 🔗 | SPRX pequeño cuyo único trabajo es cargar el SPRX del menú real. |
| **SELF / FSELF** | ELF firmado de Sony / *fake*-SELF firmado en modo debug. |
| **ELF / PRX** | EBOOT / SPRX descifrados: lo que se edita. |
| **CEX / DEX / HEN** | Retail con CFW / consola de desarrollo o CFW Rebug en modo DEX / retail con PS3HEN (sin CFW). |
| **CEX-HEN** | Un único EBOOT retail que sirve para CEX y para HEN. |
| **XUID** | Identificador de jugador que usa CoD; da nombre a la antigua variante `HEN + XUID` del menú Eternal. |
| **Rama / variante** | Línea por plataforma (DEX, CEX, HEN…) dentro de cada base. No es una rama de git. |
| **BLES / BLUS / BLJM** | Prefijo de Title ID de disco: Europa / EE. UU. / Japón. |
| **Key revision** | Campo del header SCE que indica con qué claves se firmó (`0x8000` debug, `0x0004` retail). |
| **KLicensee / RAP** | Claves de licencia NPDRM; aquí no se usan (binarios de disco). |

---

## 9 · Consultas rápidas (Git Bash)

```bash
f="COD_Mw3/Base 1 (Eternal)/EBOOT/EBOOT.BIN"

xxd -l 4 -p "$f"          # 53434500 = SCE (firmado) · 7f454c46 = ELF (descifrado)
xxd -s 8 -l 2 -p "$f"     # key revision: 8000 = debug/DEX · 0004 = retail/CEX/HEN
md5sum "$f" | cut -c1-8   # comparar con §4
cmp -s "$a" "$b" && echo iguales

git ls-files -- '*.BIN' '*.sprx'      # inventario actual
find Tool -type f -size 0             # detectar .exe vaciados por Drive (§10)
```

**Inspección manual** (si no usas MagicKey). Salida **siempre fuera del repo** y borrada al terminar.
`scetool` busca `data/keys` en el directorio actual → **ejecuta desde la carpeta del motor**:

```bash
cd "Tool/MagicKey/engine"
O="$TEMP/ps3dec"; mkdir -p "$O"
./scetool.exe -d "../../../<ruta retail 0004>" "$O/x.elf"   # retail (CEX/HEN), EBOOT o SPRX
./unfself.exe    "../../../<ruta DEX 8000>"   "$O/y.elf"   # FSELF (DEX): scetool no lo abre
grep -a -o -E '/dev_hdd0/[[:print:]]{1,60}' "$O/x.elf" | sort -u   # rutas SPRX / datos
cmp -l "$O/x.elf" "$O/y.elf" | wc -l                               # 0 = mismo ELF
rm -rf "$O"
```

---

## 10 · Problemas conocidos (Google Drive + Git + cmd)

- **`desktop.ini` en el árbol de trabajo**: ignorados por `.gitignore`.
- **`desktop.ini` dentro de `.git/`** (objects, logs, `refs/remotes`…): corrompen Git.
  Síntomas: `bad sha1 file`, `bad object refs/remotes/desktop.ini`, `ignoring broken ref`.
  Reaparecen tras commits, push o fetch. Solución: **`Fix_desktop_ini(commits).cmd`** (o borrar todos los
  `desktop.ini` de `.git/`, que siempre son el icono de carpeta de Drive) y repetir el comando de git.
- **Ejecutables vaciados**: en `c511ae1`, `scetool.exe` y `Rtlen.exe` quedaron a 0 bytes (restaurados en `63e08fb`).
  Tamaños correctos: `scetool.exe` 73 216 B · `Rtlen.exe` 2 048 B. Revisa con `find Tool -type f -size 0` antes de commitear.
  MagicKey comprueba su `engine/` al arrancar y avisa si falta algo o pesa 0 bytes.
- **Carpetas vacías**: git no las guarda. Las necesarias llevan `.gitkeep`: `Tool/MagicKey/{input,output}/*`,
  `raps/`, `self/`, `temp/` y `Vortex/BO1/Stats/`.
- **`.cmd` con LF**: saltos a etiquetas erróneos → §6.4.

---

## 11 · Reglas para agentes

- ✅ Entre comillas toda ruta. Respeta nombres, mayúsculas, espacios y `+` de §3.
- ✅ `git status` antes de empezar (carpeta compartida, §2).
- ✅ Antes de modificar un binario, verifica su md5 contra §4.
- ✅ Nuevas variantes dentro de su base. Usa `Base N (<Menú>)/EBOOT/<VARIANTE>/` y, si cambian, `SPRX/<VARIANTE>/`.
- ✅ Builds finales en `Release/<nombre de la entrega>/`, con todos los SPRX de la cadena y un `LEEME.md` que diga plataforma, versión y md5.
- ✅ Descifrar/firmar/parchear: **MagicKey en modo sin menú** (`MagicKey.cmd 1|2|3|4|8|9`) o las recetas de §9 con salida fuera del repo.
- ✅ Tras editar cualquier `.cmd`: reconvertir a CRLF y comprobarlo (§6.4).
- ⛔ No leer ni buscar dentro de binarios firmados ni de `data/keys` (usa §4.1 o descifra según §6/§9).
- ⛔ No leer, citar ni copiar `Key.txt` (Vortex) ni otras claves de licencia.
- ⛔ No versionar binarios descifrados (`*.elf`, `*.prx`), `desktop.ini`, `temp/` ni el contenido de `Tool/MagicKey/{input,output}/`.
- ⛔ No sobrescribir `*_original.sprx` (al menos `Synergy_original.sprx` es el menú que se ejecuta).
- ⛔ No ejecutar `resigner.exe` (interactivo) salvo petición explícita.
- ⚠ Carpeta compartida (*Nube Comunitaria*): **confirma con el usuario** antes de borrar, mover o renombrar.

---

## 12 · Mantenimiento de este mapa

Actualiza **en el mismo commit** que lo provoque:
- Nuevo juego / base / variante → §1, §3, §4, §4.1 y, si es HEN, §5.
- Binario reemplazado → tamaño, firma y md5 en §4; vuelve a verificar su cadena de carga (§4.1).
- Cambios en MagicKey (opciones, firmas, carpetas) → §3 y §6.
- Nueva herramienta o script → §3 y §7.
- Refleja también el cambio en `README.md` (misma estética: emojis, tablas, `<details>`, mermaid).
- Si añades otro asistente de IA, crea su archivo puntero hacia `AGENTS.md` (ver `CLAUDE.md`).

<sub>Mapa revisado el 2026-12-06 sobre `4a4ba2c` · bases DEX, MagicKey con [8] Invertir y [9] Parchear, `Release/` por entregas.</sub>
