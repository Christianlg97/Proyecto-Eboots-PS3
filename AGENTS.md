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
`Release/` guarda los paquetes terminados, **una carpeta por entrega** con su `LEEME.md`. `Release/xXKinkModZXx_V1.9/` es la vigente: MW3 Eternal **1.9**, DEX, con `xXKinkModZXx_V1.9.zip`, autoload con salvaguarda y sin «Dirección IP», pendiente de prueba PS3. `Release/xXKinkModZXx/` conserva la 1.8 sin «Dirección IP». Las entregas 1.0 a 1.7 (`Eternal_Fixed/` y los ZIP antiguos) están en el historial de Git. El árbol antiguo `Release/{CEX,DEX,HEN}/<COD_Juego>/{EBOOT,SPRX}/` se retiró en `4a4ba2c`.
`COD_Mw2/` se retiró a propósito en `c511ae1`.

---

## 2 · Entorno y colaboración

- **SO**: Windows 11 · shell **Git Bash** (sintaxis POSIX, rutas con `/`).
- **No hay Python** (el alias de `python` abre la Microsoft Store). Tampoco `strings`.
  Disponibles: `git`, `node` (Node.js, obligatorio para MagicKey), `xxd`, `md5sum`, `file`, `find`, `head`, `od`, `cmp`, `powershell`.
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
│   ├── xXKinkModZXx_V1.9/               🟢 vigente · MW3 Eternal 1.9 DEX + LEEME.md
│   │   ├── MW3Eternal.sprx              retail `0004` · autoload con salvaguarda, sin «Dirección IP»
│   │   ├── EBOOT.BIN                    copia del EBOOT DEX de la base, sin cambios
│   │   └── xXKinkModZXx_V1.9.zip        los dos binarios + LEEME.md
│   └── xXKinkModZXx/                    entrega anterior · MW3 Eternal 1.8 sin «Dirección IP» + LEEME.md
│       ├── MW3Eternal.sprx              retail `0004` · perfiles manuales y nombres aleatorios
│       ├── EBOOT.BIN                    copia del EBOOT DEX de la base, sin cambios
│       ├── xXKinkModZXx_V1.8.zip        los dos binarios + LEEME.md
│       └── Referencia_NoCrash/          EBOOT y SPRX originales de comparación
│
└── Tool/
    ├── MagicKey/                         🔑 motor propio → §6
    │   ├── MagicKey.cmd                   solo menú [0–9,J] · modos 1–4, 8, 9 y export-json/crear-json/aplicar-json · CRLF
    │   ├── engine/                        scetool · zlib1.dll · unfself · make_fself · data/
    │   │   ├── core.js                     núcleo Node: descifrar, firmar, verificar, invertir, estado
    │   │   ├── apply-patches.js            [9]: recetas y parches JSON sobre core.js
    │   │   ├── master-format.js            maestro completo, analisis ELF/PRX y parches JSON
    │   │   ├── master-json.js              exportar maestros y compilar sus cambios
    │   │   └── patch-sources/mw3-eternal/ fuentes de partida: patch_mw3_v6.js · texts.js · prx.js
    │   ├── patches/                       estabilidad-2.3.{patch,json} · parches JSON · sin subcarpetas
    │   ├── config/                        JSON maestros completos · ignorados salvo .gitkeep
    │   ├── patches/README.md              instrucciones y formato de recetas
    │   ├── tests/core.test.js             cabeceras SELF y [1]–[4], [8] reales, solo en TEMP
    │   ├── tests/patching.test.js         pruebas reales, con escrituras solo en TEMP
    │   ├── tests/master-json.test.js      roundtrip, limites y aplicar JSON con firmas reales
    │   ├── tests/autoload.test.js         autoload 1.9 y anticongelación 2.0 ejecutando el PRX real en el emulador
    │   ├── tests/ppc-emulator.js          emulador PowerPC64 minimo para esas pruebas
    │   ├── input/                         todo junto: .BIN/.ELF (EBOOT) · .sprx/.prx (SPRX)
    │   └── output/{DEX,CEX,HEN}/          EBOOT.BIN + *.sprx juntos por plataforma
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

**Entrega 1.9** en `Release/xXKinkModZXx_V1.9/` (DEX; pendiente de prueba PS3):

