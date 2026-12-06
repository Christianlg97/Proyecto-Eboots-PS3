# 🤖 AGENTS.md — Mapa del proyecto para IAs

> **LÉEME ANTES DE EXPLORAR.** Este archivo describe el repositorio completo.
> Con él no necesitas `grep`, `find` ni leer archivos para orientarte.
> Casi todo el repo son **binarios firmados/cifrados**: buscar texto en ellos solo gasta tokens.

---

## 0 · Protocolo rápido (TL;DR)

1. **Ubica archivos con este mapa** (§3 y §4). Si sospechas cambios: `git ls-files` (barato) y compara con §4.
2. **No hagas `grep`/`Read` sobre** `*.BIN`, `*.sprx`, `*.exe`, `*.dll`, `data/*`. Son binarios o claves; no aportan nada legible.
3. **Texto legible del repo**: solo lo listado en §5.
4. **Para inspeccionar un binario** usa las recetas de §7 (`xxd` con pocos bytes, `md5sum`).
5. **Si cambias estructura o binarios, actualiza este archivo** (§10). Es la fuente de verdad.

---

## 1 · Qué es

Repositorio de trabajo para **EBOOT.BIN y SPRX modificados (mod menus) de Call of Duty en PS3**.
Cada juego tiene dos **bases** (menús SPRX de origen): **Base 1 = Eternal**, **Base 2 = Synergy**.
Cada base incluye los `EBOOT.BIN` por variante de consola (CEX / DEX / HEN / región) y el `.sprx` del menú.
Se incluye **TrueAncestor SELF Resigner v1.98** para (re)firmar/descifrar EBOOT y SPRX.
`Release/` es el destino previsto para los builds finales (vacío por ahora).

| Juego | Carpeta | Estado |
|---|---|---|
| CoD: Modern Warfare 3 | `COD_Mw3/` | Base 1 y Base 2 con EBOOT + SPRX |
| CoD: Ghosts | `COD_Ghost/` | Base 1 y Base 2 con EBOOT + SPRX (+ copia `_original`) |
| CoD: Modern Warfare 2 | `COD_Mw2/` | **Vacío** (pendiente) |

---

## 2 · Entorno (importante para ejecutar comandos)

- **SO**: Windows 11 · shell **Git Bash** (sintaxis POSIX, rutas con `/`).
- **No hay Python** (el alias de `python` abre la Microsoft Store). Tampoco `strings`.
  Disponibles: `git`, `xxd`, `md5sum`, `file`, `find`, `head`, `od`.
- **El repo vive en Google Drive** (`E:\Mi unidad\Nube Comunitaria\...`). Drive crea `desktop.ini` en **cada** carpeta, también dentro de `.git/` → ver §8.
- **Rutas con espacios y paréntesis** (`Base 1 (Eternal)`) → **siempre entre comillas**.
- `core.autocrlf=true`. Sin remoto git configurado. Rama: `main`.

---

## 3 · Árbol anotado

```text
Proyecto Eboots PS3/
├── AGENTS.md                      ← este mapa (fuente de verdad para IAs)
├── CLAUDE.md · GEMINI.md          ← punteros a AGENTS.md (Claude Code / Gemini CLI)
├── .github/copilot-instructions.md← puntero a AGENTS.md (GitHub Copilot)
├── README.md                      ← documentación para humanos
├── .gitignore                     ← ignora desktop.ini, basura de Windows/Drive, temp del resigner
├── Fix_desktop_ini(commits).cmd   ← repara .git cuando Drive mete desktop.ini dentro (§8)
│
├── COD_Mw3/
│   ├── Base 1 (Eternal)/
│   │   ├── EBOOT/BLES/EBOOT.BIN         ⚠ idéntico a BLUS30838 (mismo md5)
│   │   ├── EBOOT/BLUS30838/EBOOT.BIN
│   │   └── SPRX/MW3Eternal.sprx
│   └── Base 2 (Synergy)/
│       ├── EBOOT/CEX-HEN/EBOOT.BIN
│       ├── EBOOT/DEX/EBOOT.BIN
│       └── SPRX/MW3_Synergy.sprx
│
├── COD_Ghost/
│   ├── Base 1 (Eternal)/
│   │   ├── EBOOT/cex/EBOOT.BIN
│   │   ├── EBOOT/dex/EBOOT.BIN
│   │   └── SPRX/Ghosts_Eternal.sprx · Ghosts_Eternal_original.sprx
│   └── Base 2 (Synergy)/
│       ├── EBOOT/cex/EBOOT.BIN
│       ├── EBOOT/dex/EBOOT.BIN
│       └── SPRX/Ghosts_Synergy.sprx · Synergy_original.sprx
│
├── COD_Mw2/                       (vacío · .gitkeep)
├── Release/EBOOT/ · Release/SPRX/ (vacíos · .gitkeep) → salida final
│
└── Tool/TrueAncestor SELF Resigner/   (v1.98)
    ├── resigner.exe       menú de consola INTERACTIVO (no ejecutar sin pedirlo)
    ├── history.txt        changelog v1.0 → v1.98
    ├── data/              keys (INI scetool) · ldr_curves · vsh_curves  ⛔ NO LEER
    ├── tool/              scetool · make_fself · make_fself_npdrm · unfself · FixELF
    │                      Rtlen · klic_bruteforcer · sfk · msvcr100.dll · zlib1.dll · klics.txt
    ├── raps/              .rap para firmar SELF locales (vacío)
    ├── self/              entrada para firma por lotes de SELF/SPRX (vacío)
    └── temp/              intermedios (ignorado por git)
```

