# MW3 · mod menu xXKinKModZx **1.7** (base Eternal)

SPRX parcheado sobre `MW3Eternal.sprx`. El **EBOOT no se toca**.
La 1.0 está probada en consola (Evilnat 4.93 DEX). En las pruebas de la 1.6, el autoload no funcionó correctamente y la consola no se congeló al cambiar el nombre a mano y jugar.
En la 1.7, el cuelgue se reproduce al elegir **Cargar perfil** en el menú con un perfil guardado.
En las pruebas anteriores, el menú limpio funcionó en partida y también se observó un cuelgue después de que el autoload cargase un perfil al reiniciar.

La carga manual vuelve a aplicar «Sin sacudida al recibir» con cada perfil. Si el ajuste está apagado, la 1.7 escribe un salto que difiere del EBOOT original. La lectura de perfiles también podía aceptar un archivo incompleto, y varios ajustes accedían a variables que podían faltar.
El parche fuente 1.8 corrige esas rutas. Conserva el formato de 1.004 bytes y guarda la versión anterior en `.profiles_backup/` antes de sobrescribir un perfil válido. Si el perfil principal queda incompleto, la carga intenta recuperar esa copia.
La validación en memoria cubrió crear, editar, guardar, recargar, recuperar tras una escritura parcial y reintentar el guardado. También comprobó la instrucción aplicada con «Sin sacudida al recibir» activado y desactivado. Queda pendiente comprobar el resultado en PS3.

El parche 1.8 está integrado en **MagicKey [9] Parchear** e incluye 253 nombres revisados (52 del equipo y 201 del diccionario), con guiones y números. Se validan el máximo de 15 caracteres, las insignias de hasta 4 y las 2.464 configuraciones con adornos. Los binarios de esta carpeta siguen siendo la entrega 1.7; las salidas nuevas se generan en `Tool/MagicKey/output/`. [Uso del parche](../../Tool/MagicKey/patches/README.md).

| Archivo | Qué es | Dónde va |
|---|---|---|
| `MW3Eternal.sprx` | Menú 1.7 · retail `0004` | `/dev_hdd0/tmp/MW3Eternal.sprx` |
| `EBOOT.BIN` | EBOOT DEX original, **sin cambios** | `USRDIR/` del juego |
| `xXKinkModZXx_V1.7.zip` | Paquete para repartir | — |
| `..._V1.6/1.5/1.0.zip` | Entregas anteriores | — |
| `Referencia_NoCrash/` | SPRX original sin parchear (base de comparación) | — |

> La 1.0 completa sigue en `Release/Eternal_Fixed/` como respaldo.

---

## Novedades y correcciones de la 1.7

1. **Cuelgue al tocar RCE (reportado en 1.5).** Causa: al poner un nombre aleatorio, el juego lo
   copia con un `strcpy` **sin límite** a su buffer de nombre (`EBOOT 0x1BBBC2C`, 16 bytes). Los
   nombres de 1.5 llegaban a 25 caracteres y desbordaban ese buffer sobre la memoria de al lado,
   que es la que leen los RCE → corrupción → cuelgue. **Arreglo**: nombres acotados a 15 caracteres
   y solo caracteres válidos (§4).
2. **Cuelgue al entrar en partida (reportado en 1.6).** Causa: en 1.6 moví el autoload al hilo
   "Async Scheduler", que es justo donde corren las protecciones anti-RCE; hacer E/S de archivos
   ahí al cargar el mapa colgaba la consola. **Arreglo**: el autoload vuelve al callback de
   fotograma del menú (como la 1.0, que convivía con RCE) y además espera un margen de ~5 s tras
   cargar el mapa antes de aplicar nada (§2).
3. **El nombre salía como "badinfo" (reportado en 1.6).** Causa: para los nombres sin corchetes yo
   enviaba igualmente la insignia de clan vacía (`\clanAbbrev\\`), y el motor rechaza un `userinfo`
   con un valor vacío y pone "badinfo". **Arreglo**: la insignia solo se manda cuando no está vacía (§4).
4. **Opción "Mejorar rendimiento"**: aplica de una vez las tres optimizaciones del menú (§5).
5. **Autores nuevos**: `Christianlg97`, `xXFreshZx`, `Xx.-Gio-.xX`. La lista anterior se quita entera.
6. Indicador de versión en la cabecera y en la marca de agua.

### Comprobaciones de que no cuelga por código
- Los **offsets del EBOOT** que usa el SPRX (funciones y buffers de nombre/XP/prestigio) se han
  verificado uno a uno contra el `EBOOT.ELF`: todos caen en su segmento correcto (las funciones en
  el ejecutable, las escrituras en BSS escribible).