| Archivo | Bytes | Firma | MD5 (8) |
|---|---:|---|---|
| `EBOOT.BIN` | 7 580 632 | `8000` debug | `cd40f3d7` |
| `MW3Eternal.sprx` | 164 964 | `0004` retail · app 100.00 | `78545ad8` |
| `xXKinkModZXx_V1.9.zip` | 4 076 168 | ZIP: dos binarios + LEEME | `913d98e7` |

El EBOOT es idéntico al de MW3 Eternal de la base, por lo que carga `/dev_hdd0/tmp/MW3Eternal.sprx`; el SPRX usa `Eternal_Engine/MW3/`. El PRX es el resultado de la receta 1.9 (SHA-256 `aebf66fd…`). Las tres entradas del ZIP se compararon por hash con sus archivos fuente. El `LEEME.md` incluye los MD5 completos.

**Entrega anterior** en `Release/xXKinkModZXx/`: 1.8 sin «Dirección IP» (receta 1.8 + salto en `0x2fd78`). `MW3Eternal.sprx` 163 154 B · MD5 `7372073d` · PRX `5d232064…` · `xXKinkModZXx_V1.8.zip` MD5 `5cb18190`.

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

1. Copia el EBOOT de la base a `Tool/MagicKey/input/`.
2. Usa **[3] Convertir** para generar `output/HEN/EBOOT.BIN` con el mismo ELF si partes de un espacio de trabajo sin editables previos. Si la variante requiere otro cargador, usa **[1] Descifrar**, edita el ELF y usa **[2] Firmar**.
3. Reúne los SPRX retail de la cadena (§4.1). Para regenerarlos, usa **[3]** o **[1] + [2]** con esos módulos. **[8] Invertir** convierte los SPRX retail a debug `0x8000`, exclusivo de DEX.
4. Revisa con **[4] Estado** que el EBOOT y los SPRX que vas a distribuir indiquen `0004`. Prueba la cadena completa en una consola HEN.
5. Guarda la nueva variante en la base según §3 y copia el paquete a `Release/<nombre de la entrega>/` con su `LEEME.md`. Registra en el mismo commit las rutas, las firmas, la cadena y el resultado de la prueba (§12).

La salida CEX de MagicKey es idéntica a la salida HEN. Un paquete validado en CEX va a su propia carpeta de `Release/`, indicando la plataforma en el `LEEME.md`.

---

## 6 · 🔑 MagicKey (descifrar / editar / firmar para DEX · CEX · HEN)

Motor propio en `Tool/MagicKey/`. Autocontenido: su `engine/` lleva todo lo necesario (no depende de TrueAncestor).
Lee y genera archivos de trabajo en `input/` y `output/`. Verifica en una carpeta única `%TEMP%\MagicKey_verify_*` que borra al terminar. Las copias desde las bases y hacia `Release/` son manuales.
`MagicKey.cmd` solo muestra el menú, hace las preguntas y vacía carpetas. Todas las operaciones con archivos están en `engine/core.js`, que reutilizan [9] y [J]. **Todas las opciones de archivos necesitan Node.js en PATH**; los parches de fuentes de [9] necesitan también Git.

### 6.1 · Uso

