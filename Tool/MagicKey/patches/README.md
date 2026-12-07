# 🩹 Parches de MagicKey

Ejecuta **[9] Parchear** o `MagicKey.cmd 9` para los parches de fuentes y JSON. **[J] JSON** permite exportar el maestro completo, generar un parche desde sus ediciones y aplicar solo los parches JSON. Como todo MagicKey, necesita **Node.js en PATH**; los parches de fuentes necesitan también **Git**.

Todos los parches van juntos en `patches/`, sin subcarpetas. Cada receta o parche JSON indica su destino en `kind`:

| `kind` | Destino |
|---|---|
| `"EBOOT"` | Parches para EBOOT, sobre su ELF descifrado |
| `"SPRX"` | Parches para módulos SPRX, sobre su PRX descifrado |

La operación lee los `.BIN`, `.sprx`, `.ELF` y `.prx` sueltos de `input/` (una sola carpeta, sin distinguir mayúsculas). Si encuentra el firmado y su editable, **da prioridad al editable**, igual que [2]. Trabaja con copias en `%TEMP%`, descifra lo necesario con MagicKey, comprueba los hashes del parche, genera el ejecutable y vuelve a firmarlo. Copia las salidas a `output/{DEX,CEX,HEN}/` después de que **todos** los parches y firmas hayan superado la verificación. Conserva los archivos de `input/`.

Los archivos sin parche compatible conservan su ELF/PRX y se firman para las tres plataformas. Si un archivo lleva el nombre previsto por un parche pero tiene una revisión desconocida, se detiene la pasada. Ante un error previo a la copia final, conserva las salidas anteriores: no deben confundirse con una pasada nueva.

## 🎮 MW3 Eternal 2.0 incluido

Ya están instalados:

```text
patches/
├── README.md
├── estabilidad-2.2.patch
└── estabilidad-2.2.json      kind: "SPRX"
```

El `.patch` es un diff de las fuentes de partida de `engine/patch-sources/mw3-eternal/` (SHA-256 del diff: `e466cf07e9749de8a1cf1ab5edf73f39bfc1bdfe155dca8a7c6b030cd2016029`). Modifica **código JavaScript**, por lo que necesita su receta `.json` y esas fuentes; no basta con copiarlo sobre un PRX. Sustituye a la receta 1.9, que incluye todos sus cambios y no estaba en Git; antes sustituyó a la 1.8, que sigue en el historial (`68f558e:Tool/MagicKey/patches/SPRX/`). Las ediciones posteriores necesitan volver a validar fuentes, límites y hashes de la receta.

1. Copia a `input/` el `MW3Eternal.sprx` de la base Eternal o de una entrega compatible (1.7, 1.8, 1.8 sin «Dirección IP» o 1.9).
2. Si quieres generar los EBOOT de las tres plataformas, copia además el EBOOT a `input/`.
3. Ejecuta **[9] Parchear**. El parche **solo modifica el SPRX**. El contenido ELF del EBOOT se conserva y se convierte su firma.
4. Recoge los `.BIN` y `.sprx` de `output/`. Los SPRX quedan retail `0004` en las tres plataformas; EBOOT DEX queda `8000` y CEX/HEN `0004`.

Revisiones admitidas, identificadas por el SHA-256 de su PRX:

| Revisión | SHA-256 del PRX |
|---|---|
| Original de la base | `b75555aa…` |
| 1.7 | `a5b3259f…` |
| Primera instantánea 1.8 | `70c4f26e…` |
| 1.8 | `c7e62628…` |
| 1.8 sin «Dirección IP» | `5d232064…` |
| 1.9 | `aebf66fd…` |

Cualquier revisión reconocida se reconstruye desde el SPRX original de `COD_Mw3/Base 1 (Eternal)/SPRX/`, tras comprobar su SHA-256. Las revisiones desconocidas se rechazan, aunque se haya cambiado el nombre del archivo. El PRX final debe tener SHA-256 `5edeca0fad6f94237319e47da553cec9048f52395e107f9b1e779220c3062966`; si la entrada ya es esa, se indica `[YA PARCHEADO]`.

La 2.0 añade, sobre la 1.9, la **anticongelación por nombre**: un gancho en el bloque «relay» (`0x2c618`) comprueba los 36 nombres de grupo y sala que acepta el EBOOT (tablas `0x5277e0`, `0x527b60`, `0x529fcc` y `0x52a710`). Si coinciden, sigue al cuerpo de «Intento de crash», que registra el intento y expulsa al remitente. `nominee`, `migrateto` y `sessinfo` conservan su bloque original. **Aviso:** los mensajes normales de sala (`keepalive`, `pa_*`, `ph`…) también expulsan al remitente; hay que probarlo en PS3 antes de publicar.