- Fuera del bloque de código nuevo solo cambian los **10 enganches** de la tabla de §7, comprobado
  instrucción a instrucción.
- El **hilo Async Scheduler (RCE) queda intacto** en la 1.7.
- De las 643 cadenas reescritas, **ninguna** pisa la referencia de otra ni cambia un `%s`/`%i`.
- Las **2452 combinaciones** de nombre+insignia caben en 15/4 caracteres y usan solo el juego válido.
- El nombre **no se guarda en la config**: la config son 1004 bytes de la estructura de ajustes
  (`[0x8D748]`); el nombre de jugador vive en el EBOOT y el "nombre de perfil" (`[0x85E78]`) es solo
  para la ruta del `.bin`. Ninguno entra en el archivo de config.

---

## 1 · Guardado de perfiles (el fallo original, arreglado en la 1.0)

Los perfiles se guardan en `/dev_hdd0/tmp/Eternal_Engine/MW3/<nombre>.bin` (son `.bin`, no `.ini`),
pero el menú **nunca creaba esa carpeta**: importaba `cellFsMkdir` y no lo llamaba en ningún sitio.
Sin carpeta, `cellFsOpen(..., O_CREAT)` falla sin avisar. Ahora se crean `Eternal_Engine/` y
`Eternal_Engine/MW3/` antes de guardar y al entrar en **Configuración**.

## 2 · Autoload

- Al **crear**, **guardar** o **cargar** un perfil, su nombre se apunta en
  `/dev_hdd0/tmp/Eternal_Engine/MW3/autoload.txt`. No hace falta crearlo a mano.
- En cada arranque, **una sola vez**, se lee ese nombre y se carga el perfil con la misma función que
  **Cargar perfil**, solo cuando el juego ya tiene registrados los 7 dvars que toca la carga **y**
  tras un margen de ~5 s (300 fotogramas) para que la partida/menú estén estables.
- El nombre se admite **con o sin `.bin`**, con espacios, comillas, salto de línea o BOM.
- **Para desactivarlo**: borra `autoload.txt`.
- **1.7**: el autoload corre en el callback de fotograma del MENÚ, **no** en el hilo "Async
  Scheduler". Ese hilo es el de las protecciones anti-RCE y meter ahí la carga del perfil (lo que
  hacía la 1.6) colgaba la consola al entrar en partida.

### Si no carga: `autoload_log.txt`

Cada intento deja una línea en `/dev_hdd0/tmp/Eternal_Engine/MW3/autoload_log.txt`:

| Línea | Qué pasó |
|---|---|
| `cargando perfil: <nombre>` | Empieza la carga (si el log se queda aquí, el fallo está en la carga). |
| `OK perfil cargado: <nombre>` | Cargado. |
| `no existe autoload.txt` | Falta el archivo. Guarda o carga un perfil una vez. |
| `autoload.txt vacio` | El archivo está vacío o solo tiene espacios. |
| `no existe el perfil: <nombre>` | El `.bin` que nombra no está en la carpeta. |
| `error al leer autoload.txt` | Fallo de lectura. |
| `el juego no tenia listos los dvars` | Se agotaron los 1800 intentos. |
| `el menu aun no tenia sus ajustes` | Se intentó cargar antes de que el menú reservara su estructura. |
| **no hay archivo de log** | El código del autoload no llegó a ejecutarse. |

## 3 · Interfaz en español

- **442 textos traducidos**: pestañas, submenús, opciones, avisos, créditos y la guía de botones
  de la barra inferior (los iconos de botón se conservan donde estaban).
- Marca **xXKinKModZx** y versión en la cabecera y en la marca de agua de la partida.
- Sin acentos ni `ñ`: la fuente del menú no los tiene garantizados y saldrían como cuadros.
- Las cadenas se reescriben **en su hueco**, sin mover nada ni añadir relocalizaciones: el rendimiento
  no cambia. La pestaña `Aimbot` se queda en inglés porque solo caben 7 caracteres.
- El mensaje de detección de otro menú rival llevaba un insulto racial en el original; en pantalla ahora
  pone `[^1Modder^7] %s ^7usa otro menu`. La cadena interna que se compara no se toca.

## 4 · Nombres aleatorios · **el cuelgue y su arreglo**

El cuelgue al usar *Nombre al azar* o *Perfil Aleatorio* venía de los nombres: algunos pasaban del
límite de caracteres del juego y otros llevaban `[` `]` `?`, que no son válidos en un nombre.

Qué cambia en la 1.6:

- **Máximo 15 caracteres** de nombre (la misma longitud que las cadenas del diccionario original, que
  son las que el menú lleva usando desde siempre). Si un adorno no cabe, el nombre sale sin adorno.