| Opción | Qué hace | Modo sin menú |
|---|---|---|
| **[1] Descifrar** | Cada `input/*.BIN` → `<nombre>.ELF` y cada `input/*.sprx` → `<nombre>.prx`, **junto al original** | `MagicKey.cmd 1` |
| **[2] Firmar** | Cada `.ELF`/`.prx` de `input/` → `output/{DEX,CEX,HEN}/<nombre>.BIN\|.sprx` y **verifica** cada salida | `MagicKey.cmd 2` |
| **[3] Convertir** | Ejecuta [1] y [2] en secuencia. Firma también los editables que ya existan. | `MagicKey.cmd 3` |
| **[4] Estado** | Lista `input/` y `output/` con la firma detectada de cada archivo | `MagicKey.cmd 4` |
| **[8] Invertir** | Cada `*.BIN`/`*.sprx` **firmado** de `input/` → **firma contraria**: retail `0004` → FSELF `8000` en `output/DEX/` (**SPRX incluidos**) · debug `8000` → retail `0004` en `output/CEX/` y `output/HEN/`. Firma el `.ELF`/`.prx` de [1] si existe (con ediciones); si no, descifra a `%TEMP%`. Verifica como [2] | `MagicKey.cmd 8` |
| **[9] Parchear** | Copia entradas a TEMP, descifra si hace falta, aplica `.patch` con su receta al ELF/PRX compatible y firma/verifica las tres plataformas antes de copiar a `output/`. Conserva `input/`; el editable existente tiene prioridad. Los parches de fuentes necesitan Git. | `MagicKey.cmd 9` |
| **[J] JSON maestro** | Exporta todos los bytes del ELF/PRX, cadenas y vista PowerPC a `config/`; compila ediciones a parches JSON de bytes; aplica y firma/verifica con las rutinas existentes. | `MagicKey.cmd export-json [archivo]` · `crear-json [maestro]` · `aplicar-json` |
| [5] Carpeta · [6] Limpiar · [7] Ayuda | Abre el Explorador, permite vaciar `output` o borrar editables, y muestra la ayuda. [6] confirma el borrado de editables. | solo menú |

- `input/` es **una sola carpeta**. La extensión indica el tipo, sin distinguir mayúsculas: `.BIN`/`.ELF` → EBOOT y `.sprx`/`.prx` → SPRX. La cabecera indica el origen: FSELF `8000` o SELF retail `0004`. No hay subcarpetas por plataforma.
- Solo se leen archivos sueltos de `input/`. Para Vortex, copia `BO1.sprx` y vuelve a colocarlo en `Vortex/BO1/`. Si existen las carpetas antiguas `input/Eboot/`, `input/SPRX/`, `patches/{EBOOT,SPRX}/` o `config/{EBOOT,SPRX}/`, cada operación avisa de que no se leen.
- `[4] Estado` muestra la firma, la versión de app y el tamaño de cada archivo. También señala los archivos de `input/` con una extensión que no se procesa.
- `output/<PLATAFORMA>/` reúne el EBOOT y los SPRX: cada carpeta se copia tal cual a `Release/<entrega>/`. `.BIN` y `.sprx` no pueden colisionar.
- Descifrado: `8000` → `unfself` · `0004`/retail → `scetool -d` · ya ELF → se copia. NPDRM (PSN) no soportado → TrueAncestor.
- En el menú interactivo, [1] y [3] listan los `.ELF`/`.prx` existentes y preguntan **una vez** si se sobrescriben (`--overwrite` de `core.js`). En modo sin menú se conservan. [3] puede firmarlos en el segundo paso.
- Verificación de [2] y [8]. MagicKey comprueba el tipo de firma (DEX o retail), descifra la salida en la carpeta temporal y la compara byte a byte con el ELF/PRX de origen. Para HEN comprueba que la copia coincide con la salida CEX. Muestra `verificado` o `FALLO` por plataforma.
- [2], [3], [8], [9] y `aplicar-json` avisan si `output/` conserva archivos de otra pasada. En el menú ofrecen vaciarlo antes de seguir; sin menú solo avisan. Procesa una base por pasada: casi todos los EBOOT se llaman `EBOOT.BIN`. Dentro de una pasada no hay colisiones, porque `input/` no admite dos nombres iguales.
- [2] y [8] comparten `signRetail` (CEX + HEN) y `signDebug` (FSELF `8000`) de `core.js`. La versión de app se lee de la cabecera SELF del original: el firmado junto al editable en [2] y el propio original en [8] (§6.3).
- El contenido de `input/` y `output/` está **ignorado por git** (solo se versionan las carpetas con `.gitkeep`).
- [9] lee `patches/` sin subcarpetas: cada receta y parche JSON declara su destino en `kind` (`EBOOT` o `SPRX`) y solo se aplica a ese tipo. Cada `.patch` de fuentes necesita su `.json` homónimo y las fuentes completas en `engine/patch-sources/`. Formato y uso: `patches/README.md`.
- [9] incluye `patches/estabilidad-2.3.patch` (SHA-256 del diff `6fbdbed6…`), un diff de las fuentes de `engine/patch-sources/mw3-eternal/` (1.7) con su receta. Es la receta activa: incluye la 2.2 y sus cambios de nombres, y sustituye a la 2.2 en `patches/`. Cambia **solo MW3 Eternal SPRX**. Acepta el PRX original (`b75555aa…`), la 1.7 (`a5b3259f…`), la primera instantánea 1.8 (`70c4f26e…`), la 1.8 (`c7e62628…`), la 1.8 sin «Dirección IP» (`5d232064…`), la 1.9 (`aebf66fd…`) y la 2.2 (`5edeca0f…`) ya aplicadas. La 2.3 cambia solo la comprobación de nombres del bloque «relay» (`0x2c604`, `0x2c720`, `0x2c854`): la puerta de «Anti-cong. paquete» deja de saltarla y un nombre que empieza por `relay` se descarta sin llegar al juego. Para revisiones reconocidas reconstruye desde el SPRX original de la base tras verificar su PRX; no admite modificaciones desconocidas con el nombre de destino.
- La 2.0 es la 1.9 más la anticongelación por nombre: un gancho en el bloque «relay» (`0x2c618`) comprueba los 36 nombres de grupo y sala del EBOOT (tablas `0x5277e0`, `0x527b60`, `0x529fcc`, `0x52a710`). Si coinciden, sigue al cuerpo «Intento de crash», que registra y expulsa al remitente. `nominee`, `migrateto` y `sessinfo` conservan su bloque. Los mensajes normales de sala (`keepalive`, `pa_*`, `ph`…) también expulsan: probar en PS3.
- La 1.9 es la 1.8 más estos cambios:
  - **Autoload** en el callback de fotograma del menú (`0x2802c`), nunca en «Async Scheduler»: espera a 7 dvars y 300 fotogramas, y carga con `LOADCFG` (lectura validada de la 1.8).
  - **Salvaguarda**: escribe `#nombre` en `autoload.txt` antes de cargar y la quita tras 7.200 fotogramas en partida (`cl_ingame`). Si la marca sigue al arrancar, se omite el autoload. Cargar o guardar a mano lo reactiva.
  - Salto `b 0x2fd98` en `0x2fd78` que quita «Dirección IP» del menú «Varios».
  - Hueco de código desde `0x1b000` y 736 B de BSS.
