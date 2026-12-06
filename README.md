<div align="center">

# 🎮 Proyecto Eboots PS3

### EBOOTs y mod menus SPRX para *Call of Duty* en PlayStation 3

<br>

![Plataforma](https://img.shields.io/badge/Plataforma-PlayStation%203-003791?style=for-the-badge&logo=playstation&logoColor=white)
![Juegos](https://img.shields.io/badge/MW3%20·%20Ghosts%20·%20Black%20Ops-Call%20of%20Duty-1b1b1b?style=for-the-badge)
![Consolas](https://img.shields.io/badge/CEX%20·%20DEX%20·%20HEN-compatible-6e40c9?style=for-the-badge)
![Estado](https://img.shields.io/badge/Estado-En%20desarrollo-f39c12?style=for-the-badge)

![Bases](https://img.shields.io/badge/Bases-Eternal%20%7C%20Synergy%20%7C%20Vortex-2ea44f?style=flat-square)
![Rama HEN](https://img.shields.io/badge/Rama%20HEN-activa-f1c40f?style=flat-square)
![MagicKey](https://img.shields.io/badge/MagicKey-descifrar%20%C2%B7%20firmar-e84393?style=flat-square)
![Resigner](https://img.shields.io/badge/TrueAncestor%20Resigner-v1.98-informational?style=flat-square)
![Sync](https://img.shields.io/badge/Sincronizado-Google%20Drive-4285F4?style=flat-square&logo=googledrive&logoColor=white)
![AI Ready](https://img.shields.io/badge/AI%20ready-AGENTS.md-black?style=flat-square)

<br>

[📦 Contenido](#-contenido) •
[🧭 Cadena de carga](#-cadena-de-carga) •
[🟡 Rama HEN](#-rama-hen) •
[🔑 MagicKey](#-magickey) •
[🗂️ Estructura](#️-estructura) •
[🔄 Flujo](#-flujo-de-trabajo) •
[🛠️ Herramientas](#️-otras-herramientas) •
[🩹 Problemas](#-solución-de-problemas) •
[🤖 IA](#-trabajar-con-ia)

</div>

---

## ✨ Qué es

Biblioteca de trabajo que reúne, por juego, los **`EBOOT.BIN`** preparados para cada tipo de consola y los **mod menus `.sprx`** que cargan.
Cada juego tiene una **base por menú**:

<table>
<tr>
<td width="33%" align="center">

### 🟣 **Eternal**
MW3 · Ghosts

</td>
<td width="33%" align="center">

### 🔵 **Synergy**
MW3 · Ghosts

</td>
<td width="33%" align="center">

### 🔴 **Vortex**
Black Ops

</td>
</tr>
</table>

Dentro de cada base, los EBOOT y SPRX se separan por **variante de consola** (la *rama*). Cada una exige una firma concreta en el EBOOT:

| Variante | Consola | Firma del EBOOT |
|:-:|---|---|
| 🟠 **DEX** | Consola DEX o CFW **Rebug** en modo DEX | `0x8000` · debug |
| 🟢 **CEX** | Retail con CFW | `0x0004` · retail |
| 🟡 **HEN** | Retail con PS3HEN (sin CFW) | `0x0004` · retail |
| 🟢🟡 **CEX-HEN** | Un solo EBOOT retail para CEX y HEN | `0x0004` · retail |
| 🟡 **HEN + XUID** | Variante HEN del menú Eternal con XUID | `0x0004` · retail |

> 🔑 **Entre variantes solo cambia la firma del mismo EBOOT.** Descifrados, el EBOOT retail y el DEX de una base son idénticos byte a byte. **[MagicKey](#-magickey)** hace ese cambio de firma por ti.
>
> ℹ️ Aquí *rama* significa **variante por plataforma**, no una rama de git. Todo vive en `main`.

Los resultados finales se dejan en **`Release/<CEX|DEX|HEN>/<juego>/`**, listos para copiar a la consola.

---

## 📦 Contenido

| | Juego | 🟣 Eternal | 🔵 Synergy | 🔴 Vortex |
|:-:|---|---|---|---|
| 🪖 | **Modern Warfare 3** | `Base 1 (Eternal)`<br>🟠 **DEX** · `BLES` · `BLUS30838` + `MW3Eternal.sprx`<br>🟡 **HEN** + `EternalPaste.sprx` 🔗 `EternalMW3.sprx`<br>🟡 **HEN + XUID** (hoy = HEN) | `Base 2 (Synergy)`<br>🟠 **DEX** · 🟢🟡 **CEX-HEN**<br>+ `MW3_Synergy.sprx` | — |
| 💀 | **Black Ops** | — | — | `Base 1 (Vortex)`<br>🟠 **DEX** · 🟢🟡 **CEX-HEN**<br>+ `Vortex/BO1/BO1.sprx` y datos |
| 👻 | **Ghosts** | `Base 1 (Eternal)`<br>🟢 **cex** · 🟠 **dex**<br>+ `Ghosts_Eternal.sprx` 🔗 + `_original` | `Base 2 (Synergy)`<br>🟢 **cex** · 🟠 **dex**<br>+ `Ghosts_Synergy.sprx` 🔗 `Synergy_original.sprx` | — |

<sub>🔗 = cargador: un SPRX pequeño que carga el menú real.</sub>

<details>
<summary><b>🔍 Detalle técnico de cada binario (tamaño · firma · md5)</b></summary>
<br>

> Todos son **SELF firmados** (`SCE\0`) de disco, sin NPDRM.
> **Firma**: 🟢 `0x0004` retail (CEX / HEN) · 🟠 `0x8000` debug/FSELF (DEX).

| Juego | Base | Archivo | Tamaño | Firma | md5 |
|---|---|---|--:|:-:|---|
| MW3 | `Base 1 (Eternal)` | `EBOOT/DEX/BLES/EBOOT.BIN` | 7.2 MB | 🟠 | `cd40f3d7…` |
| MW3 | `Base 1 (Eternal)` | `EBOOT/DEX/BLUS30838/EBOOT.BIN` | 7.2 MB | 🟠 | `cd40f3d7…` |
| MW3 | `Base 1 (Eternal)` | `EBOOT/HEN/EBOOT/EBOOT.BIN` | 7.2 MB | 🟢 | `e886099a…` |
| MW3 | `Base 1 (Eternal)` | `EBOOT/HEN + XUID/EBOOT.BIN` | 7.2 MB | 🟢 | `e886099a…` |
| MW3 | `Base 1 (Eternal)` | `SPRX/DEX/MW3Eternal.sprx` | 156 KB | 🟢 | `473d5caf…` |
| MW3 | `Base 1 (Eternal)` | `SPRX/HEN/EternalMW3.sprx` | 191 KB | 🟢 | `88167028…` |
| MW3 | `Base 1 (Eternal)` | `SPRX/HEN/EternalPaste.sprx` | 4 KB | 🟢 | `107d36cf…` |
| MW3 | `Base 1 (Eternal)` | `SPRX/HEN + XUID/EternalMW3.sprx` | 191 KB | 🟢 | `88167028…` |
| MW3 | `Base 1 (Eternal)` | `SPRX/HEN + XUID/EternalPaste.sprx` | 4 KB | 🟢 | `107d36cf…` |
| MW3 | `Base 2 (Synergy)` | `EBOOT/CEX-HEN/EBOOT.BIN` | 3.7 MB | 🟢 | `4bb6df2a…` |
| MW3 | `Base 2 (Synergy)` | `EBOOT/DEX/EBOOT.BIN` | 7.2 MB | 🟠 | `21cd3aed…` |
| MW3 | `Base 2 (Synergy)` | `SPRX/MW3_Synergy.sprx` | 146 KB | 🟢 | `7de2a37a…` |
| Black Ops | `Base 1 (Vortex)` | `EBOOT/CEX-HEN/EBOOT.BIN` | 6.5 MB | 🟢 | `2a7ee627…` |
| Black Ops | `Base 1 (Vortex)` | `EBOOT/DEX/EBOOT.BIN` | 11.4 MB | 🟠 | `b0792a0a…` |
| Black Ops | `Base 1 (Vortex)` | `SPRX/Vortex/BO1/BO1.sprx` | 462 KB | 🟢 | `ac500399…` |
| Ghosts | `Base 1 (Eternal)` | `EBOOT/cex/EBOOT.BIN` | 5.9 MB | 🟢 | `ede96b5d…` |
| Ghosts | `Base 1 (Eternal)` | `EBOOT/dex/EBOOT.BIN` | 11.2 MB | 🟠 | `eac0d8b4…` |
| Ghosts | `Base 1 (Eternal)` | `SPRX/Ghosts_Eternal.sprx` | 20 KB | 🟢 | `04e86cbb…` |
| Ghosts | `Base 1 (Eternal)` | `SPRX/Ghosts_Eternal_original.sprx` | 165 KB | 🟢 | `f8f4de84…` |
| Ghosts | `Base 2 (Synergy)` | `EBOOT/cex/EBOOT.BIN` | 5.9 MB | 🟢 | `f5b8e49e…` |
| Ghosts | `Base 2 (Synergy)` | `EBOOT/dex/EBOOT.BIN` | 11.2 MB | 🟠 | `c431cf24…` |
| Ghosts | `Base 2 (Synergy)` | `SPRX/Ghosts_Synergy.sprx` | 6 KB | 🟢 | `0e054b27…` |
| Ghosts | `Base 2 (Synergy)` | `SPRX/Synergy_original.sprx` | 221 KB | 🟢 | `82eb06b4…` |

> 🌍 **Los EBOOT de MW3 y Black Ops son multirregión** (contienen los Title IDs de EE. UU., Europa y Japón): por eso los de `BLES` y `BLUS30838` son idénticos.
>
> 🟰 **`HEN + XUID` es hoy idéntico a `HEN`**: mismo md5 en el EBOOT y en los dos SPRX.

</details>

---

## 🧭 Cadena de carga

Qué SPRX busca cada EBOOT en la consola. Está **verificado descifrando cada binario**. Todas las rutas cuelgan de **`/dev_hdd0/tmp/`**.

| Juego | Base · variantes | 💿 El EBOOT carga | ➜ que carga | 📁 Datos del menú |
|---|---|---|---|---|
| 🪖 MW3 | `Base 1 (Eternal)` · DEX | `MW3Eternal.sprx` | — | `Eternal_Engine/MW3/` |
| 🪖 MW3 | `Base 1 (Eternal)` · HEN, HEN + XUID | `EternalPaste.sprx` 🔗 | `EternalMW3.sprx` | `Eternal_Engine/MW3/` |
| 🪖 MW3 | `Base 2 (Synergy)` · DEX, CEX-HEN | `MW3_Synergy.sprx` | — | `Synergy_Framework/MW3/` |
| 💀 Black Ops | `Base 1 (Vortex)` · DEX, CEX-HEN | `Vortex/BO1/BO1.sprx` | — | `Vortex/` (la carpeta entera) |
| 👻 Ghosts | `Base 1 (Eternal)` · cex, dex | `Ghosts_Eternal.sprx` 🔗 | ❓ sin rutas legibles | `Eternal_Engine/Ghosts/` |
| 👻 Ghosts | `Base 2 (Synergy)` · cex, dex | `Ghosts_Synergy.sprx` 🔗 | `Synergy_original.sprx` | `Synergy_Framework/Ghosts/` |

> ⚠️ **Copia a `/dev_hdd0/tmp/` todos los SPRX de la cadena**, no solo el que carga el EBOOT.
> Por ejemplo, `Synergy_original.sprx` **es el menú que se ejecuta** en Ghosts Synergy: no es solo una copia de referencia.
>
> 💀 En **Vortex**, `SPRX/Vortex/` es una réplica de `/dev_hdd0/tmp/Vortex/` (menú, fondos y configuración): cópiala entera.

---

## 🟡 Rama HEN

<div align="center">

**PS3HEN** habilita homebrew en consolas retail **sin CFW**.<br>
Todo lo que va a HEN lleva **firma retail `0x0004`**, tanto el EBOOT como los SPRX. Un EBOOT DEX/Rebug (`0x8000`) no sirve.<br>
Un EBOOT HEN es **el mismo EBOOT que el DEX, re-firmado en retail**, y se guarda **dentro de su base** como una variante más.

</div>

### 📊 Estado

| Juego | Menú | Variante HEN | EBOOT | SPRX a copiar | 📦 Release |
|---|---|---|---|---|:-:|
| 🪖 MW3 | 🟣 Eternal | ✅ `HEN` · `HEN + XUID` | `EBOOT/HEN/EBOOT/` · `EBOOT/HEN + XUID/` | `EternalPaste.sprx` + `EternalMW3.sprx` | ⏳ |
| 🪖 MW3 | 🔵 Synergy | ✅ `CEX-HEN` | `EBOOT/CEX-HEN/` | `MW3_Synergy.sprx` | ⏳ |
| 💀 Black Ops | 🔴 Vortex | ✅ `CEX-HEN` | `EBOOT/CEX-HEN/` | carpeta `Vortex/` | ⏳ |
| 👻 Ghosts | 🟣 Eternal | ⏳ pendiente | candidato: `EBOOT/cex/` | `Ghosts_Eternal.sprx` (+ `_original`) | ⏳ |
| 👻 Ghosts | 🔵 Synergy | ⏳ pendiente | candidato: `EBOOT/cex/` | `Ghosts_Synergy.sprx` + `Synergy_original.sprx` | ⏳ |

> 🧪 Los candidatos de Ghosts son el mismo EBOOT que su `dex`, firmado en retail (igual que los `CEX-HEN` de MW3 Synergy y Vortex). Todavía **no se han probado en una consola con HEN**.

<details>
<summary><b>🔬 Qué tiene de especial el EBOOT HEN de Eternal (MW3)</b></summary>
<br>

Es el mismo EBOOT que el DEX, pero con **157 bytes cambiados**, todos a propósito:

| Cambio | DEX | HEN |
|---|---|---|
| SPRX que carga | `MW3Eternal.sprx` | `EternalPaste.sprx` 🔗 |
| Ruta sin usar | — | `Paradox/CE_MW3.sprx` (restos, nada la usa) |
| Dvar | `cg_drawMantleHint` | `scr_game_suicidepointloss` |
| Firma del generador | — | *MW3 EBOOT Builder* (iMCSx) |

</details>

### 🚀 Preparar una release HEN

```mermaid
flowchart LR
    A["🟠 EBOOT DEX<br/>firma 8000"] --> K["🔑 MagicKey<br/>input/Eboot/DEX"]
    K --> B{"¿Mismo SPRX<br/>que en DEX?"}
    B -->|Sí| C3["[3] Convertir"]
    B -->|No| C1["[1] Descifrar<br/>✏️ cambiar ruta SPRX<br/>[2] Firmar"]
    C3 --> O["🟡 output/HEN/<br/>EBOOT + SPRX ✔"]
    C1 --> O
    O --> V["📁 Base N (Menú)/<br/>EBOOT/HEN · SPRX/HEN"]
    V --> F["📦 Release/HEN/<br/>COD_Juego"]
    F --> G["📝 README + AGENTS.md"]
    G --> H["🎮 PS3 con HEN"]
```

1. **Genera el EBOOT HEN con [MagicKey](#-magickey)**: pon el EBOOT DEX en `input/Eboot/DEX/` y usa **[3] Convertir**.
   Si el menú HEN carga otro SPRX, usa **[1]**, cambia la ruta en el `.ELF` y luego **[2]**.
   ⚠️ Aquí no uses **[8] Invertir** con los SPRX: como ya son retail, los pasaría a debug `8000` (solo DEX).
2. **Guárdalo en su base** como variante: `COD_<Juego>/Base N (<Menú>)/EBOOT/HEN/EBOOT.BIN` (o `CEX-HEN/` si sirve también para CEX) y, si sus SPRX cambian, `SPRX/HEN/`.
3. **Comprueba las firmas**: MagicKey ya verifica cada salida (`0004` en EBOOT y SPRX). Puedes revisarlo con **[4] Estado**.
4. **Confirma la cadena de carga** (qué SPRX carga el EBOOT y si ese carga otro). Tienes la receta en [`AGENTS.md`](AGENTS.md) §9.
5. **Publica** en `Release/HEN/COD_<Juego>/EBOOT/` y `Release/HEN/COD_<Juego>/SPRX/`, con **todos los SPRX de la cadena**.
6. **Documenta** en el mismo commit: este README (Contenido, Cadena de carga, Rama HEN, Estructura) y `AGENTS.md` (§1, §3, §4, §4.1, §5).

---

## 🔑 MagicKey

<div align="center">

**Descifra · edita · firma** — un EBOOT y sus SPRX en las **tres ramas a la vez** 🟠 DEX · 🟢 CEX · 🟡 HEN<br>
<sub>Motor propio en <code>Tool/MagicKey/</code> · autocontenido · cada salida verificada</sub>

</div>

```text
  +==============================================================+
  |                  M  A  G  I  C     K  E  Y                   |
  |        EBOOT y SPRX  para  DEX  /  CEX  /  HEN   -   PS3     |
  +==============================================================+

    [1]  Descifrar   input  ->  .ELF / .prx editables
    [2]  Firmar      .ELF / .prx  ->  output DEX + CEX + HEN
    [3]  Convertir   descifrar y firmar sin editar  (1 + 2)
    [4]  Estado      que hay en input y output, con su firma
    [5]  Carpeta     abrir MagicKey en el Explorador
    [6]  Limpiar     vaciar output y/o borrar editables
    [7]  Ayuda       como se usa
    [8]  Invertir    retail a debug / debug a retail  (EBOOT y SPRX)
    [0]  Salir
```

### 📂 Carpetas

```text
📁 Tool/MagicKey
├── 🔑 MagicKey.cmd                ← doble clic
├── ⚙️ engine/                      scetool · unfself · make_fself · data/keys
├── 📥 input/
│   ├── 📁 Eboot/ ─ DEX · CEX · HEN    EBOOT.BIN firmado  →  EBOOT.ELF editable
│   └── 📁 SPRX/  ─ DEX · CEX · HEN    menu.sprx firmado  →  menu.prx editable
└── 📤 output/
    ├── 🟠 DEX/ ─ EBOOT · SPRX
    ├── 🟢 CEX/ ─ EBOOT · SPRX
    └── 🟡 HEN/ ─ EBOOT · SPRX
```

### ▶️ Cómo se usa

```mermaid
flowchart LR
    I["📥 input/Eboot/RAMA/EBOOT.BIN<br/>📥 input/SPRX/RAMA/*.sprx"] -->|"[1] Descifrar"| E["✏️ EBOOT.ELF<br/>*.prx<br/>editables"]
    E -->|"[2] Firmar"| D["🟠 output/DEX"]
    E -->|"[2] Firmar"| C["🟢 output/CEX"]
    E -->|"[2] Firmar"| H["🟡 output/HEN"]
    I -.->|"[3] Convertir"| D & C & H
    I -.->|"[8] Invertir<br/>solo la firma contraria"| D & C & H
```

1. **Pon el EBOOT firmado** en `input/Eboot/<rama de origen>/` y sus SPRX en `input/SPRX/<rama de origen>/`.
   Un `CEX-HEN` o `HEN + XUID` va en `CEX` o `HEN`. Si te equivocas de carpeta no pasa nada: MagicKey **detecta la firma real**, avisa y la trata como lo que es.
2. **[1] Descifrar** → aparecen `EBOOT.ELF` y `<nombre>.prx` **junto al original**. Edítalos ahí.
3. **[2] Firmar** → genera las tres versiones en `output/` y **verifica cada una**: la descifra de nuevo y la compara con tu ELF.
4. Copia el resultado a la variante de su base (`EBOOT/<RAMA>/`, `SPRX/<RAMA>/`) y a `Release/<rama>/COD_<Juego>/`.

> 💡 **[3] Convertir** hace 1 + 2 de golpe: es la forma rápida de pasar un EBOOT **DEX → CEX / HEN** sin editarlo.
> 🛡️ Si ya existe un `.ELF` / `.prx`, MagicKey **pregunta antes de sobrescribir** tus ediciones.
> 📁 MagicKey solo lee los `.sprx` sueltos de `input/SPRX/<rama>/`. En **Vortex**, copia `BO1.sprx` ahí y, al terminar, devuélvelo a `Vortex/BO1/`.

### 🔁 [8] Invertir la firma

Pasa cada EBOOT y SPRX **firmado** de `input/` a la **firma contraria** de golpe, sin pasar por [2]:

| Firma real del original | Sale en | Firma nueva |
|---|---|---|
| 🟢🟡 retail `0004` | `output/DEX/EBOOT` · `output/DEX/SPRX` | 🟠 FSELF debug `8000` (**también los SPRX**) |
| 🟠 debug `8000` | `output/CEX/…` y `output/HEN/…` | 🟢🟡 retail `0004` |

- Si ya existe el `.ELF` / `.prx` de **[1]**, firma ese, **con tus ediciones**. Si no, descifra el original al momento (no deja nada en `input/`).
- Cada salida se verifica igual que en [2]. Si dos archivos de `input/` acaban en la misma salida (p. ej. dos `EBOOT.BIN` retail), avisa.
- ⚠️ Un SPRX debug `8000` **solo carga en DEX**. Los SPRX retail valen en las tres ramas: por eso [2] los deja en retail.

### ✍️ Qué firma genera en cada rama

| Rama | EBOOT | SPRX |
|:-:|---|---|
| 🟠 **DEX** | FSELF debug `8000` (`make_fself`) | retail `0004` · con **[8]**: debug `8000` |
| 🟢 **CEX** | retail `0004` comprimido (`scetool`) | retail `0004` |
| 🟡 **HEN** | igual que CEX (el mismo archivo, como un `CEX-HEN`) | retail `0004` |

<details>
<summary><b>🔬 Cómo se han elegido estos parámetros</b></summary>
<br>

Salen de leer con `scetool -i` los EBOOT y SPRX del proyecto que ya funcionan. Después se validaron con binarios reales:

- **DEX → CEX de MW3 Synergy**: sale con **el mismo tamaño** (3 911 248 B) que el `CEX-HEN` original y descifra al **mismo ELF**.
- **DEX**: mismo tamaño que los EBOOT DEX del repo; solo cambian las claves aleatorias de la cabecera.
- **SPRX**: van con firma retail en las tres ramas porque así están todos los SPRX del proyecto, también los de las variantes DEX.
- **[8] retail → debug**: el `CEX-HEN` de MW3 Synergy sale con **el mismo tamaño** (7 580 632 B) que su EBOOT DEX del repo y **el mismo ELF**. Los SPRX debug conservan auth, vendor y tipo APP del retail.
- **[8] debug → retail**: el `dex` de Ghosts Synergy descifra al **mismo ELF** que su `cex` del repo.
- El md5 nunca coincide con el original: `make_fself` y `scetool` meten claves aleatorias en la cabecera (firmar dos veces el mismo ELF tampoco da el mismo archivo).

Parámetros retail: key revision `04` · auth `1010000001000003` · vendor `01000002` · APP · app version `0001000000000000` · control flags `40…02` · comprimido.

</details>

> 🙈 Lo que pongas en `input/` y `output/` **no se sube a git**: solo se guardan las carpetas.

---

## 🗂️ Estructura

```text
📁 Proyecto Eboots PS3
├── 📁 COD_Mw3
│   ├── 📁 Base 1 (Eternal)
│   │   ├── 📁 EBOOT
│   │   │   ├── 🟠 DEX ─ BLES · BLUS30838
│   │   │   ├── 🟡 HEN ─ EBOOT ─ EBOOT.BIN
│   │   │   └── 🟡 HEN + XUID ─ EBOOT.BIN
│   │   └── 📁 SPRX
│   │       ├── 🟠 DEX ─ MW3Eternal.sprx
│   │       ├── 🟡 HEN ─ EternalPaste.sprx 🔗 EternalMW3.sprx
│   │       └── 🟡 HEN + XUID ─ EternalPaste.sprx 🔗 EternalMW3.sprx
│   └── 📁 Base 2 (Synergy)
│       ├── 📁 EBOOT ─ 🟢🟡 CEX-HEN · 🟠 DEX
│       └── 📁 SPRX  ─ MW3_Synergy.sprx
├── 📁 COD_BlackOps
│   └── 📁 Base 1 (Vortex)
│       ├── 📁 EBOOT ─ 🟢🟡 CEX-HEN · 🟠 DEX
│       └── 📁 SPRX
│           └── 📁 Vortex             ← va tal cual a /dev_hdd0/tmp/
│               ├── 🔑 Key.txt
│               └── 📁 BO1 ─ BO1.sprx · Background/ (8 .dds) · Configurations/ · Stats/
├── 📁 COD_Ghost
│   ├── 📁 Base 1 (Eternal)
│   │   ├── 📁 EBOOT ─ 🟢 cex · 🟠 dex
│   │   └── 📁 SPRX  ─ Ghosts_Eternal.sprx 🔗 · Ghosts_Eternal_original.sprx
│   └── 📁 Base 2 (Synergy)
│       ├── 📁 EBOOT ─ 🟢 cex · 🟠 dex
│       └── 📁 SPRX  ─ Ghosts_Synergy.sprx 🔗 Synergy_original.sprx
├── 📁 Release                         📦 builds finales
│   ├── 📁 CEX ─ COD_BlackOps · COD_Ghost · COD_Mw3  ─ EBOOT · SPRX
│   ├── 📁 DEX ─ COD_BlackOps · COD_Ghost · COD_Mw3  ─ EBOOT · SPRX
│   └── 📁 HEN ─ COD_BlackOps · COD_Ghost · COD_Mw3  ─ EBOOT · SPRX
├── 📁 Tool
│   ├── 🔑 MagicKey                    descifrar · firmar DEX / CEX / HEN
│   └── 📁 TrueAncestor SELF Resigner  🔏 resigner original
├── 📦 EternalEngineMW3Crack.rar
├── 🩹 Fix_desktop_ini(commits).cmd
├── 🤖 AGENTS.md · CLAUDE.md · GEMINI.md
└── 📖 README.md
```

### 🏷️ Convenciones de nombres

| Qué | Patrón | Ejemplo |
|---|---|---|
| Base | `COD_<Juego>/Base N (<Menú>)` · **N se numera por juego** | `COD_BlackOps/Base 1 (Vortex)` |
| EBOOT | `EBOOT/<VARIANTE>/EBOOT.BIN` | `EBOOT/CEX-HEN/EBOOT.BIN` |
| EBOOT por región | `EBOOT/<VARIANTE>/<TitleID>/EBOOT.BIN` (opcional) | `EBOOT/DEX/BLUS30838/EBOOT.BIN` |
| SPRX distintos por variante | `SPRX/<VARIANTE>/*.sprx` | `SPRX/HEN/EternalPaste.sprx` |
| SPRX común | `SPRX/*.sprx` o el árbol que va en `/dev_hdd0/tmp/` | `SPRX/Vortex/BO1/BO1.sprx` |
| Variantes | `DEX` · `CEX` · `HEN` · `CEX-HEN` · `HEN + XUID` (Ghosts: `cex` · `dex`) | — |
| Release | `Release/<CEX\|DEX\|HEN>/<COD_Juego>/<EBOOT\|SPRX>/` | `Release/HEN/COD_Mw3/SPRX/` |

> 💡 No sobrescribas los `*_original.sprx`: al menos `Synergy_original.sprx` es el menú que se ejecuta.
>
> ⚠️ Pequeñas diferencias que quedan: `EBOOT/HEN/EBOOT/EBOOT.BIN` lleva una carpeta `EBOOT/` de más frente a `EBOOT/HEN + XUID/EBOOT.BIN`, y Ghosts usa `cex`/`dex` en minúsculas.

---

## 🔄 Flujo de trabajo

```mermaid
flowchart LR
    A["🧩 Base<br/>EBOOT + SPRX"] --> K1["🔑 MagicKey<br/>[1] Descifrar"]
    K1 --> B["✏️ Editar<br/>.ELF / .prx"]
    B --> K2["🔑 MagicKey<br/>[2] Firmar"]
    K2 --> G["🟠 output/DEX"]
    K2 --> F["🟢 output/CEX"]
    K2 --> H["🟡 output/HEN"]
    G --> R1["📦 Release/DEX/"]
    F --> R2["📦 Release/CEX/"]
    H --> R3["📦 Release/HEN/"]
    R1 --> I["🎮 PS3"]
    R2 --> I
    R3 --> I
```

1. **Elige la base** del juego en `COD_*/Base N (<Menú>)` y copia el EBOOT de la variante y sus SPRX a `Tool/MagicKey/input/`.
2. **[1] Descifrar**, edita el `.ELF` / `.prx` y **[2] Firmar**. Sin cambios de código, basta con **[3] Convertir**.
3. **Guarda** cada salida en su variante (`EBOOT/<RAMA>/`, `SPRX/<RAMA>/`) y copia `output/<rama>/` a `Release/<rama>/<COD_Juego>/`, con todos los SPRX de la cadena.
4. **Prueba** en la consola y actualiza el inventario de [`AGENTS.md`](AGENTS.md).

---

## 🛠️ Otras herramientas

### 🔏 TrueAncestor SELF Resigner `v1.98`

Ubicación: `Tool/TrueAncestor SELF Resigner/` · ejecutar **`resigner.exe`** (menú de consola en Windows).
Úsalo para lo que MagicKey no cubre, como los EBOOT de PSN (NPDRM) o los parches de firmware.

| Componente | Función |
|---|---|
| `resigner.exe` | Menú principal: firmar, descifrar y parchear EBOOT/SELF/SPRX |
| `tool/scetool.exe` | Motor de cifrado/descifrado y firma de SELF (descifra los retail `0004`) |
| `tool/unfself.exe` · `make_fself*.exe` | Deshacer / crear *fake-SELF* (debug `8000`) |
| `tool/FixELF.exe` · `Rtlen.exe` | Parcheo del ELF antes de firmar |
| `tool/klic_bruteforcer.exe` + `klics.txt` | Búsqueda de KLicensee (juegos PSN) |
| `tool/sfk.exe` | Swiss File Knife (utilidades de archivo) |
| `data/` | Claves y curvas de scetool |
| `raps/` · `self/` · `temp/` | Licencias `.rap` · entrada por lotes · temporales |

📜 El historial de cambios está en `history.txt`.

> 🔒 Los binarios descifrados (`*.elf`, `*.prx`) están en el `.gitignore`: guárdalos siempre **fuera del repo** (o en `Tool/MagicKey/input/`).

---

## 🩹 Solución de problemas

<details>
<summary><b>💥 Git falla con errores raros (<code>bad object refs/remotes/desktop.ini</code>, <code>bad sha1 file</code>…)</b></summary>
<br>

Google Drive crea archivos `desktop.ini` **dentro de `.git/`** (en `objects`, `logs` y `refs/remotes`), y eso corrompe el repositorio.
Suele reaparecer después de hacer commit, push o fetch.

**Solución:** haz doble clic en **`Fix_desktop_ini(commits).cmd`**. El script:

1. Busca y elimina todos los `desktop.ini` de `.git/`.
2. Verifica con PowerShell que no quede ninguno.
3. Muestra `git status` para comprobar que todo está bien.

</details>

<details>
<summary><b>🔑 MagicKey dice <i>"no encuentra la etiqueta"</i> o salta a menús que no tocan</b></summary>
<br>

`MagicKey.cmd` se ha guardado con saltos de línea **LF**, y `cmd` necesita **CRLF**. Pasa al editarlo con algunos editores o IAs.
Desde Git Bash, en `Tool/MagicKey/`:

```bash
sed -i 's/\r$//; s/$/\r/' MagicKey.cmd
```

El `.gitattributes` del repo ya obliga a usar CRLF en los `.cmd` al hacer checkout.

</details>

<details>
<summary><b>🔑 MagicKey dice que falta o está vacío el motor</b></summary>
<br>

Algún archivo de `Tool/MagicKey/engine/` falta o pesa 0 bytes (le pasa a veces a Drive con los `.exe`). Restáuralo:

```bash
git checkout -- "Tool/MagicKey/engine"
```

</details>

<details>
<summary><b>👥 Aparecen cambios que no son míos en <code>git status</code></b></summary>
<br>

Todo el equipo hace commit **desde la misma carpeta compartida de Drive**, así que el índice de git es común.
Antes de empezar, revisa `git status`. Al terminar, haz commit o deshaz lo que hayas preparado (`git restore --staged <ruta>`) para no mezclar tu trabajo con el de otra persona.

</details>

<details>
<summary><b>🕳️ Un <code>.exe</code> del resigner pesa 0 bytes</b></summary>
<br>

Ya ha pasado con `scetool.exe` y `Rtlen.exe` (se restauraron en el commit `63e08fb`). Antes de hacer commit, compruébalo:

```bash
find Tool -type f -size 0
```

Tamaños correctos: `scetool.exe` **73 216 B** · `Rtlen.exe` **2 048 B**. Si alguno sale vacío, recupéralo con `git checkout -- "<ruta>"`.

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

Git no guarda carpetas vacías. Por eso llevan un `.gitkeep` las de `Release/*/*/*`, `Tool/MagicKey/input|output/*`, `raps`, `self`, `temp` y `COD_BlackOps/.../Vortex/BO1/Stats/`.

Ese `.gitkeep` es un archivo vacío: puedes dejarlo cuando copies `Vortex/` a la consola, no molesta.

</details>

---

## 📚 Glosario

<details>
<summary><b>Ver términos</b></summary>
<br>

| Término | Significado |
|---|---|
| **EBOOT.BIN** | Ejecutable principal del juego (SELF firmado) |
| **SPRX** | Módulo PRX firmado; aquí, el mod menu (o su cargador) que carga el juego |
| **Cargador** 🔗 | SPRX pequeño que solo sirve para cargar el SPRX del menú real |
| **SELF / FSELF** | ELF firmado por Sony / *fake*-SELF firmado en modo debug |
| **ELF / PRX** | EBOOT / SPRX descifrados: lo que se edita |
| **CEX** | Consola retail con CFW |
| **DEX** | Consola de desarrollo, o CFW **Rebug** en modo DEX |
| **HEN** | Consola retail con *PS3HEN* (Homebrew Enabler, sin CFW) |
| **CEX-HEN** | Un solo EBOOT retail que sirve para CEX y para HEN |
| **XUID** | Identificador de jugador que usa CoD; da nombre a la variante `HEN + XUID` |
| **Rama / variante** | Versión por plataforma (DEX · CEX · HEN…) dentro de cada base, no una rama de git |
| **BLES / BLUS / BLJM** | Prefijo del Title ID de disco: Europa / EE. UU. / Japón |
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

El mapa incluye el árbol, el inventario de binarios, la **cadena de carga verificada**, la **rama HEN con sus pasos**, **MagicKey** (también sin menú: `MagicKey.cmd 1|2|3|4|8`) y las reglas de trabajo. Así la IA **no necesita hacer `grep` sobre binarios** y gasta muchos menos tokens.

> 📝 **Si cambias algo** (nueva base, nueva variante, binario reemplazado, nueva herramienta), **actualiza `AGENTS.md` y este README** en el mismo commit.
> Convención de commits del equipo: español, primera persona, empezando con `- ` (ej.: `- Añado la variante HEN de Ghosts`).

---

## ⚖️ Aviso

Proyecto con fines **educativos, de investigación y de preservación**. Úsalo bajo tu responsabilidad y preferiblemente en partidas privadas u offline; modificar juegos puede infringir sus términos de servicio.

## 🙏 Créditos

- **MagicKey** — este proyecto (motor sobre scetool, unfself y make_fself)
- **TrueAncestor SELF Resigner** — JjKkYu (parche ELF por Ftsm)
- **scetool** — naehrwert
- **MW3 EBOOT Builder** — iMCSx
- Menús **Eternal**, **Synergy** y **Vortex** — sus respectivos autores

<div align="center">
<br>

<sub>Hecho con 💜 para la comunidad PS3 · <b>Biblioteca de chetos</b></sub>

</div>
