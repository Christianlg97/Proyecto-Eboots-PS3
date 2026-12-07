# MW3 · xXKinkModZXx 1.9

**Plataforma: DEX / CFW en modo DEX.** El menú SPRX lleva firma retail `0004` y el EBOOT incluido lleva firma debug `8000`. El EBOOT es el original de la base Eternal, sin cambios.

> **Versión de prueba.** No se ha probado todavía en una PS3.

## Instalación

1. Copia `MW3Eternal.sprx` a `/dev_hdd0/tmp/MW3Eternal.sprx`.
2. Copia `EBOOT.BIN` al `USRDIR` que utilice tu instalación de MW3, conservando una copia de tu EBOOT anterior.
3. Abre MW3.

La cadena de carga es `EBOOT.BIN` → `/dev_hdd0/tmp/MW3Eternal.sprx`. Los perfiles, `autoload.txt` y `autoload_log.txt` están en `/dev_hdd0/tmp/Eternal_Engine/MW3/`.

## Cambios de la 1.9

- **Vuelve la carga automática de perfiles**, con una salvaguarda nueva (ver abajo).
- **Se retira el submenú «Dirección IP»** de la categoría «Varios», porque devolvía la consola al XMB.
- Se mantienen todas las correcciones de la 1.8:
  - perfiles validados de 1.004 bytes, con copia en `.profiles_backup/`;
  - la instrucción correcta al desactivar «Sin sacudida al recibir»;
  - la protección de variables que pueden faltar;
  - los 253 nombres.
- Versión 1.9 en la cabecera y en la marca de agua.

## Autoload

- Al **guardar** o **cargar** un perfil desde el menú, su nombre se apunta en `autoload.txt`.
- En cada arranque, **una sola vez**, se espera a que el juego tenga listas sus variables y unos 5 segundos más. Después se carga ese perfil con la misma función que «Cargar perfil».
- Para desactivarlo, borra `autoload.txt`.

### Por qué no debería volver el cuelgue de la 1.7

La 1.7 se congelaba entre 15 segundos y un minuto después de entrar en partida con un perfil autocargado. Al cargar un perfil con «Sin sacudida al recibir» desactivado, el menú Eternal original escribía una instrucción equivocada en el EBOOT (`0x8c144`). Esa instrucción se ejecutaba más tarde, en partida. Con autoload ocurría en cada arranque.

La 1.9 conserva tal cual la carga corregida de la 1.8:

- Se han comprobado las 24 escrituras en memoria que hace una carga de perfil. Las que alternan entre dos valores restauran el valor original del EBOOT, incluida `0x8c144`.
- Las ocho lecturas y escrituras de variables del juego que hace la carga comprueban que la variable exista.
- El perfil debe medir exactamente 1.004 bytes. Si no, se intenta la copia anterior, y si tampoco vale no se aplica nada.
- El autoload corre en el callback de fotograma del menú (hilo del juego), como en la 1.0 y la 1.7. Nunca corre en el hilo «Async Scheduler», donde colgaba la 1.6.

### Salvaguarda

Antes de aplicar el perfil, `autoload.txt` pasa a contener `#nombre.bin`. La `#` se quita tras unos **2 minutos jugando en partida**; el tiempo en menús no cuenta.

Si la consola se cuelga o se apaga antes, la `#` se queda. En el siguiente arranque **no se autocarga** y se anota en el registro. Para reactivarlo, carga o guarda un perfil desde el menú.

Si sales del juego antes de completar esos 2 minutos de partida, el siguiente arranque también omitirá el autoload. Es el comportamiento previsto.

### `autoload_log.txt`

Se reescribe en cada arranque.

| Línea | Significado |
|---|---|
| `cargando perfil: X` | Empieza la carga. Si el registro termina aquí, el fallo está en la carga. |
| `OK perfil cargado; se confirma tras ~2 min en partida: X` | Perfil aplicado. Vigilando. |
| `perfil confirmado, autoload activo: X` | Superó los 2 minutos en partida. |
| `AUTOLOAD OMITIDO: ...` | La sesión anterior se cortó antes de confirmar. |
| `perfil incompleto o ilegible; no se aplica: X` | Archivo dañado y sin copia válida. |
| `no existe autoload.txt` · `no existe el perfil: X` · `nombre de perfil no valido...` | No hay nada que cargar. |
| `el juego no tenia listos los dvars` | El juego no preparó sus variables a tiempo. |

## Qué probar en la PS3

1. Guarda un perfil con «Sin sacudida al recibir» **desactivado** y reinicia el juego. Es el caso que colgaba la 1.7.
2. Juega más de 2 minutos en partida y recibe daño. Comprueba que `autoload_log.txt` termina en `perfil confirmado`.
3. Comprueba que «Varios» ya no muestra «Dirección IP».

## Archivos y verificación

| Archivo | Bytes | Firma | MD5 |
|---|---:|---|---|
| `EBOOT.BIN` | 7.580.632 | DEX `8000` | `cd40f3d75c85769166d83eb0809b6fb4` |
| `MW3Eternal.sprx` | 164.964 | retail `0004` · app 100.00 | `78545ad84edba3132579a1271f358ac3` |

- El PRX descifrado tiene SHA-256 `aebf66fdee3870c0c0bd556ee92030191c7abad51058dc206b5c8532f90ca5da`. La opción [9] de MagicKey lo genera desde el SPRX original de la base con la receta `Tool/MagicKey/patches/estabilidad-1.9`.
- MagicKey firmó y verificó el SPRX contra ese PRX.
- Fuera del bloque de código nuevo, la 1.9 solo difiere de la 1.8 en:
  - los ganchos;
  - el salto de «Dirección IP» (`0x2fd78`);
  - las dos cadenas de versión.
- El código del autoload pasa las pruebas de `Tool/MagicKey/tests/autoload.test.js`, que ejecutan el PRX real en un emulador PowerPC. Cubren:
  - la salvaguarda;
  - perfiles dañados y la copia anterior;
  - nombres no válidos;
  - variables ausentes;
  - el guardado manual.

  **El emulador no sustituye la prueba en consola.**