- Causa del cuelgue de la 1.7: el Eternal original restauraba `0x4bff6b05` en EBOOT `0x8c144` (el original es `0x4bfffa85`) al cargar un perfil con «Sin sacudida al recibir» desactivado. La 1.8 lo corrigió. Se comprobaron las 24 escrituras en memoria de una carga: todas las condicionales restauran el valor del EBOOT, y los 8 accesos a dvars comprueban nulos.
- Nombres: 52 del equipo (sin cambios) + 201 aleatorios de estilo de jugador online (letras, números, `_` y `-`; adornos `xX…Xx`, `xX_…_Xx`, `-…-`, `…66`, `…_69`, `…xD`). Máximos de 15 caracteres por nombre y 4 por insignia. La prueba de límites recorre todas las combinaciones de nombre, adorno e insignia.
- [9] mantiene el ELF/PRX de archivos ajenos al parche y solo convierte sus firmas. Los errores previos a la copia final dejan intactas las salidas anteriores. [1], [2], [3], [8] y [9] devuelven un código distinto de cero ante errores.
- Pruebas: `node --test Tool/MagicKey/tests/core.test.js Tool/MagicKey/tests/patching.test.js`. Comprueban cabeceras SELF, [1]–[4] y [8], parcheo, las tres firmas, app version, original y 1.7, editables y rechazo de errores. `autoload.test.js` genera la 1.9 desde la base y ejecuta su código PowerPC en `ppc-emulator.js`, con cellFs, dvars, `cl_ingame` y `LOADCFG` simulados. Cubre la salvaguarda, perfiles dañados y copia anterior, nombres no válidos, dvars ausentes y la carga y el guardado manuales. Solo escriben en TEMP; no sustituyen la prueba PS3 de la 1.9.
- `MK_INPUT`, `MK_OUTPUT`, `MK_CONFIG` y `MK_PATCHES` permiten aislar las rutas en pruebas; no alteran las rutas por defecto cuando no se definen. `MK_APPVER` (16 hex) y `MK_CAPFLAGS` (64 hex) se validan antes de firmar.
- [J] usa `config/<nombre>-<sha12>.master.json`, formato `MagicKey-master-v1`. La imagen base64 conserva **todos** los bytes descifrados; se exportan segmentos, relocalizaciones, cadenas y hasta 262.144 palabras de vista PowerPC. Si la vista está limitada, se indica; la imagen sigue completa. No recupera C/C++ ni una jerarquía fiable de submenús. Las referencias de función son aproximadas (`nearest-call-target`). Reordenar el JSON no mueve acciones en PS3.
- Editables: `name`, `labels[].text` cuando `editable`, `labels[].catalogGroup` (solo organización del catálogo), `instructions[].hex` y `byteEdits`. `assembly`, layout, offsets y metadatos son de consulta. Se comprueban capacidad en bytes, NUL, codificación, marcadores de formato e iconos. Cadenas compartidas, rutas y cadenas sin referencias comprobadas quedan de consulta; límites particulares del juego no deducidos automáticamente. Los cambios de bytes conservan tamaño y requieren revisión exacta.
- `crear-json` genera `MagicKey-bytepatch-v1` en `patches/<nombre>-<sha12>.json`, sin `.patch` homónimo. Contiene hashes, longitud y bloques de offsets/bytes anteriores/nuevos. [9] aplica fuentes antes de JSON, por nombre; `aplicar-json` procesa solo JSON. Para personalizar la 1.9 con su receta activa, exportar la 1.9 como origen: un parche JSON sobre otra revisión de MW3Eternal detiene [9]. Los parches verifican SHA-256 antes y después; se detecta repetición sin aplicarlos dos veces.
- `export-json [archivo]` acepta un archivo suelto o, sin argumento, procesa `input/`; no sobrescribe maestros existentes. `crear-json [maestro]` acepta uno o procesa `config/`; sin cambios no genera nada ni elimina parches anteriores. `MK_CONFIG` y `MK_PATCHES` permiten aislar sus rutas. **Los maestros contienen el ejecutable descifrado y están ignorados por Git**; no versionarlos ni pegarlos en salidas de herramientas.
- Pruebas conjuntas: `node --test Tool/MagicKey/tests/core.test.js Tool/MagicKey/tests/autoload.test.js Tool/MagicKey/tests/patching.test.js Tool/MagicKey/tests/master-json.test.js` (30 pruebas). La prueba 1.7 reconstruye esa revisión desde fuentes, sin depender de que una carpeta Release conserve su binario antiguo.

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
(**100.00**) y el resto `0001000000000000` (**01.00**). MagicKey no lo fija: `core.js` lee el bloque *app info* de
la cabecera SELF del original, que no está cifrado. El desplazamiento está en `0x28` (siempre `0x70` en el repo); el
Auth ID está en `+0x00` y la versión en `+0x10`. Reutiliza cualquier versión (no solo 100.00): en [2] la del firmado
junto al `.ELF`/`.prx` (`<nombre>.sprx` o `<nombre>.BIN`), en [8] la del propio original. Sin original usa `01.00`.
Se puede forzar con `set MK_APPVER=<16 hex>` (y `set MK_CAPFLAGS=<64 hex>`) antes de llamar al script; se valida el formato.
Los `unknown_3`/`unknown_4` de los capability flags **no se replican**: en cada original traen basura distinta
(incluso texto ASCII suelto) y lo que importa, `Flags 0x7B`, ya es el valor por defecto de `scetool`.