La 1.9 mantiene todo lo de la 1.8:
- perfiles manuales de 1.004 bytes, con copia anterior y recuperación;
- la instrucción correcta de «Sin sacudida al recibir»;
- la protección de dvars nulos;
- los nombres.

Y añade:
- **Autoload**: en el callback de fotograma del menú, con espera a los dvars y 300 fotogramas de margen. Carga con «Cargar perfil», que usa la lectura validada.
- **Salvaguarda**: `#nombre` en `autoload.txt` hasta superar unos 2 minutos en partida. Si se corta antes, el siguiente arranque no autocarga.
- **Retirada del submenú «Dirección IP»**, que devolvía la consola al XMB.

`tests/autoload.test.js` y `tests/anticmd.test.js` ejecutan el código PowerPC real de la receta en un emulador. **La prueba en consola PS3 sigue pendiente.**

### 😄 Nombres aleatorios

Hay **253 nombres** en total: **52 del equipo**, que se mantienen tal cual, y **201 aleatorios** de estilo de jugador online. Los aleatorios solo usan letras, números, `_` y `-`; los adornos son `xX…Xx`, `xX_…_Xx`, `-…-`, `…66`, `…_69` y `…xD`. Se comprueban los **15 caracteres máximos** del nombre, los **4 de la insignia**, los caracteres admitidos y la ausencia de duplicados sin distinguir mayúsculas. Los 201 nombres caben completos en sus huecos reales del PRX; no se recortan para encajarlos.

| Ejemplo | Caracteres |
|---|---:|
| `Shadow_Hunter` | 13 |
| `Frag-Master` | 11 |
| `NoScope_Kid` | 11 |
| `Ghost_Recon` | 11 |
| `xXSlayerXx` | 10 |
| `Pr0Gamer` | 8 |

La prueba de límites recorre todas las combinaciones de nombre, adorno e insignia. Cuando un adorno superaría los 15 caracteres, el generador usa el nombre sin adorno.

## 🧰 [J] JSON maestro completo y editable

El SPRX contiene un ejecutable compilado, no un JSON ni los fuentes C/C++. MagicKey exporta un **maestro sin pérdida**: incluye todos los bytes del ELF/PRX en base64, los segmentos y relocalizaciones, un inventario de cadenas y una vista lineal de palabras PowerPC. También admite EBOOT. Los bytes completos siempre se conservan; para ejecutables grandes, la vista de instrucciones se limita a 262.144 palabras y el JSON indica si está incompleta. Los segmentos ejecutables pueden contener datos: esta vista no equivale a una descompilación de alto nivel.

En el menú principal, **[J] JSON** ofrece:

1. **Exportar**: introduce la ruta del SPRX/BIN/PRX/ELF, o pulsa Enter para usar `input/`. Descifra copias temporales cuando sea necesario y guarda `config/<nombre>-<hash>.master.json`. Si el maestro ya existe, conserva tus ediciones.
2. **Crear parche JSON**: lee los maestros editados de `config/` y escribe únicamente los cambios en `patches/<nombre>-<hash>.json`. Sin cambios no genera un parche. No elimina parches anteriores: si un maestro vuelve al original y aún existe su parche, avisa para revisarlo.
3. **Aplicar solo JSON**: procesa los archivos habituales de `input/`, comprueba la revisión, aplica los parches JSON y firma/verifica las tres plataformas en `output/`. Conserva las entradas y solo copia las salidas cuando todo termina correctamente.

Los mismos pasos desde PowerShell, en la raíz del proyecto:

```powershell
& '.\Tool\MagicKey\MagicKey.cmd' export-json '.\Release\xXKinkModZXx\MW3Eternal.sprx'
# Edita el .master.json generado en Tool/MagicKey/config/.
& '.\Tool\MagicKey\MagicKey.cmd' crear-json
# Pon el mismo SPRX exportado en input/.
& '.\Tool\MagicKey\MagicKey.cmd' aplicar-json
```

`crear-json` admite la ruta de un maestro concreto como segundo argumento. Las rutas relativas se resuelven desde la carpeta donde invocaste MagicKey. Si hay un firmado y su `.prx`/`.ELF` en `input/`, el editable tiene prioridad: debe corresponder al hash de la revisión exportada.

### Qué puedes editar

| Campo | Uso |
|---|---|
| `name` | Nombre descriptivo del parche |
| `labels[].text` | Nuevo texto de una cadena con `editable: true` |
| `labels[].catalogGroup` | Agrupación personal dentro del catálogo JSON |
| `instructions[].hex` | Palabra de máquina PowerPC: exactamente 8 dígitos hex, para edición avanzada |
| `byteEdits` | Ediciones avanzadas con `offset`, `expectedHex` y `replacementHex` de la misma longitud |

