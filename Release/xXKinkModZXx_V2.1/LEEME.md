# MW3 · xXKinkModZXx 2.1

**Plataforma: DEX / CFW en modo DEX.** El menú SPRX lleva firma retail `0004` y el EBOOT incluido lleva firma debug `8000`. El EBOOT es el original de la base Eternal, sin cambios.

> **Versión de prueba.** No se ha probado todavía en una PS3. Lee el aviso de expulsiones antes de instalarla.

## ⚠ Aviso: expulsiones en sala

La 2.1 añade una protección contra paquetes que pueden congelar la consola. Bloquea **36 nombres de mensaje de grupo y sala** que el EBOOT acepta de otros jugadores. Varios de esos nombres son **mensajes normales** del protocolo de sala y grupo, así que **un jugador que los envíe puede ser expulsado** aunque no haga nada malicioso. El mod registra el intento con el texto «Intento de crash» (no se ha comprobado dónde aparece ese texto en consola).

Según el código, la acción es la misma que usan las protecciones ya existentes (registro y expulsión). **No se ha probado en consola.** Si al jugar en sala alguien es expulsado sin motivo, no uses esta versión y vuelve a la 1.9.

Nombres bloqueados:

```text
ph endparty kickedFromParty partystate go notpresent keepalive doqos stopqos
pa_presence pa_accept pa_joined pa_joinlobbyrequest pa_actionresponse
voicefail pa_joinfailed
pha psack clientinfo ihear canthear pa_clientpres qosres pa_joinrequest
pa_memberjoin pa_membercommit pa_memberjoinresponse pa_dis
findbest nomigrate sessack mpng mpck makehost makehosttest makehosterror
```

`relay`, `migrateto`, `sessinfo`, `nominee`, `mstart` y `print` estaban protegidos antes y siguen igual.

## Instalación

1. Copia `MW3Eternal.sprx` a `/dev_hdd0/tmp/MW3Eternal.sprx`.
2. Copia `EBOOT.BIN` al `USRDIR` que utilice tu instalación de MW3, conservando una copia de tu EBOOT anterior.
3. Abre MW3.

La cadena de carga es `EBOOT.BIN` → `/dev_hdd0/tmp/MW3Eternal.sprx`. Los perfiles, `autoload.txt` y `autoload_log.txt` están en `/dev_hdd0/tmp/Eternal_Engine/MW3/`.

## Cambios respecto a la 1.9

- **Anticongelación por nombre** (ver el aviso de arriba).
- **Reparar cuenta**: se ejecuta una vez al arrancar, cuando el juego ya tiene listos sus dvars y pasa la espera de arranque. También se ejecuta al pulsar **Perfil Aleatorio**, y en ese caso aparece un aviso en `autoload_log.txt`. Como el botón, **vuelve al menú principal**; no se ha probado en consola si eso interrumpe la acción.
- El resto es igual que la 1.9:
  - carga automática de perfiles con salvaguarda;
  - submenú «Dirección IP» retirado de «Varios»;
  - correcciones de la 1.8: perfiles de 1.004 bytes con copia de respaldo, instrucción correcta al desactivar «Sin sacudida al recibir», protección de variables ausentes y los nombres aleatorios (52 del equipo y 201 de estilo de jugador online);
  - versión 2.1 en la cabecera y en la marca de agua.

## Diseño por defecto

Al arrancar, si el menú no tiene ajustes guardados, aplica estos valores de diseño. Si cargas un perfil (o el autoload carga uno), el perfil manda.

| Ajuste del menú | Valor |
|---|---|
| Posición horiz. | 675 |
| Posición vert. | 170 |
| Posición vert. auto | activado |
| Ancho del menu | 430 |
| Alto cabecera | 27 |
| Texto cabecera | 0 |
| Alto separador | 3 |
| Grosor del borde | 4 |
| Alto pestañas | 24 |
| Opciones a ver | 30 |
| Alto opcion | 22 |
| Espaciado opc. | 0.0 |
| Margen horiz. opcion | 20.0 |
| Margen vert. opcion | 2.0 |
| Alto switch | 17.0 |
| Alto deslizador | 13.5 |
| Ancho barra | 100 |
| Opacidad del fondo | 1.00 |
| Color menu | `#FE7F01FF` |
| Color selector | `#FE8B01FF` |
| Color degradado | desactivado |
| VelFundido | 0.1 |

Los valores se escriben una sola vez por arranque. Si cambias un ajuste en el menú, no se vuelve a sobrescribir durante esa sesión.

Interruptores activados o desactivados por defecto (como en las capturas):

| Ajuste | Por defecto |
|---|---|
| Mundo: Activar · Granadas | activado |
| Mundo: Nombre granada | desactivado |
| WallHack: Jugador · Objeto · Helicop. | activado |
| WallHack: Misil | desactivado |
| Visual: Activar visual · Ver enemigos · Nombre | activado |
| VSAT · Detectar modders · Lista negra | activado |
| Campo de vision | 80.00 |
| Cuadros info: Ver marca del menu · Ver resolucion · Ver FPS · Ver ping · Ver host | activado |
| Cuadros info: Ver instrucciones · Ver modo juego · Ver mapa | desactivado |
| Protección: todas las opciones (Anti-cong. nombre, arma, comando, paquete, memcpy y extras; Anti-kick; Anti-derank; Anti-RCE; Anti-fin partida; Anti-toque modelo; Anti-arma invalida) | activado |

## Autoload y salvaguarda

- Al **guardar** o **cargar** un perfil desde el menú, su nombre se apunta en `autoload.txt`.
- En cada arranque, una sola vez, se espera a que el juego tenga listas sus variables y unos 5 segundos más. Después se carga ese perfil.
- Antes de aplicarlo, `autoload.txt` pasa a contener `#nombre.bin`. La `#` se quita tras unos **2 minutos jugando en partida**. Si la sesión se corta antes, el siguiente arranque **no autocarga** y lo anota en `autoload_log.txt`. Para reactivarlo, carga o guarda un perfil.
- Para desactivarlo, borra `autoload.txt`.

## Qué probar en la PS3

1. **Sala normal**: entra en una sala o grupo con otros jugadores y comprueba que nadie es expulsado. Es lo más probable que falle.
2. Guarda un perfil con «Sin sacudida al recibir» **desactivado** y reinicia el juego.
3. Juega más de 2 minutos en partida y recibe daño. Comprueba que `autoload_log.txt` termina en `perfil confirmado`.
4. Comprueba que «Varios» ya no muestra «Dirección IP».

## Archivos y verificación

| Archivo | Bytes | Firma | MD5 |
|---|---:|---|---|
| `EBOOT.BIN` | 7.580.632 | DEX `8000` | `cd40f3d75c85769166d83eb0809b6fb4` |
| `MW3Eternal.sprx` | 165.887 | retail `0004` · app 100.00 | `103ff0c7e1b4e5acb7799bbab29b600c` |

- El PRX descifrado tiene SHA-256 `9d5cd499265997b9b665220ac5f9bbfd9c3aff53536ab255cdf8e6eb0bb4cbda`. Lo genera la receta `Tool/MagicKey/patches/estabilidad-2.1.{patch,json}` desde el SPRX original de la base.
- MagicKey verificó el SPRX contra ese PRX, y el EBOOT coincide byte a byte con el de la base.
- Las pruebas de `Tool/MagicKey/tests/anticmd.test.js` y `autoload.test.js` ejecutan el PRX real en un emulador PowerPC. Comprueban la coincidencia de nombres, el texto del registro, la salvaguarda y la carga de perfiles.

**El emulador no sustituye la prueba en consola.**