### 6.4 · Al editar `MagicKey.cmd` (importante para IAs)

- **Debe quedar en CRLF.** Con LF, `cmd` salta a etiquetas equivocadas (`no encuentra la etiqueta`, menús que no tocan).
  El Edit de muchas IAs y el `sed -i` de Git Bash **guardan LF**. Después de editar, siempre:
  `sed -i 's/\r$//; s/$/\r/' MagicKey.cmd` y comprueba `tr -cd '\r' < MagicKey.cmd | wc -c` = nº de líneas.
- **Solo ASCII** (sin tildes): la consola usa la página de códigos OEM.
- En `echo`, escapa `^>` `^<` `^|` `^&`. **Nunca** pases `>` dentro de un argumento a `:header` u otra subrutina que lo haga `echo`
  (se convierte en redirección y crea archivos sueltos).
- El `.cmd` ya no llama a los `.exe`: la lógica de archivos va en `engine/core.js`, que los lanza con ruta completa y
  `cwd` en `engine/` (scetool busca ahí `data/keys`). Añade ahí cualquier operación nueva con archivos, no en el batch.
- Probar desde Git Bash: `cmd.exe //c` no hereda la carpeta; usa un lanzador con la ruta de Windows completa
  (`cygpath -w`) y los modos `1`–`4` y `8`. No uses el menú en pruebas automáticas (`choice` espera teclado).