Para renombrar una opción, busca por `labels[].original` y cambia solo `text`. Por ejemplo, sustituye el valor `"Aimbot"` de `text` por `"Apunta"`. Conserva el resto de esa entrada. `capacityBytes` indica el espacio disponible, medido en bytes; el generador impide excederlo, introducir terminadores NUL o alterar los marcadores de formato (`%s`, `%i`…) y los iconos de botón. Las referencias interiores compartidas, rutas y cadenas sin referencias comprobadas quedan de consulta. La codificación se conserva, y los límites particulares que imponga cada juego no se deducen automáticamente.

Las instrucciones permiten editar los bytes reales; `assembly` es una ayuda de lectura y **no se ensambla desde texto**. `byteEdits` permite cambiar también datos fuera de esa vista. El tamaño del ejecutable se conserva. El generador comprueba el SHA-256 de la imagen, los bytes anteriores y los solapamientos, y el aplicador verifica el SHA-256 final. Estas comprobaciones no demuestran que un cambio de código funcione en consola.

### Organización del menú

El maestro incluye direcciones y referencias agrupadas aproximadamente por el destino de llamada más cercano. **No se ha recuperado una jerarquía fiable de submenús ni una tabla de todas las acciones.** Reordenar las entradas del JSON o cambiar `catalogGroup` organiza el catálogo; no mueve acciones en la pantalla de PS3. Los campos `layout`, `elf`, `disassembly`, offsets, capacidades y bytes originales son de consulta, y se rechazan sus cambios. Mover acciones entre submenús requiere identificar y modificar el código que registra cada acción; no se generan esos cambios por suposición.

### Parches JSON y cadenas de parches

El archivo resultante usa `format: "MagicKey-bytepatch-v1"`, `kind`, `targetNames`, `sourceSha256`, `outputSha256`, `fileBytes` y una lista `edits` con offsets y bytes anteriores/nuevos. Es pequeño y autónomo: no necesita guardar el maestro junto al parche. Se coloca directamente en `patches/`, sin un `.patch` homónimo; su `kind` indica el destino. Una receta `MagicKey-source-v1` sigue necesitando su `.patch`.

**[9]** aplica primero los parches de fuentes y luego los JSON de cada destino, por nombre. Pueden coexistir alternativas para revisiones distintas; selecciona las compatibles por hash. Dos parches JSON que parten de la misma revisión se rechazan: combina esos cambios en un único maestro. Si quieres personalizar la 1.9 y mantener su receta instalada, exporta la **1.9** como origen del maestro: el resultado del parche de fuentes debe coincidir con `sourceSha256` del JSON. **[J] / [3]** (`aplicar-json`) permite aplicar solo los JSON sobre la revisión exportada. Una revisión desconocida, una cadena incompatible o una edición dañada detienen la pasada; las salidas anteriores se conservan.

Los maestros contienen el ejecutable descifrado completo y **están ignorados por Git**, igual que los ELF/PRX. Solo se versionan las carpetas con `.gitkeep`. `MK_CONFIG` y `MK_PATCHES`, como `MK_INPUT` y `MK_OUTPUT`, permiten aislar las rutas en pruebas.

## 🧩 Añadir otro parche de fuentes

Coloca `<nombre>.patch` junto a `<nombre>.json` en `patches/`. La receta debe usar `format: "MagicKey-source-v1"`, `kind: "EBOOT"` o `"SPRX"`, un `name`, `targetNames` (nombres sin extensión), `inputSha256` (lista de hashes del ELF/PRX aceptados) y `outputSha256` (hash esperado tras parchear). No son hashes del SELF firmado: su cifrado no es determinista.

`source` identifica una carpeta en `engine/patch-sources/` con las fuentes originales completas y `entry` su script `.js`. MagicKey copia esas fuentes a `%TEMP%`, comprueba y aplica el diff con `git apply`, y ejecuta el script con Node pasando **entrada descifrada y salida descifrada** como sus dos argumentos. El generador debe rechazar una entrada incompatible. Los parches de cada `kind` se recorren por nombre; si se encadenan, los hashes deben corresponder al resultado anterior.

Opcionalmente, `baseFile` indica un binario firmado relativo a la raíz de MagicKey y `baseSha256` el hash de su ELF/PRX. Esto permite reconstruir revisiones expresamente reconocidas desde una base del proyecto, como la actualización de 1.7 o 1.8 a 1.9. No se aplica a archivos con hashes desconocidos.

Las fuentes recuperadas (`patch_mw3_v6.js`, `texts.js` y `prx.js`) se guardan en el repositorio para no depender de scratchpads. La prueba automática reproduce la cadena real de descifrado, parcheo, firma y verificación, siempre fuera de la carpeta compartida:

```powershell
node --test Tool/MagicKey/tests/core.test.js Tool/MagicKey/tests/autoload.test.js Tool/MagicKey/tests/patching.test.js Tool/MagicKey/tests/master-json.test.js
```