**⚠ Nombres de variante inconsistentes** (respeta mayúsculas exactas en scripts):
Ghosts usa `cex`/`dex` (minúsculas) · MW3 Base 1 usa región `BLES`/`BLUS30838` · MW3 Base 2 usa `CEX-HEN`/`DEX`.

---

## 4 · Inventario de binarios

Todos empiezan por `SCE\0` (`53434500`) → **SELF firmados**, tipo APP (disco), **sin cabecera NPDRM** (no son de PSN).
Auth ID en todos: `0x1010000001000003`.
**Firma** = *key revision* del header SCE (offset `0x08`): `0x8000` = debug/FSELF (DEX) · `0x0004` = retail (CEX).

| Juego | Base | Archivo (relativo a la base) | Tamaño | Firma | md5 (8) |
|---|---|---|---:|---|---|
| MW3 | Eternal | `EBOOT/BLES/EBOOT.BIN` | 7.2 MB | 0x8000 debug | `cd40f3d7` |
| MW3 | Eternal | `EBOOT/BLUS30838/EBOOT.BIN` | 7.2 MB | 0x8000 debug | `cd40f3d7` |
| MW3 | Eternal | `SPRX/MW3Eternal.sprx` | 156 KB | 0x0004 retail | `473d5caf` |
| MW3 | Synergy | `EBOOT/CEX-HEN/EBOOT.BIN` | 3.7 MB | 0x0004 retail | `4bb6df2a` |
| MW3 | Synergy | `EBOOT/DEX/EBOOT.BIN` | 7.2 MB | 0x8000 debug | `21cd3aed` |
| MW3 | Synergy | `SPRX/MW3_Synergy.sprx` | 146 KB | 0x0004 retail | `7de2a37a` |
| Ghosts | Eternal | `EBOOT/cex/EBOOT.BIN` | 5.9 MB | 0x0004 retail | `ede96b5d` |
| Ghosts | Eternal | `EBOOT/dex/EBOOT.BIN` | 11.2 MB | 0x8000 debug | `eac0d8b4` |
| Ghosts | Eternal | `SPRX/Ghosts_Eternal.sprx` | 20 KB | 0x0004 retail | `04e86cbb` |
| Ghosts | Eternal | `SPRX/Ghosts_Eternal_original.sprx` | 165 KB | 0x0004 retail | `f8f4de84` |
| Ghosts | Synergy | `EBOOT/cex/EBOOT.BIN` | 5.9 MB | 0x0004 retail | `f5b8e49e` |
| Ghosts | Synergy | `EBOOT/dex/EBOOT.BIN` | 11.2 MB | 0x8000 debug | `c431cf24` |
| Ghosts | Synergy | `SPRX/Ghosts_Synergy.sprx` | 6 KB | 0x0004 retail | `0e054b27` |
| Ghosts | Synergy | `SPRX/Synergy_original.sprx` | 221 KB | 0x0004 retail | `82eb06b4` |