- **Solo caracteres válidos**: letras, números y `- _ . ! ( ) ' + & ~ # @ =`. Fuera los corchetes, el
  interrogante, la `ñ` y cualquier cosa que Windows no aceptaría en el nombre de una carpeta. Además se
  descartan `;` y `%`, que aquí son peligrosos (separador de comandos y formato).
- **Lo que iba entre corchetes pasa a la insignia de clan**, que es donde el juego lo admite, con su
  límite de 4 caracteres. En partida se manda junto con el nombre
  (`;userinfo "\name\...\clanAbbrev\..."`); fuera de partida solo se cambia el nombre, como antes.
- Hay **2452 combinaciones posibles** y están todas comprobadas una a una al construir el parche: si
  alguna se pasara de 15 caracteres o llevara un carácter raro, el parche no se genera.

### Nombres del equipo (40) tal y como quedan

| Insignia | Nombre | Insignia | Nombre |
|---|---|---|---|
| `Ebut` | `Quen38` | `BRO` | `UchikenedOUT` |
| `RTX` | `4060tiByChusta` | `MRMT` | `Central` |
| `AVDA` | `LomoCargado` | — | `LadonYBasuras` |
| `AVDA` | `ChknCroissant` | — | `AndresAgua11` |
| `MBR` | `BestRufusFormat` | `GVG` | `MallByTomex` |
| `BfBf` | `EmpujeYtal` | `OS` | `Tomex` |
| `Dsrt` | `CatRaider` | `NATE` | `Gentile` |
| `CAT` | `RaidVentana` | `TUC` | `AramELPodrido` |
| `NIX` | `AhMisHuevos!` | — | `PunosDeAndony` |
| `GDie` | `BocaNegrer4Ever` | `IOT` | `EleTeEseCe` |
| — | `HazElBien` | `MV` | `SoyUnMierdaYTal` |
| `CLG` | `PantallaNegra21` | `MV` | `SoyUnBasura` |
| `PS3` | `NecTokinBurned` | `MV` | `DiscordMuerto` |
| `PS3` | `TantalioCond` | `CLG` | `NubarraByQwen` |
| `PS3` | `PS5Controller` | — | `IninimbutCtrl` |
| — | `VentanaFict81` | — | `HillilyoMarro` |
| — | `BuffaEnVentana` | `VOX` | `MoriocansFuera` |
| — | `BuffadaEnAlAzif` | `PS03` | `TrainOptimizer` |
| — | `BuffaYpegatina` | — | `ApagaEsaPley!` |
| `Ms` | `DbufadaYNauseas` | — | `FumabaPatria16` |

Los que estaban por encima de 15 caracteres se han recortado (`ChickenCroissant` → `ChknCroissant`,
`TantalioCondenser` → `TantalioCond`, `IninimbutController` → `IninimbutCtrl`, `HillilyoMarrouni` →
`HillilyoMarro`, `RaideandoVentana` → `RaidVentana`, `VentanaFicticia81` → `VentanaFict81`,
`BuffaEnAltaVentana` → `BuffaEnVentana`, `ApagaEsaPutaPley!` → `ApagaEsaPley!`,
`FumabaPatriaAlos16` → `FumabaPatria16`, `HazElBienSinMirarAquien` → `HazElBien`), `[Desert]` no cabía
en la insignia y queda `Dsrt`, `UchikenedOUT?` pierde el interrogante y `PuñosDeAndony` la eñe.
Si alguno no te convence, se cambia en un minuto.

### Diccionario con adornos (203 nombres)

Adornos posibles: sin adorno, `xX..Xx`, `xX_.._Xx`, `_.-..-.`, `..66`, `.._69`, `..xD`, y cuatro
variantes que además ponen la insignia `Kink` / `KinK`. El azar es un **xorshift64** sembrado con el
contador del procesador (el original hacía módulo directo del contador y se repetía al pulsar rápido).

## 5 · Mejorar rendimiento

Opción nueva, la primera de **Quitar efectos** (pestaña Visual). Es un interruptor que aplica o quita
de golpe las tres optimizaciones que ya tenía el menú sueltas:

| Incluye | Qué hace |
|---|---|
| Estabilizar FPS | `r_dof_enable 0`, `sm_enable 0`, `cg_brass 0`, `r_drawdecals 0`, `r_multigpu 0`, cacheado de iluminación de modelos |
| Sin niebla | `r_fog 0` |
| Sin efectos especiales | `fx_enable 0` |

No toca las casillas de *Sin dispersión*, *Sin retroceso*, *Sin flash*, etc., que son ayudas de puntería,
no rendimiento. Al apagarlo se revierten las tres.

