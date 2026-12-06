# 🤖 AGENTS.md — Mapa del proyecto para IAs

> **LÉEME ANTES DE EXPLORAR.** Este archivo describe el repositorio completo.
> Con él no necesitas `grep`, `find` ni leer archivos para orientarte.
> Casi todo el repo son **binarios firmados/cifrados**: buscar texto en ellos solo gasta tokens.

---

## 0 · Protocolo rápido (TL;DR)

1. **Ubica archivos con este mapa** (§3 y §4). Si sospechas cambios: `git ls-files` (barato) y compara con §4.
2. **No hagas `grep`/`Read` sobre** `*.BIN`, `*.sprx`, `*.exe`, `*.dll`, `*.rar`, `*.dds`, `data/*`. Son binarios o claves.
3. **Qué carga cada EBOOT en la consola** → §4.1 (ya verificado; no hace falta descifrar nada).
4. **¿Trabajo para HEN?** Lee §5 (rama HEN) antes de tocar nada.
5. **¿Descifrar, editar o re-firmar un EBOOT/SPRX?** Usa **MagicKey** (§6), no comandos sueltos.
6. **Si cambias estructura o binarios, actualiza este archivo y el README** (§12). Es la fuente de verdad.

---

## 1 · Qué es

Repositorio de trabajo para **EBOOT.BIN y SPRX modificados (mod menus) de Call of Duty en PS3**.
Cada juego tiene **bases**: una por menú (SPRX + los EBOOT que lo cargan). Dentro de cada base, los EBOOT y SPRX
se separan por **variante de consola** (*rama* = línea por plataforma, **no** rama de git; todo vive en `main`):

| Variante (carpeta) | Consola | Firma EBOOT | Dónde existe |
|---|---|---|---|
| 🟠 `DEX` | Consola DEX o CFW **Rebug** en modo DEX | `0x8000` debug | MW3 Eternal · MW3 Synergy · Black Ops Vortex · Ghosts (`dex`) |
| 🟢 `CEX` | Retail con CFW | `0x0004` retail | Ghosts (`cex`) |
| 🟢🟡 `CEX-HEN` | Un único EBOOT retail para CEX **y** HEN | `0x0004` retail | MW3 Synergy · Black Ops Vortex |
| 🟡 `HEN` | Retail con PS3HEN (sin CFW) | `0x0004` retail | MW3 Eternal |
| 🟡 `HEN + XUID` | Variante HEN del menú con XUID | `0x0004` retail | MW3 Eternal (**hoy idéntica a `HEN`**, §4.2) |

> 🔑 **Regla verificada**: entre variantes **solo cambia la firma del mismo EBOOT**. Descifrados, el EBOOT retail y el DEX
> de una misma base son **el mismo ELF byte a byte** (única excepción: MW3 Eternal HEN, ver §4.2).

| Juego | Carpeta | Bases |
|---|---|---|
| CoD: Modern Warfare 3 | `COD_Mw3/` | `Base 1 (Eternal)` · `Base 2 (Synergy)` |
| CoD: Ghosts | `COD_Ghost/` | `Base 1 (Eternal)` · `Base 2 (Synergy)` |
| CoD: Black Ops | `COD_BlackOps/` | `Base 1 (Vortex)` |

Herramientas: **MagicKey** (§6, propia: descifra y firma para las 3 ramas) y **TrueAncestor SELF Resigner v1.98** (original, interactivo).
`Release/<CEX|DEX|HEN>/<COD_Juego>/<EBOOT|SPRX>/` es el destino de los builds finales (los tres juegos ya tienen carpeta; todas vacías).
`COD_Mw2/` se retiró a propósito en `c511ae1`.

---

## 2 · Entorno y colaboración

- **SO**: Windows 11 · shell **Git Bash** (sintaxis POSIX, rutas con `/`).
- **No hay Python** (el alias de `python` abre la Microsoft Store). Tampoco `strings`.
  Disponibles: `git`, `xxd`, `md5sum`, `file`, `find`, `head`, `od`, `cmp`, `powershell`.