- Si actualizas TrueAncestor, actualiza también `engine/` (mismos archivos).

---

## 7 · Archivos de texto (lo único que merece `Read`)

| Archivo | Contenido | Consejo |
|---|---|---|
| `AGENTS.md` / `README.md` | Documentación | — |
| `Tool/MagicKey/MagicKey.cmd` | Menú de MagicKey (batch) | Solo `:op_*`, `:ask_overwrite`, `:pre_output`, `:header` y limpieza |
| `Tool/MagicKey/engine/core.js` | Núcleo: `signature`, `decrypt`, `sign`, `invert`, `status`, `signRetail`, `signDebug`, `verify` | Lee cabeceras SELF sin `scetool -i`; verifica en un TEMP único |
| `Tool/MagicKey/engine/apply-patches.js` | Coordinador de [9]: recetas por `kind`, hashes, temporales y llamadas a `core.js` | Usa fuentes originales de `engine/patch-sources/`; no lee claves ni cambia `input/` |
| `Tool/MagicKey/engine/master-format.js`, `master-json.js` | Maestro completo y parches JSON: análisis ELF/PRX, textos, palabras PowerPC y ediciones de bytes | Datos completos en `config/` ignorado; no equivalen a fuentes C/C++ |
| `Tool/MagicKey/patches/README.md`, `patches/estabilidad-2.3.{patch,json}` | Instrucciones, diff de fuentes y receta del parche MW3 Eternal 2.3 | El diff no se aplica directamente al PRX |
| `Tool/MagicKey/engine/patch-sources/mw3-eternal/{patch_mw3_v6,texts,prx}.js` | Generador, textos y lector PRX de partida (1.7), recuperados de los scratchpads | [9] aplica el diff en una copia temporal antes de ejecutar el generador 2.0 |
| `Tool/MagicKey/tests/core.test.js` | Cabeceras SELF y opciones [1]–[4] y [8] a través de `MagicKey.cmd` | Solo escribe en TEMP |
| `Tool/MagicKey/tests/patching.test.js` | Prueba del flujo real y aislamiento de errores | `node --test Tool/MagicKey/tests/patching.test.js` |
| `Tool/MagicKey/tests/master-json.test.js` | Prueba de maestros, límites, hashes, exportar/compilar/aplicar y encadenar JSON con fuentes | Solo escribe en TEMP |
| `Tool/MagicKey/tests/autoload.test.js`, `tests/ppc-emulator.js` | Autoload 1.9 y anticongelación 2.0 (`anticmd.test.js`) sobre el código PowerPC real del PRX; emulador mínimo (lo no soportado lanza error) | Solo escribe en TEMP |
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
- **Carpetas vacías**: git no las guarda. Las necesarias llevan `.gitkeep`: `Tool/MagicKey/input/`, `Tool/MagicKey/output/{DEX,CEX,HEN}/`, `Tool/MagicKey/config/`,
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
- ⛔ No versionar binarios descifrados (`*.elf`, `*.prx`), maestros completos de `config/`, `desktop.ini`, `temp/` ni el contenido de `Tool/MagicKey/{input,output}/`. Los maestros contienen todos los bytes descifrados; `.gitignore` conserva solo sus carpetas con `.gitkeep`.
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

<sub>Mapa revisado el 2026-12-07 sobre `68f558e` · bases DEX, MagicKey con `core.js`, `patches/` y `config/` sin subcarpetas, receta MW3 Eternal 2.0, `Release/` por entregas.</sub>
