# MW3 · mod menu xXKinKModZx (base Eternal)

SPRX parcheado sobre `MW3Eternal.sprx`. El **EBOOT no se toca**.
Todo lo de aquí está **sin probar en consola** (Evilnat 4.93 DEX).

| Archivo | Qué es | Dónde va |
|---|---|---|
| `MW3Eternal.sprx` | Menú traducido + autoload + perfil aleatorio · retail `0004` | `/dev_hdd0/tmp/MW3Eternal.sprx` |
| `EBOOT.BIN` | EBOOT DEX original, **sin cambios** | `USRDIR/` del juego |
| `MW3Eternal.prx` · `EBOOT.ELF` | Descifrados, para editar | — |
| `sin_autoload/MW3Eternal.sprx` | Versión mínima: solo el arreglo de guardado (respaldo) | `/dev_hdd0/tmp/` |

---

## 1 · Guardado de perfiles (el fallo original)

Los perfiles se guardan en `/dev_hdd0/tmp/Eternal_Engine/MW3/<nombre>.bin` (son `.bin`, no `.ini`),
pero el menú **nunca creaba esa carpeta**: importaba `cellFsMkdir` y no lo llamaba en ningún sitio.
Sin carpeta, `cellFsOpen(..., O_CREAT)` falla sin avisar: no se escribía el archivo y la lista salía vacía.
En Ghosts funciona porque su carpeta ya existe (la usa para los fondos).

Ahora se crean `Eternal_Engine/` y `Eternal_Engine/MW3/` antes de guardar y al entrar en **Configuración**.

## 2 · Autoload

- Al **crear**, **guardar** o **cargar** un perfil, su nombre se apunta en
  `/dev_hdd0/tmp/Eternal_Engine/MW3/autoload.txt`. Ese archivo no aparece en la lista (solo se listan `.bin`).
- En cada arranque, **una sola vez**, se lee ese nombre y se carga el perfil con la misma función que
  **Cargar perfil**. Se hace desde el callback por fotograma del menú y solo cuando el juego ya tiene
  registrados los 7 dvars que toca la carga (`cg_fov`, `r_fog`, `fx_enable`, `bg_weaponBobAmplitudeBase`,
  `cg_overheadNamesSize`, `cg_hudMapBorderWidth`, `compassMaxRange`); si falta alguno reintenta en el
  fotograma siguiente, hasta 1800 intentos.
- El nombre se admite **con o sin `.bin`**, con espacios, comillas, salto de línea o BOM de UTF-8.
- **Para desactivarlo**: borra `autoload.txt`. Se vuelve a crear al guardar o cargar un perfil.

### Si no carga: `autoload_log.txt`

Cada intento deja una línea en `/dev_hdd0/tmp/Eternal_Engine/MW3/autoload_log.txt`:

| Línea | Qué pasó |
|---|---|
| `OK perfil cargado: <nombre>` | Cargado. |
| `no existe autoload.txt` | Falta el archivo. Guarda o carga un perfil una vez. |
| `autoload.txt vacio` | El archivo está vacío o solo tiene espacios. |
| `no existe el perfil: <nombre>` | El `.bin` que nombra no está en la carpeta. |
| `error al leer autoload.txt` | Fallo de lectura. |
| `el juego no tenia listos los dvars` | Se agotaron los 1800 intentos. |
| **no hay archivo de log** | El código del autoload no llegó a ejecutarse (avísame: es otro problema). |

## 3 · Interfaz en español y nombre nuevo

- **372 textos traducidos** al español: pestañas, submenús, opciones, avisos y créditos.
- Marca cambiada a **xXKinKModZx**: marca de agua, cabecera, mensajes de kick, aviso de modders y
  detección (`^%iEternal Engine` → `^%ixXKinKModZx`).
- Sin acentos ni `ñ` a propósito: la fuente del menú (`fonts/normalFont`) no tiene garantizados esos
  caracteres y saldrían como cuadros.
- Las cadenas se reescriben **en su sitio**, respetando el hueco de cada una (sin mover nada ni añadir
  relocalizaciones), así que no cambia el rendimiento. Donde el hueco no daba, se usa una versión corta
  (`Cancel. recarga`, `Alto switch`…). La pestaña `Aimbot` se queda en inglés: solo caben 7 caracteres.
- Lo que **no** se traduce: dvars, comandos del juego (`q cg_fov %i`, `disconnect`…), nombres de armas,
  visiones y assets. Cambiarlos rompería el menú.

## 4 · Perfil Aleatorio

Opción nueva al final de **Cambiar nombre** (Jugador → Cambiar nombre → *Perfil Aleatorio*). Hace tres cosas:

1. **Nombre** del diccionario nuevo (**201 nombres**, con letras y números: `ElPapiChulo69`,
   `LaAbuelaSniper`, `ChanclaVoladora`, `MiCunadoHost`…). Reutiliza la función original de *Nombre al azar*,
   que ahora usa ese diccionario.
2. **Prestigio aleatorio** 1-21 (la misma función que *Random MW3* del submenú Prestigio).
3. **Nivel aleatorio**: escribe una XP aleatoria entre 1000 y 1 746 200 (el valor que usa *Nivel 80*) en la
   misma dirección y con el mismo tamaño que la opción original. ⚠ Es la parte más arriesgada del parche:
   toca las estadísticas de la cuenta. Se deshace con *Nivel 80* o *Stats al máximo*.

## 5 · Estética

Lo visible ya está hecho con el texto (traducción, marca y etiquetas uniformes). **No he tocado los valores
por defecto de colores, anchos y espaciados**: están repartidos en registros compartidos del inicializador
(`lis` reutilizados por varios campos) y cambiarlos a ciegas es fácil de romper; además tu perfil guardado los
sobrescribe al arrancar, así que no se notaría. Si quieres otra paleta, dime los colores y los ajusto por
`Ajustes → Colores` o en los valores por defecto.

---

## 6 · Detalle del parche

| Dirección (vaddr) | Antes | Después |
|---|---|---|
| `0x22F54` listar perfiles | `bl cellFsOpendir` | `bl 0x1CDA0` crea carpetas → `cellFsOpendir` |
| `0x433E0` crear perfil | `bl 0x4A09C` escribir | `bl 0x1CD08` crea carpetas → escribe → apunta nombre |
| `0x437E4` guardar perfil | `bl 0x4A09C` escribir | `bl 0x1CD08` |
| `0x43548` cargar perfil | `bl 0x49FC4` leer | `bl 0x1CD5C` lee → apunta nombre |
| `0x2802C` callback por fotograma | `bl 0x22AF8` | `bl 0x1CEBC` autoload (una vez) → `0x22AF8` |
| `0x37890` submenú Cambiar nombre | `bl 0x7EFC` | `bl 0x1D230` original → agrega *Perfil Aleatorio* |
| `0x1CC00`–`0x1D51F` | ceros | código nuevo, rutas, mensajes y nombres de dvars |

- Offset en el `.prx` = vaddr + `0xF0`. `0x1CC00` está en un bloque de 64 KB de ceros (`0xD980`–`0x1D97F`)
  dentro del segmento de código, sin ninguna referencia ni relocalización.
- Segmento de datos: `p_memsz` `0x29078` → `0x29098` (32 B de BSS nuevos: indicador de autoload hecho en
  `0x8DCF8`, OPD del callback en `0x8DD00`, contador de intentos en `0x8DD08`).
- Relocalizaciones: 8 entradas nuevas al final de `PRXRELOC` (`p_filesz` `0x34578` → `0x34638`).
- Funciones reutilizadas: `0x434C4` cargar perfil · `0x4A09C`/`0x49FC4` escribir/leer archivo · `0x49B54` OPD
  de función del juego · `0x5E7C`/`0x5EAC`/`0x7EFC` añadir opción/callback/submenú · `0x4A1F4` escribir en
  memoria del juego · `0x32A3C` nombre al azar · `0x32C94` prestigio al azar ·
  `Dvar_FindVar` = EBOOT `0x2904C4` · XP = EBOOT `0x1C1926C` · prestigio = EBOOT `0x1C1947C`.

## 7 · Verificación

- El `.sprx` descifrado (`scetool -d`) coincide **byte a byte** con `MW3Eternal.prx`.
- `scetool -i`: misma cabecera que el original (key revision `0004`, auth `1010000001000003`,
  vendor `01000002`, APP, app version `100.00`, control y capability flags); solo cambian claves, hashes,
  tamaños comprimidos y los dos `p_memsz`/`p_filesz` de arriba.
- Firmado con **MagicKey opción [2]**, que ya detecta solo el app version `100.00` de los SPRX de MW3
  (antes ponía `01.00`); su salida también coincide byte a byte con el `.prx`.

md5: `MW3Eternal.sprx` `35f9640e` · `MW3Eternal.prx` `4100722d` ·
`sin_autoload/MW3Eternal.sprx` `0f29870f` · `EBOOT.BIN` `cd40f3d7` (original).

> Los dos `.zip` de esta carpeta son de versiones anteriores (sin traducción ni perfil aleatorio): hay que
> regenerarlos antes de repartirlos.