- **Rutas con espacios, `+` y paréntesis** (`Base 1 (Eternal)/EBOOT/HEN + XUID`) → **siempre entre comillas**.
- `core.autocrlf=true` · `.gitattributes` fuerza **CRLF en `*.cmd`/`*.bat`** y marca los binarios como `binary`.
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
├── EternalEngineMW3Crack.rar      (7.4 MB · no inspeccionado · única copia; la de la base Eternal se eliminó)
│
├── COD_Mw3/
│   ├── Base 1 (Eternal)/
│   │   ├── EBOOT/
│   │   │   ├── DEX/BLES/EBOOT.BIN           🟠 ⚠ idéntico a BLUS30838 (EBOOT multirregión)
│   │   │   ├── DEX/BLUS30838/EBOOT.BIN      🟠
│   │   │   ├── HEN/EBOOT/EBOOT.BIN          🟡 ⚠ lleva una subcarpeta EBOOT/ extra
│   │   │   └── HEN + XUID/EBOOT.BIN         🟡 ⚠ hoy idéntico al de HEN
│   │   └── SPRX/
│   │       ├── DEX/MW3Eternal.sprx                          menú
│   │       ├── HEN/EternalPaste.sprx · EternalMW3.sprx      cargador → menú
│   │       └── HEN + XUID/EternalPaste.sprx · EternalMW3.sprx   ⚠ hoy idénticos a los de HEN
│   └── Base 2 (Synergy)/
│       ├── EBOOT/CEX-HEN/EBOOT.BIN          🟢🟡 retail: sirve para CEX y HEN
│       ├── EBOOT/DEX/EBOOT.BIN              🟠
│       └── SPRX/MW3_Synergy.sprx            menú (común a todas las variantes)
│
├── COD_BlackOps/
│   └── Base 1 (Vortex)/
│       ├── EBOOT/CEX-HEN/EBOOT.BIN          🟢🟡 retail
│       ├── EBOOT/DEX/EBOOT.BIN              🟠
│       └── SPRX/Vortex/                     ← réplica de /dev_hdd0/tmp/Vortex/ (se copia tal cual)
│           ├── Key.txt                      ⛔ 12 B · parece clave de licencia: no leer ni citar
│           └── BO1/
│               ├── BO1.sprx                 menú
│               ├── Background/              8 fondos .dds (512 KB c/u)
│               ├── Configurations/BRYAN.ini configuración del menú
│               └── Stats/                   vacía (solo .gitkeep, para que git conserve la carpeta)
│
├── COD_Ghost/                     (nomenclatura antigua: variantes en minúsculas, SPRX sin variante)
│   ├── Base 1 (Eternal)/
│   │   ├── EBOOT/cex/EBOOT.BIN · EBOOT/dex/EBOOT.BIN
│   │   └── SPRX/Ghosts_Eternal.sprx           cargador (sin rutas legibles)
│   │       SPRX/Ghosts_Eternal_original.sprx  menú
│   └── Base 2 (Synergy)/
│       ├── EBOOT/cex/EBOOT.BIN · EBOOT/dex/EBOOT.BIN
│       └── SPRX/Ghosts_Synergy.sprx           cargador → Synergy_original.sprx
│           SPRX/Synergy_original.sprx         menú (¡se ejecuta, no es solo copia!)
│
├── Release/                       (todo vacío · .gitkeep)
│   ├── CEX/ ─ COD_BlackOps/{EBOOT,SPRX} · COD_Ghost/{…} · COD_Mw3/{…}
│   ├── DEX/ ─ COD_BlackOps/{EBOOT,SPRX} · COD_Ghost/{…} · COD_Mw3/{…}
│   └── HEN/ ─ COD_BlackOps/{EBOOT,SPRX} · COD_Ghost/{…} · COD_Mw3/{…}
│
└── Tool/
    ├── MagicKey/                  🔑 motor propio → §6
    │   ├── MagicKey.cmd           menú (1-8) o sin menú: MagicKey.cmd 1|2|3|4|8 · CRLF obligatorio
    │   ├── engine/                scetool · zlib1.dll · unfself · make_fself · data/{keys,ldr_curves,vsh_curves}
    │   ├── input/Eboot/{DEX,CEX,HEN}/   EBOOT firmado → aquí aparece <nombre>.ELF editable
    │   ├── input/SPRX/{DEX,CEX,HEN}/    SPRX firmado  → aquí aparece <nombre>.prx editable
    │   └── output/{DEX,CEX,HEN}/{EBOOT,SPRX}/   salidas firmadas (contenido ignorado por git)
    │
    └── TrueAncestor SELF Resigner/   (v1.98)
        ├── resigner.exe       menú de consola INTERACTIVO (no ejecutar sin pedirlo)
        ├── history.txt        changelog v1.0 → v1.98
        ├── data/              keys (INI scetool) · ldr_curves · vsh_curves  ⛔ NO LEER (scetool los usa)
        ├── tool/              scetool · unfself · make_fself · make_fself_npdrm · FixELF
        │                      Rtlen · klic_bruteforcer · sfk · msvcr100.dll · zlib1.dll · klics.txt
        ├── raps/ · self/      .rap · entrada por lotes de SELF/SPRX (vacíos)
        └── temp/              intermedios (ignorado por git)