**Observaciones**
- MW3 Base 1: `BLES` y `BLUS30838` son **el mismo archivo** y ambos están firmados como **debug** (0x8000), pese a no estar en carpeta DEX.
- Ghosts: los `.sprx` sin sufijo son mucho más pequeños que su `_original` (20 KB vs 165 KB; 6 KB vs 221 KB). Los `_original` son la **copia de referencia sin modificar** → no sobrescribir.
- Los EBOOT CEX de Ghosts (~5.9 MB) y el CEX-HEN de MW3 (3.7 MB) son más pequeños que sus DEX: el resigner comprime datos por defecto (history v1.85).

---

## 5 · Archivos de texto (lo único que merece `Read`)

| Archivo | Contenido | Consejo |
|---|---|---|
| `AGENTS.md` / `README.md` | Documentación | — |
| `Fix_desktop_ini(commits).cmd` | Batch: borra `desktop.ini` dentro de `.git/` y lanza `git status` | 35 líneas |
| `Tool/.../history.txt` | Changelog del resigner (v1.0 → v1.98) | Basta con las primeras ~20 líneas |
| `Tool/.../tool/klics.txt` | 308 líneas `KLICENSEE_HEX  Nombre` (pool para klic_bruteforcer) | Usa `grep -i "<juego>"`, no lo leas entero |
| `Tool/.../data/keys` | INI de claves de scetool | ⛔ No leer: grande e irrelevante |

---

## 6 · Glosario mínimo

| Término | Significado |
|---|---|
| **EBOOT.BIN** | Ejecutable principal del juego (SELF firmado). |
| **SPRX** | Módulo/plugin PRX firmado; aquí, el mod menu que carga el EBOOT. |
| **SELF / FSELF** | ELF firmado de Sony / *fake*-SELF firmado en modo debug. |
| **CEX** | Consola retail (con CFW). **DEX**: consola de desarrollo/debug. **HEN**: Homebrew Enabler sobre CEX. |
| **BLES / BLUS** | Prefijo de Title ID de disco: Europa / EE. UU. (`BLUS30838` = MW3 EE. UU.). |
| **Key revision** | Campo del header SCE que indica con qué claves se firmó. |
| **KLicensee / RAP** | Claves de licencia NPDRM; aquí no se usan (binarios de disco). |

---

## 7 · Recetas baratas (Git Bash, sin Python)

```bash
f="COD_Mw3/Base 2 (Synergy)/EBOOT/DEX/EBOOT.BIN"

xxd -l 4 -p "$f"          # 53434500 = SCE (firmado) · 7f454c46 = ELF (descifrado)
xxd -s 8 -l 2 -p "$f"     # key revision: 8000 = debug/DEX · 0004 = retail/CEX
md5sum "$f" | cut -c1-8   # comparar con §4
cmp -s "$a" "$b" && echo iguales

git ls-files -- '*.BIN' '*.sprx'      # inventario actual
git status --short                    # qué cambió
```

---

## 8 · Problema conocido: Google Drive + Git

- Drive crea `desktop.ini` en cada carpeta. En el árbol de trabajo están **ignorados** (`.gitignore`).
- **Dentro de `.git/`** Drive también los crea y **corrompen Git** (errores tipo `bad ref`, `invalid object`, refs raras).
  Solución: ejecutar **`Fix_desktop_ini(commits).cmd`** (doble clic en Windows) y repetir el comando de git.
- Las carpetas vacías se conservan con `.gitkeep`.

---

## 9 · Reglas para agentes

- ✅ Entre comillas toda ruta. Respeta mayúsculas de las variantes (§3).
- ✅ Antes de modificar un binario, verifica su md5 contra §4.
- ⛔ No leer ni buscar dentro de binarios ni de `data/keys`.
- ⛔ No sobrescribir `*_original.sprx`.
- ⛔ No ejecutar `.exe` del resigner (son interactivos/Windows) salvo petición explícita.
- ⛔ No versionar `desktop.ini` ni contenido de `temp/`.
- 📦 Los builds finales van a `Release/EBOOT/` y `Release/SPRX/`.

---

## 10 · Mantenimiento de este mapa

Actualiza **en el mismo cambio** que lo provoque:
- Nuevo juego/base/variante → §1, §3 y §4.
- Binario reemplazado → tamaño, firma y md5 en §4 (recetas en §7).
- Nueva herramienta o script → §3 y §5.
- Si añades otro asistente de IA, crea su archivo puntero hacia `AGENTS.md` (ver `CLAUDE.md`).

<sub>Última revisión del mapa: 2026-12-06 · commit base `b6a2b1f`</sub>
