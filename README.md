<div align="center">

# 🎮 Proyecto Eboots PS3

### EBOOTs y mod menus SPRX para *Call of Duty* en PlayStation 3

<br>

![Plataforma](https://img.shields.io/badge/Plataforma-PlayStation%203-003791?style=for-the-badge&logo=playstation&logoColor=white)
![Juegos](https://img.shields.io/badge/MW3%20·%20Ghosts%20·%20Black%20Ops-Call%20of%20Duty-1b1b1b?style=for-the-badge)
![EBOOT versionados](https://img.shields.io/badge/EBOOT%20versionados-DEX-6e40c9?style=for-the-badge)
![Estado](https://img.shields.io/badge/Estado-En%20desarrollo-f39c12?style=for-the-badge)

![Bases](https://img.shields.io/badge/Bases-Eternal%20%7C%20Synergy%20%7C%20Vortex-2ea44f?style=flat-square)
![MagicKey](https://img.shields.io/badge/MagicKey-descifrar%20%C2%B7%20firmar-e84393?style=flat-square)
![Resigner](https://img.shields.io/badge/TrueAncestor%20Resigner-v1.98-informational?style=flat-square)
![Sync](https://img.shields.io/badge/Sincronizado-Google%20Drive-4285F4?style=flat-square&logo=googledrive&logoColor=white)
![AI Ready](https://img.shields.io/badge/AI%20ready-AGENTS.md-black?style=flat-square)

<br>

[📦 Contenido](#-contenido) •
[🧭 Cadena de carga](#-cadena-de-carga) •
[🟡 CEX y HEN](#-cex-y-hen) •
[🔑 MagicKey](#-magickey) •
[🗂️ Estructura](#️-estructura) •
[🔄 Flujo](#-flujo-de-trabajo) •
[🛠️ Herramientas](#️-otras-herramientas) •
[🩹 Problemas](#-solución-de-problemas) •
[🤖 IA](#-trabajar-con-ia)

</div>

---

## ✨ Qué es

Biblioteca de trabajo de **EBOOT DEX** y **mod menus SPRX** de Call of Duty para PlayStation 3.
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

Las cinco bases de `main` contienen **un EBOOT DEX por base** y los SPRX correspondientes con firma **retail**.
MagicKey genera salidas para DEX, CEX y HEN. `Release/` guarda los paquetes terminados, una carpeta por entrega con su `LEEME.md`: `Release/xXKinkModZXx/` (MW3 Eternal 1.7) y `Release/Eternal_Fixed/` (1.0).

El parche de estabilidad 1.8 comprueba el guardado y la carga manual, conserva una copia del perfil previo y corrige la aplicación de sus ajustes. También retira la carga automática y renueva los nombres. Está disponible como código fuente y queda pendiente la prueba en PS3. [Parche de MW3 Eternal](Tool/MW3_Eternal/estabilidad-1.8.patch)

---

## 📦 Contenido

| Juego | Base | EBOOT DEX (ruta dentro de la base) | SPRX |
|---|---|---|---|
| 🪖 **Modern Warfare 3** | `Base 1 (Eternal)` | `EBOOT/EBOOT.BIN` | `MW3Eternal.sprx` |
| 🪖 **Modern Warfare 3** | `Base 2 (Synergy)` | `EBOOT/DEX/EBOOT.BIN` | `MW3_Synergy.sprx` |
| 💀 **Black Ops** | `Base 1 (Vortex)` | `EBOOT/EBOOT.BIN` | `Vortex/BO1/BO1.sprx` y datos del menú |
| 👻 **Ghosts** | `Base 1 (Eternal)` | `EBOOT/EBOOT.BIN` | `Ghosts_Eternal.sprx` y `Ghosts_Eternal_original.sprx` |
| 👻 **Ghosts** | `Base 2 (Synergy)` | `EBOOT/EBOOT.BIN` | `Ghosts_Synergy.sprx` → `Synergy_original.sprx` |

En `COD_Mw3/` se conserva el respaldo `Eternal MW3 Free_Estable_BACKUP.rar` (9 359 971 B y MD5 `f8cd42ad`).

<details>
<summary><b>🔍 Inventario técnico (bytes, firma y MD5)</b></summary>
<br>

Todos los EBOOT y los SPRX de las bases son SELF de tipo APP. La *key revision* es `8000` para los EBOOT debug y `0004` para los SPRX retail.

| Juego | Base | Archivo relativo a la base | Bytes | Firma | MD5 (8) |
|---|---|---|--:|:-:|---|
| MW3 | `Base 1 (Eternal)` | `EBOOT/EBOOT.BIN` | 7 580 632 | `8000` | `cd40f3d7` |
| MW3 | `Base 1 (Eternal)` | `SPRX/MW3Eternal.sprx` | 160 120 | `0004` | `473d5caf` |
| MW3 | `Base 2 (Synergy)` | `EBOOT/DEX/EBOOT.BIN` | 7 580 632 | `8000` | `21cd3aed` |
| MW3 | `Base 2 (Synergy)` | `SPRX/MW3_Synergy.sprx` | 149 232 | `0004` | `7de2a37a` |
| Black Ops | `Base 1 (Vortex)` | `EBOOT/EBOOT.BIN` | 11 908 448 | `8000` | `b0792a0a` |
| Black Ops | `Base 1 (Vortex)` | `SPRX/Vortex/BO1/BO1.sprx` | 472 624 | `0004` | `ac500399` |
| Ghosts | `Base 1 (Eternal)` | `EBOOT/EBOOT.BIN` | 11 777 080 | `8000` | `eac0d8b4` |
| Ghosts | `Base 1 (Eternal)` | `SPRX/Ghosts_Eternal.sprx` | 20 896 | `0004` | `04e86cbb` |
| Ghosts | `Base 1 (Eternal)` | `SPRX/Ghosts_Eternal_original.sprx` | 168 928 | `0004` | `f8f4de84` |
| Ghosts | `Base 2 (Synergy)` | `EBOOT/EBOOT.BIN` | 11 777 080 | `8000` | `c431cf24` |
| Ghosts | `Base 2 (Synergy)` | `SPRX/Ghosts_Synergy.sprx` | 6 161 | `0004` | `0e054b27` |
| Ghosts | `Base 2 (Synergy)` | `SPRX/Synergy_original.sprx` | 226 320 | `0004` | `82eb06b4` |

Los EBOOT de MW3 y Black Ops contienen Title IDs de EE. UU., Europa y Japón.

</details>

---

## 🧭 Cadena de carga

Las rutas de esta tabla cuelgan de **`/dev_hdd0/tmp/`**. 🔗 indica un cargador.

| Juego | Base DEX | El EBOOT carga | Segundo SPRX | Datos del menú |
|---|---|---|---|---|
| 🪖 MW3 | `Base 1 (Eternal)` | `MW3Eternal.sprx` | — | `Eternal_Engine/MW3/` |
| 🪖 MW3 | `Base 2 (Synergy)` | `MW3_Synergy.sprx` | — | `Synergy_Framework/MW3/` |
| 💀 Black Ops | `Base 1 (Vortex)` | `Vortex/BO1/BO1.sprx` | — | árbol `Vortex/` |
| 👻 Ghosts | `Base 1 (Eternal)` | `Ghosts_Eternal.sprx` 🔗 | Carga de `Ghosts_Eternal_original.sprx` por confirmar | `Eternal_Engine/Ghosts/` (según `_original`) |
| 👻 Ghosts | `Base 2 (Synergy)` | `Ghosts_Synergy.sprx` 🔗 | `Synergy_original.sprx` | `Synergy_Framework/Ghosts/` |

Copia **todos los SPRX de la cadena** a `/dev_hdd0/tmp/`. Para Black Ops copia `SPRX/Vortex/` conservando su estructura. Para Ghosts Eternal incluye ambos SPRX en el paquete. Sigue pendiente confirmar si el cargador abre `Ghosts_Eternal_original.sprx`.

---

## 🟡 CEX y HEN

Las bases actuales aportan el **EBOOT DEX `8000`**. Las consolas CEX con CFW y las consolas con PS3HEN requieren el EBOOT **retail `0004`**, que MagicKey genera a partir del DEX. Ambos destinos reciben el mismo archivo. Las variantes retail anteriores quedaron en el historial del repositorio.

### 📦 Preparar un paquete retail

1. **Copia** el EBOOT DEX de la base a `Tool/MagicKey/input/Eboot/DEX/`.
2. **Ejecuta [3] Convertir** con un espacio de trabajo sin editables previos para generar el EBOOT con el mismo ELF. Si la variante requiere otro cargador, usa **[1] Descifrar**, edita el ELF y luego **[2] Firmar**.
3. **Reúne** los SPRX retail de la cadena. Las opciones **[2]** y **[3]** generan SPRX retail. La opción **[8] Invertir** convierte los SPRX retail a debug, exclusivo de DEX.
4. **Comprueba** con **[4] Estado** que el EBOOT y los SPRX del paquete indiquen `0004`. Prueba la cadena en una consola de la plataforma correspondiente.
5. **Guarda** el paquete validado en `Release/<nombre de la entrega>/` con su `LEEME.md` (plataforma, versión y md5). Documenta las rutas y el resultado de la prueba antes de incorporar la variante a las bases.

---

## 🔑 MagicKey

<div align="center">

**Descifra y firma EBOOT y SPRX** para 🟠 DEX · 🟢 CEX · 🟡 HEN<br>
<sub>Motor autocontenido en <code>Tool/MagicKey/</code></sub>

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
    [9]  Parchear    descifrar, aplicar patches y firmar en output
    [0]  Salir
```

### 📂 Carpetas

```text
📁 Tool/MagicKey
├── 🔑 MagicKey.cmd                ← doble clic
├── ⚙️ engine/                      scetool · unfself · make_fself · data/keys
├── 🩹 patches/                     EBOOT/ · SPRX/ (parche + receta .json)
├── 🧪 tests/                       pruebas de parcheo y firmas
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
    I -->|"[9] Parchear<br/>patches/EBOOT o patches/SPRX"| P["🩹 ELF/PRX parcheado<br/>en carpeta temporal"]
    P -->|"firmar y verificar"| D & C & H
```

1. **Copia el EBOOT DEX** a `input/Eboot/DEX/` y coloca los SPRX de la base en `input/SPRX/DEX/`. MagicKey determina el método por la firma del archivo. Puede avisar de que el SPRX de una base DEX tiene firma retail.
2. **[1] Descifrar** crea `EBOOT.ELF` y `<nombre>.prx` junto a los originales. Puedes editarlos ahí.
3. **[2] Firmar** genera las salidas en `output/`. MagicKey compara el ELF o PRX de origen con el extraído de la salida y comprueba que la copia HEN coincide con CEX.
4. **[4] Estado** muestra las firmas y los tamaños de las entradas y salidas. Copia manualmente los archivos del paquete validado a `Release/<nombre de la entrega>/`.

> 💡 **[3] Convertir** ejecuta [1] y [2] en secuencia. En modo sin menú, [1] conserva cualquier `.ELF` o `.prx` que ya exista y [2] lo firma. El menú interactivo pregunta antes de sobrescribir el editable.
>
> 📁 Coloca los SPRX sueltos en `input/SPRX/<plataforma>/`. Para Vortex, procesa `BO1.sprx` y vuelve a colocarlo bajo `Vortex/BO1/` al montar el paquete.
>
> 🗂️ Procesa una base por pasada si los EBOOT se llaman `EBOOT.BIN`. [2] y [8] pueden sobrescribir salidas del mismo nombre.

### 🔁 [8] Invertir la firma

Pasa cada EBOOT y SPRX **firmado** de `input/` a la **firma contraria** de golpe, sin pasar por [2]:

| Firma real del original | Sale en | Firma nueva |
|---|---|---|
| 🟢🟡 retail `0004` | `output/DEX/EBOOT` · `output/DEX/SPRX` | 🟠 FSELF debug `8000` (**también los SPRX**) |
| 🟠 debug `8000` | `output/CEX/…` y `output/HEN/…` | 🟢🟡 retail `0004` |

- Si ya existe el `.ELF` / `.prx` de **[1]**, firma ese, **con tus ediciones**. Si no, descifra el original al momento (no deja nada en `input/`).
- La verificación funciona igual que en [2]. Si dos archivos de `input/` apuntan a la misma salida en una pasada, MagicKey avisa antes de sobrescribirla.
- ⚠️ Un SPRX debug `8000` **solo carga en DEX**. Los SPRX retail valen en las tres ramas: por eso [2] los deja en retail.

### 🩹 [9] Parchear automáticamente

**[9] Parchear** (o `MagicKey.cmd 9`) descifra los `.BIN` y `.sprx` que lo necesiten, aplica el parche al ELF/PRX compatible y genera las salidas firmadas de las tres plataformas. También admite `.ELF` y `.prx` existentes, que tienen prioridad sobre el firmado del mismo nombre. Trabaja sobre copias temporales y conserva `input/`.

| Carpeta | Destino del parche |
|---|---|
| `Tool/MagicKey/patches/EBOOT/` | EBOOT / ELF |
| `Tool/MagicKey/patches/SPRX/` | SPRX / PRX |

Ya está instalado **`patches/SPRX/estabilidad-1.8.patch`**, junto a su receta y las fuentes recuperadas de los scratchpads de Claude. Acepta el MW3 Eternal original, la revisión exacta 1.7 de `Release/xXKinkModZXx/` y la 1.8 ya parcheada. La actualización desde 1.7 usa el SPRX original de la base, con comprobación de SHA-256. **El parche solo modifica el SPRX**: el ELF del EBOOT conserva su contenido y se convierte su firma para cada plataforma.

La revisión de nombres incluye **253 distintos**, con guiones y 73 con números, como `Gofio-9000`, `Croqueta-360`, `Manco-4K` y `Gato-AltF4`. Respeta los máximos de **15 caracteres por nombre** y **4 por insignia**, comprueba los huecos reales del PRX y valida las 2.464 configuraciones con adornos. Los parches de Release, Tool/MW3_Eternal y MagicKey están sincronizados.

Necesita **Node.js y Git en PATH**. Una revisión incompatible o un error de descifrado, parcheo o firma detiene la pasada antes de copiar a `output/`. La 1.8 sigue pendiente de prueba en PS3. [Instrucciones y formato de nuevos parches](Tool/MagicKey/patches/README.md).

<details>
<summary><b>🧪 Validar el flujo de parcheo</b></summary>

```powershell
node --test Tool/MagicKey/tests/patching.test.js
```

Las pruebas usan copias fuera de la carpeta compartida y comprueban las firmas, el contenido descifrado, la actualización 1.7 → 1.8, los editables, la repetición del parche y la conservación de entradas y salidas ante errores.

</details>

### ✍️ Qué firma genera en cada rama

| Rama | EBOOT | SPRX |
|:-:|---|---|
| 🟠 **DEX** | FSELF debug `8000` (`make_fself`) | retail `0004` · con **[8]**: debug `8000` |
| 🟢 **CEX** | retail `0004` comprimido (`scetool`) | retail `0004` |
| 🟡 **HEN** | el mismo archivo que CEX | retail `0004` |

<details>
<summary><b>🔬 Cómo se han elegido estos parámetros</b></summary>
<br>

Los parámetros se obtuvieron de los EBOOT y SPRX con `scetool -i`. Estas pruebas corresponden al inventario anterior a la reestructuración DEX.

- **DEX → CEX de MW3 Synergy**: sale con **el mismo tamaño** (3 911 248 B) que el antiguo `CEX-HEN` y descifra al **mismo ELF**.
- **DEX**: mismo tamaño que los EBOOT DEX del repo; solo cambian las claves aleatorias de la cabecera.
- **SPRX**: van con firma retail en las tres ramas porque así están todos los SPRX del proyecto, también los de las variantes DEX.
- **[8] retail → debug**: el `CEX-HEN` de MW3 Synergy sale con **el mismo tamaño** (7 580 632 B) que su EBOOT DEX del repo y **el mismo ELF**. Los SPRX debug conservan auth, vendor y tipo APP del retail.
- **[8] debug → retail**: el `dex` de Ghosts Synergy descifra al **mismo ELF** que su antiguo `cex`.
- El md5 nunca coincide con el original: `make_fself` y `scetool` meten claves aleatorias en la cabecera (firmar dos veces el mismo ELF tampoco da el mismo archivo).

Parámetros retail: key revision `04` · auth `1010000001000003` · vendor `01000002` · APP · control flags `40…02` · comprimido.

El **app version** no es igual en todo el repo: los SPRX de MW3 son `100.00` y el resto `01.00`. MagicKey lo
detecta del original firmado que dejes junto al `.ELF`/`.prx`; para forzarlo, `set MK_APPVER=0100000000000000`.

</details>

> 🙈 Lo que pongas en `input/` y `output/` **no se sube a git**: solo se guardan las carpetas.

---

## 🗂️ Estructura

```text
📁 Proyecto Eboots PS3
├── 📁 COD_Mw3
│   ├── Base 1 (Eternal)/ ─ EBOOT/EBOOT.BIN · SPRX/MW3Eternal.sprx
│   ├── Base 2 (Synergy)/ ─ EBOOT/DEX/EBOOT.BIN · SPRX/MW3_Synergy.sprx
│   └── Eternal MW3 Free_Estable_BACKUP.rar
├── 📁 COD_BlackOps
│   └── Base 1 (Vortex)/
│       ├── EBOOT/EBOOT.BIN
│       └── SPRX/Vortex/
│           └── BO1/ ─ BO1.sprx · Background/ · Configurations/ · Stats/
├── 📁 COD_Ghost
│   ├── Base 1 (Eternal)/ ─ EBOOT/EBOOT.BIN · SPRX/Ghosts_Eternal.sprx · SPRX/Ghosts_Eternal_original.sprx
│   └── Base 2 (Synergy)/ ─ EBOOT/EBOOT.BIN · SPRX/Ghosts_Synergy.sprx · SPRX/Synergy_original.sprx
├── 📁 Release/ ─ una carpeta por entrega: xXKinkModZXx/ (MW3 Eternal 1.7) · Eternal_Fixed/ (1.0)
├── 📁 Tool/
│   ├── MW3_Eternal/estabilidad-1.8.patch ─ perfiles manuales y nombres
│   ├── MagicKey/ ─ MagicKey.cmd · engine/ · patches/ · tests/ · input/ · output/
│   └── TrueAncestor SELF Resigner/
├── 📄 8 scripts .ps1 de análisis local
├── 🩹 Fix_desktop_ini(commits).cmd
├── 🤖 AGENTS.md · CLAUDE.md · GEMINI.md · .github/copilot-instructions.md
└── 📖 README.md
```

Las bases siguen el patrón `COD_<Juego>/Base N (<Menú>)`, con numeración por juego. Las rutas de EBOOT y SPRX de cada base figuran en el inventario.
Para una variante nueva, usa `EBOOT/<VARIANTE>/EBOOT.BIN` y `SPRX/<VARIANTE>/` si cambian los módulos.

---

## 🔄 Flujo de trabajo

```mermaid
flowchart LR
    A["Base DEX<br/>EBOOT + SPRX"] --> K["MagicKey<br/>[1] + [2], [3] o [9] con parches"]
    K --> V["output/{DEX,CEX,HEN}"]
    V --> I["Prueba en la PS3"]
    I --> R["Release/entrega/"]
```

1. **Elige la base** y reúne su EBOOT y todos los SPRX de la cadena.
2. **Procesa** los archivos con MagicKey si necesitas editar el ejecutable o generar otra firma.
3. **Prueba** el paquete completo en la consola correspondiente. Para Vortex, conserva el árbol `Vortex/`.
4. **Copia** los archivos del paquete validado a `Release/<nombre de la entrega>/` y actualiza la documentación.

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

📜 El historial de cambios de TrueAncestor está en `history.txt`.

La raíz contiene ocho scripts PowerShell de análisis local de ELF y PRX. El inventario por nombre está en la sección 7 del mapa del proyecto. [AGENTS.md](AGENTS.md#7--archivos-de-texto-lo-único-que-merece-read)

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

Git no guarda carpetas vacías. Por eso llevan un `.gitkeep` las de `Tool/MagicKey/input|output/*`, `raps`, `self`, `temp` y `COD_BlackOps/.../Vortex/BO1/Stats/`.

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
| **CEX-HEN** | Nombre usado para un EBOOT retail compartido entre CEX y HEN |
| **Variante** | Versión de una base para una plataforma (DEX, CEX o HEN) |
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

El mapa incluye el árbol DEX, el inventario de binarios, las cadenas de carga, la preparación de variantes HEN, los scripts auxiliares y los modos de MagicKey.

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