```

**Convenciones de nombres** (respeta mayúsculas, espacios y `+` exactos en scripts):

| Ámbito | Patrón | Ejemplo |
|---|---|---|
| Base | `COD_<Juego>/Base N (<Menú>)` · **N se numera por juego** | `COD_BlackOps/Base 1 (Vortex)` |
| EBOOT | `EBOOT/<VARIANTE>/EBOOT.BIN` | `EBOOT/CEX-HEN/EBOOT.BIN` · `EBOOT/HEN + XUID/EBOOT.BIN` |
| EBOOT por región | `EBOOT/<VARIANTE>/<TitleID>/EBOOT.BIN` (opcional) | `EBOOT/DEX/BLUS30838/EBOOT.BIN` |
| SPRX distintos por variante | `SPRX/<VARIANTE>/*.sprx` | `SPRX/HEN/EternalPaste.sprx` |
| SPRX común | `SPRX/*.sprx`, o el árbol que va en `/dev_hdd0/tmp/` | `SPRX/MW3_Synergy.sprx` · `SPRX/Vortex/BO1/BO1.sprx` |
| Variantes | `DEX` · `CEX` · `HEN` · `CEX-HEN` · `HEN + XUID` (Ghosts: `cex` · `dex`) | — |
| Release | `Release/<CEX\|DEX\|HEN>/<COD_Juego>/<EBOOT\|SPRX>/` | `Release/HEN/COD_Mw3/SPRX/` |

⚠ Inconsistencias actuales (no corregir sin confirmarlo con el usuario): `EBOOT/HEN/EBOOT/EBOOT.BIN` tiene una
subcarpeta `EBOOT/` de más frente a `EBOOT/HEN + XUID/EBOOT.BIN`; Ghosts usa `cex`/`dex` en minúsculas.

---

## 4 · Inventario de binarios

Todos empiezan por `SCE\0` (`53434500`) → **SELF firmados**, tipo APP (disco), **sin cabecera NPDRM**.
Auth ID en todos: `0x1010000001000003`.
**Firma** = *key revision* del header SCE (offset `0x08`): `0x8000` = debug/FSELF (DEX) · `0x0004` = retail (CEX/HEN).

| Juego | Base | Archivo (relativo a la base) | Tamaño | Firma | md5 (8) |
|---|---|---|---:|---|---|
| MW3 | `Base 1 (Eternal)` | `EBOOT/DEX/BLES/EBOOT.BIN` | 7.2 MB | 0x8000 debug | `cd40f3d7` |
| MW3 | `Base 1 (Eternal)` | `EBOOT/DEX/BLUS30838/EBOOT.BIN` | 7.2 MB | 0x8000 debug | `cd40f3d7` |
| MW3 | `Base 1 (Eternal)` | `EBOOT/HEN/EBOOT/EBOOT.BIN` | 7.2 MB | 0x0004 retail | `e886099a` |
| MW3 | `Base 1 (Eternal)` | `EBOOT/HEN + XUID/EBOOT.BIN` | 7.2 MB | 0x0004 retail | `e886099a` |
| MW3 | `Base 1 (Eternal)` | `SPRX/DEX/MW3Eternal.sprx` | 156 KB | 0x0004 retail | `473d5caf` |
| MW3 | `Base 1 (Eternal)` | `SPRX/HEN/EternalMW3.sprx` | 191 KB | 0x0004 retail | `88167028` |
| MW3 | `Base 1 (Eternal)` | `SPRX/HEN/EternalPaste.sprx` | 4 KB | 0x0004 retail | `107d36cf` |
| MW3 | `Base 1 (Eternal)` | `SPRX/HEN + XUID/EternalMW3.sprx` | 191 KB | 0x0004 retail | `88167028` |
| MW3 | `Base 1 (Eternal)` | `SPRX/HEN + XUID/EternalPaste.sprx` | 4 KB | 0x0004 retail | `107d36cf` |
| MW3 | `Base 2 (Synergy)` | `EBOOT/CEX-HEN/EBOOT.BIN` | 3.7 MB | 0x0004 retail | `4bb6df2a` |
| MW3 | `Base 2 (Synergy)` | `EBOOT/DEX/EBOOT.BIN` | 7.2 MB | 0x8000 debug | `21cd3aed` |
| MW3 | `Base 2 (Synergy)` | `SPRX/MW3_Synergy.sprx` | 146 KB | 0x0004 retail | `7de2a37a` |
| Black Ops | `Base 1 (Vortex)` | `EBOOT/CEX-HEN/EBOOT.BIN` | 6.5 MB | 0x0004 retail | `2a7ee627` |
| Black Ops | `Base 1 (Vortex)` | `EBOOT/DEX/EBOOT.BIN` | 11.4 MB | 0x8000 debug | `b0792a0a` |
| Black Ops | `Base 1 (Vortex)` | `SPRX/Vortex/BO1/BO1.sprx` | 462 KB | 0x0004 retail | `ac500399` |
| Ghosts | `Base 1 (Eternal)` | `EBOOT/cex/EBOOT.BIN` | 5.9 MB | 0x0004 retail | `ede96b5d` |
| Ghosts | `Base 1 (Eternal)` | `EBOOT/dex/EBOOT.BIN` | 11.2 MB | 0x8000 debug | `eac0d8b4` |
| Ghosts | `Base 1 (Eternal)` | `SPRX/Ghosts_Eternal.sprx` | 20 KB | 0x0004 retail | `04e86cbb` |
| Ghosts | `Base 1 (Eternal)` | `SPRX/Ghosts_Eternal_original.sprx` | 165 KB | 0x0004 retail | `f8f4de84` |
| Ghosts | `Base 2 (Synergy)` | `EBOOT/cex/EBOOT.BIN` | 5.9 MB | 0x0004 retail | `f5b8e49e` |
| Ghosts | `Base 2 (Synergy)` | `EBOOT/dex/EBOOT.BIN` | 11.2 MB | 0x8000 debug | `c431cf24` |
| Ghosts | `Base 2 (Synergy)` | `SPRX/Ghosts_Synergy.sprx` | 6 KB | 0x0004 retail | `0e054b27` |
| Ghosts | `Base 2 (Synergy)` | `SPRX/Synergy_original.sprx` | 221 KB | 0x0004 retail | `82eb06b4` |

Otros binarios:
- `EternalEngineMW3Crack.rar` (raíz) · 7.4 MB · `7d79cdb2`.
- Black Ops Vortex: `SPRX/Vortex/BO1/Background/*.dds` (8 × 524 416 B) · `Configurations/BRYAN.ini` (6.7 KB) · `Key.txt` (12 B).
- El motor de MagicKey (`Tool/MagicKey/engine/`) es **copia exacta** (mismo md5) de los archivos de TrueAncestor.

### 4.1 · Cadena de carga en la consola (verificada descifrando cada binario)

Todas las rutas son relativas a **`/dev_hdd0/tmp/`**. 🔗 = cargador (SPRX pequeño que carga el menú real).

| Juego | Base · variantes | El EBOOT carga | → que carga | Datos del menú |
|---|---|---|---|---|
| MW3 | `Base 1 (Eternal)` · DEX (BLES, BLUS30838) | `MW3Eternal.sprx` | — | `Eternal_Engine/MW3/` |
| MW3 | `Base 1 (Eternal)` · HEN, HEN + XUID | `EternalPaste.sprx` 🔗 | `EternalMW3.sprx` | `Eternal_Engine/MW3/` |
| MW3 | `Base 2 (Synergy)` · DEX, CEX-HEN | `MW3_Synergy.sprx` | — | `Synergy_Framework/MW3/` |
| Black Ops | `Base 1 (Vortex)` · DEX, CEX-HEN | `Vortex/BO1/BO1.sprx` | — | ❓ rutas ocultas en el SPRX; el repo trae `Vortex/` completo |
| Ghosts | `Base 1 (Eternal)` · cex, dex | `Ghosts_Eternal.sprx` 🔗 | ❓ sin rutas legibles | `Eternal_Engine/Ghosts/` (según `_original`) |
| Ghosts | `Base 2 (Synergy)` · cex, dex | `Ghosts_Synergy.sprx` 🔗 | `Synergy_original.sprx` | `Synergy_Framework/Ghosts/` |

➡ Para instalar hay que copiar a `/dev_hdd0/tmp/` **todos los SPRX de la cadena** (y en Vortex, la carpeta `Vortex/` entera).

### 4.2 · Hallazgos verificados

- **Mismo ELF entre variantes**: descifrados (`scetool -d` retail, `unfself` DEX), estos pares son **idénticos byte a byte**:
  MW3 Synergy `CEX-HEN` = `DEX` · Black Ops Vortex `CEX-HEN` = `DEX` (11 906 144 B) · Ghosts Eternal `cex` = `dex` · Ghosts Synergy `cex` = `dex`.
- **MW3 Eternal `HEN + XUID` = `HEN`**: hoy el EBOOT y los dos SPRX tienen **el mismo md5** que los de `HEN`.
- **MW3 Eternal HEN vs DEX**: mismo ELF (7 578 328 B) con **157 bytes distintos**, todos intencionados:
  1. Puntero de carga del SPRX (`0x3EFAEF`: `ori r3,r3,0xF7D5` → `0xF7FE`) → apunta a `EternalPaste.sprx`.
  2. Cadenas de ruta: queda además `/dev_hdd0/tmp/Paradox/CE_MW3.sprx`, **sin ninguna referencia** (resto muerto).
  3. Dvar renombrado: `cg_drawMantleHint` → `scr_game_suicidepointloss`.
  4. Marca del generador: `M.W.3 E.B.O.O.T B.U.I.L.D.E.R - i.M.C.S.x` → se generó con *MW3 EBOOT Builder* (iMCSx).
- **EBOOT multirregión**: MW3 contiene `BLUS30838`, `BLES01428`–`BLES01434`, `BLJM60404`, `BLJM60422`;
  Black Ops contiene `BLUS30591`, `BLES01031`–`BLES01035`, `BLES01105`, `BLJM60286`, `BLJM60287`.
- **MW3 DEX Eternal vs Synergy**: mismo EBOOT de base; solo difieren la cabecera SCE y el nombre del SPRX.
- **Ghosts Synergy (`cex` y `dex`)**: conserva la cadena `Ghosts_Eternal.sprx` sin uso; el puntero se redirigió a
  `Ghosts_Synergy.sprx` (1 byte en `0x6D46F7`: `0xB755` → `0xB77E`).
- **`*_original.sprx`**: `Synergy_original.sprx` **es el menú que se ejecuta** (lo carga `Ghosts_Synergy.sprx`).
  `Ghosts_Eternal.sprx` no contiene rutas en claro → no se sabe si carga `Ghosts_Eternal_original.sprx`.
- **`BO1.sprx`** (Vortex) no contiene ninguna ruta ni nombre de archivo en claro (los oculta).
- **Parámetros de firma reales** (leídos con `scetool -i` y reproducidos por MagicKey, §6.3): retail = key revision `04`,
  auth `1010000001000003`, vendor `01000002`, APP, app version `0001000000000000`, fw version `0`, ctrl flags `40…02`,
  cap flags por defecto (`0x7B`), shdrs añadidos, comprimido. Las cabeceras muestran la marca de `scetool`.
- Los EBOOT retail comprimidos pesan menos (Synergy CEX-HEN 3.7 MB); el HEN de Eternal (7.2 MB) va sin comprimir.

---

## 5 · 🟡 Rama HEN (variantes para PS3HEN)

**HEN** (PS3HEN) habilita homebrew en consolas retail **sin CFW**. En este repo, todo lo destinado a HEN lleva
**firma retail `0x0004`** (EBOOT y SPRX). Un EBOOT `0x8000` (DEX/Rebug) **no** es válido para HEN.
Un EBOOT HEN es **el mismo EBOOT que el DEX, re-firmado en retail** (§1, regla verificada).
La variante HEN vive **dentro de su base**: `EBOOT/HEN/` (o `EBOOT/CEX-HEN/` si el mismo EBOOT sirve para CEX) y, si sus SPRX cambian, `SPRX/HEN/`.

**Estado actual**

| Juego | Menú | Variante HEN | EBOOT | SPRX a copiar en `/dev_hdd0/tmp/` | `Release/HEN/` |
|---|---|---|---|---|---|
| MW3 | Eternal | ✅ `HEN` · `HEN + XUID` | `EBOOT/HEN/EBOOT/` · `EBOOT/HEN + XUID/` | `EternalPaste.sprx` + `EternalMW3.sprx` | vacío |
| MW3 | Synergy | ✅ `CEX-HEN` | `EBOOT/CEX-HEN/` | `MW3_Synergy.sprx` | vacío |
| Black Ops | Vortex | ✅ `CEX-HEN` | `EBOOT/CEX-HEN/` | carpeta `Vortex/` completa | vacío |
| Ghosts | Eternal | ⏳ pendiente | candidato: `EBOOT/cex/` | `Ghosts_Eternal.sprx` (+ `_original`, cadena ❓) | vacío |
| Ghosts | Synergy | ⏳ pendiente | candidato: `EBOOT/cex/` | `Ghosts_Synergy.sprx` + `Synergy_original.sprx` | vacío |

Los candidatos de Ghosts son el mismo ELF que su `dex`, firmado en retail (igual que los `CEX-HEN` de MW3 Synergy y Vortex).
Están **sin probar en consola HEN**.

**Cómo obtener un EBOOT HEN a partir del DEX** (con MagicKey, §6)

1. Copia el EBOOT DEX (`0x8000`) a `Tool/MagicKey/input/Eboot/DEX/` y sus SPRX a `input/SPRX/<rama>/`.
2. **Sin cambios de código** → opción **[3] Convertir**.
   **Si el menú HEN carga otro SPRX** (como Eternal → `EternalPaste.sprx`) → **[1]**, parchea la ruta/puntero en el `.ELF`, y **[2]**.
   ⚠ **No uses [8] Invertir con los SPRX** para HEN: son retail y los pasaría a debug `8000` (solo DEX).
3. Toma `output/HEN/EBOOT/EBOOT.BIN` y `output/HEN/SPRX/*.sprx` (MagicKey ya verifica firma `0004` y ELF idéntico)
   y guárdalos en la base: `COD_<Juego>/Base N (<Menú>)/EBOOT/HEN/` y `SPRX/HEN/`.

**Checklist para una nueva release HEN**

1. **Variante**: `COD_<Juego>/Base N (<Menú>)/EBOOT/HEN/EBOOT.BIN` (o `CEX-HEN/`) y, si cambian, `SPRX/HEN/*.sprx` (convención §3).
2. **Firmas**: EBOOT y cada `.sprx` → `0004` (MagicKey [4] Estado, o `xxd -s 8 -l 2 -p "<archivo>"`).
3. **Cadena de carga**: confirma qué SPRX carga el EBOOT y si ese SPRX carga otro (§9) → anótalo en §4.1.
4. **Publicar**: copiar a `Release/HEN/COD_<Juego>/EBOOT/` y `Release/HEN/COD_<Juego>/SPRX/` (todos los SPRX de la cadena).
5. **Documentar en el mismo commit**: §1, §3, §4, §4.1 y §5 de este archivo · README (Contenido, Cadena de carga, Rama HEN, Estructura).
6. **Commit** con la convención del equipo (§2).

---

## 6 · 🔑 MagicKey (descifrar / editar / firmar para DEX · CEX · HEN)

Motor propio en `Tool/MagicKey/`. Autocontenido: su `engine/` lleva todo lo necesario (no depende de TrueAncestor).
Trabaja solo dentro de su carpeta (`input/` → `output/`): **no lee ni escribe en las bases `COD_*`**; copiar a/desde ellas es manual.

### 6.1 · Uso

| Opción | Qué hace | Modo sin menú |
|---|---|---|
| **[1] Descifrar** | Cada `input/Eboot/<T>/*.BIN` → `<nombre>.ELF` y cada `input/SPRX/<T>/*.sprx` → `<nombre>.prx`, **junto al original** | `MagicKey.cmd 1` |
| **[2] Firmar** | Cada `.ELF`/`.prx` de `input/` → `output/{DEX,CEX,HEN}/{EBOOT,SPRX}/<nombre>.BIN\|.sprx` y **verifica** cada salida | `MagicKey.cmd 2` |
| **[3] Convertir** | [1] + [2] sin editar (p. ej. DEX → CEX/HEN) | `MagicKey.cmd 3` |
| **[4] Estado** | Lista `input/` y `output/` con la firma detectada de cada archivo | `MagicKey.cmd 4` |
| **[8] Invertir** | Cada `*.BIN`/`*.sprx` **firmado** de `input/` → **firma contraria**: retail `0004` → FSELF `8000` en `output/DEX/{EBOOT,SPRX}/` (**SPRX incluidos**) · debug `8000` → retail `0004` en `output/CEX/` y `output/HEN/`. Firma el `.ELF`/`.prx` de [1] si existe (con ediciones); si no, descifra a `%TEMP%`. Verifica como [2] | `MagicKey.cmd 8` |
| [5] Carpeta · [6] Limpiar · [7] Ayuda | Explorador · vaciar `output` / borrar editables (con confirmación) · ayuda | solo menú |

- `<T>` = rama de origen (`DEX`, `CEX`, `HEN`; un `CEX-HEN` o `HEN + XUID` va en `CEX` o `HEN`). La carpeta es orientativa:
  MagicKey **detecta la firma real** (bytes `0x00` y `0x08`) y, si no coincide, avisa y usa el método correcto.
- `input/SPRX/<T>/` solo procesa `*.sprx` sueltos (no subcarpetas): para Vortex copia `BO1.sprx` y vuelve a colocarlo en `Vortex/BO1/`.
- Descifrado: `8000` → `unfself` · `0004`/retail → `scetool -d` · ya ELF → se copia. NPDRM (PSN) no soportado → TrueAncestor.
- Si el `.ELF`/`.prx` ya existe, el menú pregunta antes de sobrescribir; **el modo sin menú nunca sobrescribe** (lo omite).
- Verificación de [2] y [8]: cada salida se descifra a `%TEMP%\MagicKey_verify` y se compara con `fc /b` contra el ELF/PRX de origen;
  además se comprueba la key revision. Resultado `verificado` o `FALLO` por rama.
- [8] no escribe nunca en `input/`. Avisa si dos entradas acaban en la misma salida en una pasada (p. ej. dos `EBOOT.BIN` retail → `output/DEX/EBOOT/EBOOT.BIN`).
- [2] y [8] comparten las subrutinas de firma `:sign_retail` (CEX + HEN) y `:sign_debug` (FSELF `8000`).
- El contenido de `input/` y `output/` está **ignorado por git** (solo se versionan las carpetas con `.gitkeep`).

### 6.2 · Salidas por rama

| Rama | EBOOT | SPRX |
|---|---|---|
| 🟠 DEX | FSELF `8000` (`make_fself -u`) · mismo tamaño que los DEX del repo | retail `0004` (como todos los SPRX del repo) · con **[8]**: FSELF `8000` |
| 🟢 CEX | retail `0004` comprimido (`scetool`) | retail `0004` |
| 🟡 HEN | **mismo archivo que CEX** (como los `CEX-HEN` de MW3 Synergy y Vortex) | retail `0004` |

Validado con binarios reales: DEX→CEX de MW3 Synergy da **el mismo tamaño** (3 911 248 B) que el `CEX-HEN` original y
descifra al **mismo ELF**. En Ghosts el CEX sale ~1.4 KB más pequeño que el original (otra compresión), con ELF idéntico.

Validación de [8]: MW3 Synergy `CEX-HEN` → debug da **el mismo tamaño** (7 580 632 B) que el `DEX` del repo y el mismo ELF;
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
| `Tool/MagicKey/MagicKey.cmd` | Motor MagicKey (batch, ~560 líneas) | Lee solo la subrutina que necesites (`:op_*`, `:sign_one`, `:invert_one`, `:sign_retail`, `:sign_debug`, `:sig`…) |
| `Fix_desktop_ini(commits).cmd` | Batch: borra `desktop.ini` dentro de `.git/` y lanza `git status` | 35 líneas |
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
| **XUID** | Identificador de jugador que usa CoD; da nombre a la variante `HEN + XUID` del menú Eternal. |
| **Rama / variante** | Línea por plataforma (DEX, CEX, HEN…) dentro de cada base. No es una rama de git. |
| **BLES / BLUS / BLJM** | Prefijo de Title ID de disco: Europa / EE. UU. / Japón. |
| **Key revision** | Campo del header SCE que indica con qué claves se firmó (`0x8000` debug, `0x0004` retail). |
| **KLicensee / RAP** | Claves de licencia NPDRM; aquí no se usan (binarios de disco). |

---

## 9 · Recetas baratas (Git Bash, sin Python)

```bash
f="COD_Mw3/Base 1 (Eternal)/EBOOT/HEN/EBOOT/EBOOT.BIN"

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
- **Carpetas vacías**: git no las guarda. Las necesarias llevan `.gitkeep`: `Release/*/*/*`, `Tool/MagicKey/{input,output}/*`,
  `raps/`, `self/`, `temp/` y `Vortex/BO1/Stats/`.
- **`.cmd` con LF**: saltos a etiquetas erróneos → §6.4.

---

## 11 · Reglas para agentes

- ✅ Entre comillas toda ruta. Respeta nombres, mayúsculas, espacios y `+` de §3.
- ✅ `git status` antes de empezar (carpeta compartida, §2).
- ✅ Antes de modificar un binario, verifica su md5 contra §4.
- ✅ Nuevas variantes dentro de su base: `Base N (<Menú>)/EBOOT/<VARIANTE>/` y, si cambian, `SPRX/<VARIANTE>/`.
- ✅ Builds finales en `Release/<CEX|DEX|HEN>/<COD_Juego>/<EBOOT|SPRX>/`, con todos los SPRX de la cadena.
- ✅ Descifrar/firmar: **MagicKey en modo sin menú** (`MagicKey.cmd 1|2|3|4|8`) o las recetas de §9 con salida fuera del repo.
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

<sub>Última revisión del mapa: 2026-12-06 · commit base `f5c5721` + reestructuración en curso (MW3 por variantes, Black Ops) + MagicKey [8] Invertir</sub>
