<div align="center">

# 🎮 Proyecto Eboots PS3

### EBOOTs y mod menus SPRX para *Call of Duty* en PlayStation 3

<br>

![Plataforma](https://img.shields.io/badge/Plataforma-PlayStation%203-003791?style=for-the-badge&logo=playstation&logoColor=white)
![Juegos](https://img.shields.io/badge/Juegos-Call%20of%20Duty-1b1b1b?style=for-the-badge)
![Consolas](https://img.shields.io/badge/CEX%20·%20DEX%20·%20HEN-compatible-6e40c9?style=for-the-badge)
![Estado](https://img.shields.io/badge/Estado-En%20desarrollo-f39c12?style=for-the-badge)

![Bases](https://img.shields.io/badge/Bases-Eternal%20%7C%20Synergy-2ea44f?style=flat-square)
![Resigner](https://img.shields.io/badge/TrueAncestor%20Resigner-v1.98-informational?style=flat-square)
![Sync](https://img.shields.io/badge/Sincronizado-Google%20Drive-4285F4?style=flat-square&logo=googledrive&logoColor=white)
![AI Ready](https://img.shields.io/badge/AI%20ready-AGENTS.md-black?style=flat-square)

<br>

[📦 Contenido](#-contenido) •
[🗂️ Estructura](#️-estructura) •
[🔄 Flujo](#-flujo-de-trabajo) •
[🛠️ Herramientas](#️-herramientas) •
[🩹 Problemas](#-solución-de-problemas) •
[🤖 IA](#-trabajar-con-ia)

</div>

---

## ✨ Qué es

Biblioteca de trabajo que reúne, por juego, los **`EBOOT.BIN`** preparados para cada tipo de consola y los **mod menus `.sprx`** que cargan.
Cada juego parte de **dos bases**:

<table>
<tr>
<td width="50%" align="center">

### 🟣 Base 1 · **Eternal**
Primera base de menú SPRX

</td>
<td width="50%" align="center">

### 🔵 Base 2 · **Synergy**
Segunda base de menú SPRX

</td>
</tr>
</table>

Los resultados finales se dejan en **`Release/`**, listos para copiar a la consola.

---

## 📦 Contenido

| | Juego | 🟣 Base 1 · Eternal | 🔵 Base 2 · Synergy |
|:-:|---|---|---|
| 🪖 | **Modern Warfare 3** | ✅ EBOOT `BLES` · `BLUS30838`<br>✅ `MW3Eternal.sprx` | ✅ EBOOT `CEX-HEN` · `DEX`<br>✅ `MW3_Synergy.sprx` |
| 👻 | **Ghosts** | ✅ EBOOT `CEX` · `DEX`<br>✅ `Ghosts_Eternal.sprx` (+ original) | ✅ EBOOT `CEX` · `DEX`<br>✅ `Ghosts_Synergy.sprx` (+ original) |
| 🎖️ | **Modern Warfare 2** | ⏳ Pendiente | ⏳ Pendiente |

<details>
<summary><b>🔍 Detalle técnico de cada binario (tamaño · firma · md5)</b></summary>
<br>

> Todos son **SELF firmados** (`SCE\0`) de disco, sin NPDRM.
> **Firma**: 🟢 `0x0004` retail (CEX) · 🟠 `0x8000` debug/FSELF (DEX).

| Juego | Base | Archivo | Tamaño | Firma | md5 |
|---|---|---|--:|:-:|---|
| MW3 | Eternal | `EBOOT/BLES/EBOOT.BIN` | 7.2 MB | 🟠 | `cd40f3d7…` |
| MW3 | Eternal | `EBOOT/BLUS30838/EBOOT.BIN` | 7.2 MB | 🟠 | `cd40f3d7…` |
| MW3 | Eternal | `SPRX/MW3Eternal.sprx` | 156 KB | 🟢 | `473d5caf…` |
| MW3 | Synergy | `EBOOT/CEX-HEN/EBOOT.BIN` | 3.7 MB | 🟢 | `4bb6df2a…` |
| MW3 | Synergy | `EBOOT/DEX/EBOOT.BIN` | 7.2 MB | 🟠 | `21cd3aed…` |
| MW3 | Synergy | `SPRX/MW3_Synergy.sprx` | 146 KB | 🟢 | `7de2a37a…` |
| Ghosts | Eternal | `EBOOT/cex/EBOOT.BIN` | 5.9 MB | 🟢 | `ede96b5d…` |
| Ghosts | Eternal | `EBOOT/dex/EBOOT.BIN` | 11.2 MB | 🟠 | `eac0d8b4…` |
| Ghosts | Eternal | `SPRX/Ghosts_Eternal.sprx` | 20 KB | 🟢 | `04e86cbb…` |
| Ghosts | Eternal | `SPRX/Ghosts_Eternal_original.sprx` | 165 KB | 🟢 | `f8f4de84…` |
| Ghosts | Synergy | `EBOOT/cex/EBOOT.BIN` | 5.9 MB | 🟢 | `f5b8e49e…` |
| Ghosts | Synergy | `EBOOT/dex/EBOOT.BIN` | 11.2 MB | 🟠 | `c431cf24…` |
| Ghosts | Synergy | `SPRX/Ghosts_Synergy.sprx` | 6 KB | 🟢 | `0e054b27…` |
| Ghosts | Synergy | `SPRX/Synergy_original.sprx` | 221 KB | 🟢 | `82eb06b4…` |

> ⚠️ En MW3 Base 1, los EBOOT `BLES` y `BLUS30838` son **idénticos** y ambos tienen firma debug.

</details>

---

## 🗂️ Estructura

```text
📁 Proyecto Eboots PS3
├── 📁 COD_Mw3
│   ├── 📁 Base 1 (Eternal)
│   │   ├── 📁 EBOOT ─ BLES · BLUS30838
│   │   └── 📁 SPRX  ─ MW3Eternal.sprx
│   └── 📁 Base 2 (Synergy)
│       ├── 📁 EBOOT ─ CEX-HEN · DEX
│       └── 📁 SPRX  ─ MW3_Synergy.sprx
├── 📁 COD_Ghost
│   ├── 📁 Base 1 (Eternal)
│   │   ├── 📁 EBOOT ─ cex · dex
│   │   └── 📁 SPRX  ─ Ghosts_Eternal.sprx · Ghosts_Eternal_original.sprx
│   └── 📁 Base 2 (Synergy)
│       ├── 📁 EBOOT ─ cex · dex
│       └── 📁 SPRX  ─ Ghosts_Synergy.sprx · Synergy_original.sprx
├── 📁 COD_Mw2                         ⏳ pendiente
├── 📁 Release                         📦 builds finales
│   ├── 📁 EBOOT
│   └── 📁 SPRX
├── 📁 Tool
│   └── 📁 TrueAncestor SELF Resigner  🔏 firma / descifrado
├── 🩹 Fix_desktop_ini(commits).cmd
├── 🤖 AGENTS.md · CLAUDE.md · GEMINI.md
└── 📖 README.md
```

> 💡 Cada carpeta `EBOOT/` contiene **una subcarpeta por variante de consola**, y dentro un único `EBOOT.BIN`.
> Los archivos `*_original.sprx` son la **copia de referencia sin modificar**: no los sobrescribas.

---

## 🔄 Flujo de trabajo

```mermaid
flowchart LR
    A["🧩 Base SPRX<br/>Eternal / Synergy"] --> B["✏️ Modificar<br/>menú .sprx"]
    B --> C["🔏 TrueAncestor<br/>SELF Resigner"]
    D["💿 EBOOT.BIN<br/>del juego"] --> C
    C --> E{"🎯 Variante"}
    E -->|CEX / HEN| F["🟢 Firma retail"]
    E -->|DEX| G["🟠 Firma debug"]
    F --> H["📦 Release/"]
    G --> H
    H --> I["🎮 PS3"]
```

1. **Elige la base** (Eternal o Synergy) del juego en `COD_*/Base N (...)`.
2. **Modifica o sustituye** el `.sprx` en su carpeta `SPRX/`.
3. **Firma** con TrueAncestor SELF Resigner según la consola de destino (CEX, DEX o HEN).
4. **Copia** el resultado a `Release/EBOOT/` y `Release/SPRX/`.
5. **Prueba** en la consola y actualiza el inventario de [`AGENTS.md`](AGENTS.md).

---

## 🛠️ Herramientas

### 🔏 TrueAncestor SELF Resigner `v1.98`

Ubicación: `Tool/TrueAncestor SELF Resigner/` · ejecutar **`resigner.exe`** (menú de consola en Windows).

| Componente | Función |
|---|---|
| `resigner.exe` | Menú principal: firmar, descifrar y parchear EBOOT/SELF/SPRX |
| `tool/scetool.exe` | Motor de cifrado/descifrado y firma de SELF |
| `tool/make_fself*.exe` · `unfself.exe` | Crear / deshacer *fake-SELF* (debug) |
| `tool/FixELF.exe` · `Rtlen.exe` | Parcheo del ELF antes de firmar |
| `tool/klic_bruteforcer.exe` + `klics.txt` | Búsqueda de KLicensee (juegos PSN) |
| `tool/sfk.exe` | Swiss File Knife (utilidades de archivo) |
| `data/` | Claves y curvas de scetool |
| `raps/` · `self/` · `temp/` | Licencias `.rap` · entrada por lotes · temporales |

📜 El historial de cambios está en `history.txt`.

---

## 🩹 Solución de problemas

<details>
<summary><b>💥 Git falla con errores raros (<code>bad ref</code>, <code>invalid object</code>…)</b></summary>
<br>

Google Drive crea archivos `desktop.ini` **dentro de `.git/`**, y eso corrompe el repositorio.

**Solución:** haz doble clic en **`Fix_desktop_ini(commits).cmd`**. El script:

1. Busca y elimina todos los `desktop.ini` de `.git/`.
2. Verifica con PowerShell que no quede ninguno.
3. Muestra `git status` para comprobar que todo está bien.

</details>

<details>
<summary><b>📄 Aparecen <code>desktop.ini</code> en <code>git status</code></b></summary>
<br>

No debería ocurrir: el `.gitignore` los excluye. Si alguno ya estaba versionado:

```bash
git rm -r --cached -- '*desktop.ini'
```

(Solo los quita del repositorio; los archivos siguen en disco.)

</details>

<details>
<summary><b>📁 Una carpeta vacía no aparece al clonar</b></summary>
<br>

Git no guarda carpetas vacías. Las carpetas necesarias (`COD_Mw2`, `Release/*`, `raps`, `self`, `temp`) llevan un `.gitkeep`.

</details>

---

## 📚 Glosario

<details>
<summary><b>Ver términos</b></summary>
<br>

| Término | Significado |
|---|---|
| **EBOOT.BIN** | Ejecutable principal del juego (SELF firmado) |
| **SPRX** | Módulo PRX firmado; aquí, el mod menu que carga el juego |
| **SELF / FSELF** | ELF firmado por Sony / *fake*-SELF firmado en modo debug |
| **CEX** | Consola retail (normalmente con CFW) |
| **DEX** | Consola de desarrollo / debug |
| **HEN** | *Homebrew Enabler* sobre una consola CEX |
| **BLES / BLUS** | Prefijo del Title ID de disco: Europa / EE. UU. |
| **KLicensee / RAP** | Claves de licencia de juegos PSN (NPDRM) |

</details>

---

## 🤖 Trabajar con IA

Este repositorio incluye un **mapa para asistentes de IA**: [`AGENTS.md`](AGENTS.md).

| Asistente | Archivo que lee | Cómo llega a `AGENTS.md` |
|---|---|---|
| Codex · Cursor · Copilot agent · Windsurf | `AGENTS.md` | Directamente |
| Claude Code | `CLAUDE.md` | Importa `@AGENTS.md` |
| Gemini CLI | `GEMINI.md` | Importa `@./AGENTS.md` |
| GitHub Copilot Chat | `.github/copilot-instructions.md` | Lo indica |

El mapa describe el árbol, el inventario de binarios y las reglas de trabajo, así la IA **no necesita hacer `grep` sobre binarios** y gasta muchos menos tokens.

> 📝 **Si cambias algo** (nuevo juego, binario reemplazado, nueva herramienta), **actualiza `AGENTS.md`** en el mismo commit.

---

## ⚖️ Aviso

Proyecto con fines **educativos, de investigación y de preservación**. Úsalo bajo tu responsabilidad y preferiblemente en partidas privadas u offline; modificar juegos puede infringir sus términos de servicio.

## 🙏 Créditos

- **TrueAncestor SELF Resigner** — JjKkYu (parche ELF por Ftsm)
- **scetool** — naehrwert
- Menús **Eternal** y **Synergy** — sus respectivos autores

<div align="center">
<br>

<sub>Hecho con 💜 para la comunidad PS3 · <b>Biblioteca de chetos</b></sub>

</div>