**Overclock: no se puede.** La PS3 no expone ningún control de frecuencia ni al juego ni al CFW: el Cell
y el RSX van a reloj fijo y no hay ningún método de la comunidad para subirlos por software (lo que se
encuentra con ese nombre es o humo o cambios de hardware). Lo único real para ganar fotogramas desde
aquí son los dvars de arriba.

## 6 · Perfil Aleatorio

Al final de **Cambiar nombre** (Jugador → Cambiar nombre). Hace tres cosas:

1. **Nombre** (e insignia) del generador de §4.
2. **Prestigio aleatorio** 1-21.
3. **Nivel aleatorio**: XP aleatoria entre 1000 y 1 746 200 en la misma dirección y con el mismo tamaño
   que la opción *Nivel 80*. ⚠ Es la parte más arriesgada: toca las estadísticas de la cuenta. Se
   deshace con *Nivel 80* o *Stats al máximo*.

Pendiente: **emblema y título aleatorios**. El menú no tiene ninguna función que los toque, así que
habría que escribirlos a mano en el buffer de estadísticas del EBOOT (el mismo que usa *Unlock All*,
en `0x1C190B4`) y hacen falta los desplazamientos exactos de esos dos campos. Sin ellos no se toca:
una escritura a ciegas ahí corrompe las estadísticas de la cuenta.

---

## 7 · Detalle del parche

| Dirección (vaddr) | Antes | Después |
|---|---|---|
| `0x22F54` listar perfiles | `bl cellFsOpendir` | crea carpetas → `cellFsOpendir` |
| `0x433E0` crear perfil | `bl 0x4A09C` | crea carpetas → escribe → apunta nombre |
| `0x437E4` guardar perfil | `bl 0x4A09C` | igual que el anterior |
| `0x43548` cargar perfil | `bl 0x49FC4` | lee → apunta nombre |
| `0x2802C` callback de fotograma | `bl 0x22AF8` | autoload (una vez, con margen) → función original |
| `0x37890` submenú Cambiar nombre | `bl 0x7EFC` | original → agrega *Perfil Aleatorio* |
| `0x32A74` nombre al azar | `bl 0x20B04` diccionario | generador nuevo (nombre + insignia) |
| `0x32A7C` nombre al azar | `bl 0x20A08` poner nombre | original → manda la insignia de clan (si no está vacía) |
| `0x31464` submenú Quitar efectos | `bl 0x5BF0` | original → agrega *Mejorar rendimiento* |
| `0x44C44` créditos | `ori r3,r31,0` | `b 0x44CCC`: corta la lista tras el tercer autor |
| `0x1C000`–`0x1D14C` | ceros | código nuevo, rutas, mensajes, nombres, insignias y adornos |

- El hilo "Async Scheduler" (`0x2EBAC`), donde corren las protecciones anti-RCE, **ya no se toca**.
- Funciones nuevas: `0x1C2C4` autoload · `0x1C7BC` añadir *Mejorar rendimiento* · `0x1C724` aplicar
  rendimiento · xorshift64, recorrer lista, longitud · `0x1C8D8` generador de nombres ·
  `0x1CAA4` nombre + insignia.
- Offset en el `.prx` = vaddr + `0xF0`. `0x1C000` está en un bloque de 64 KB de ceros (`0xD980`–`0x1D97F`)
  del segmento de código, sin referencias ni relocalizaciones.
- Segmento de datos: `p_memsz` `0x29078` → `0x29108` (144 B de BSS: indicador de autoload, OPD del
  callback, contador de intentos, semilla, buffer del nombre, OPD y variable de rendimiento, y el
  puntero a la insignia).
- Relocalizaciones: 38 entradas nuevas al final de `PRXRELOC` (`p_filesz` `0x34578` → `0x34908`).

## 8 · Verificación

- El `.sprx` descifrado (`scetool -d`) coincide **byte a byte** con el PRX parcheado.
- `scetool -i`: misma cabecera que el original (key revision `0004`, auth `1010000001000003`,
  vendor `01000002`, APP, app version `100.00`, capability flags `0x7B`).
- Fuera del bloque de código nuevo **solo cambian los 10 puntos** de la tabla de §7, comprobado
  instrucción a instrucción contra el original.
- De las 643 cadenas reescritas, ninguna pisa la referencia interior de otra ni cambia los
  especificadores de formato (`%s`, `%i`…).
- Las **2452 combinaciones** de nombre + insignia caben en 15 y 4 caracteres y usan solo el juego de
  caracteres permitido.

md5: `MW3Eternal.sprx` `d55a067a` (163 090 B) · PRX parcheado `010dbdaa` · `EBOOT.BIN` `cd40f3d7`.
