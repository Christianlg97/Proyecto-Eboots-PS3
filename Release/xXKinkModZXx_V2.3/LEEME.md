# MW3 · xXKinkModZXx 2.3

**Plataforma: DEX / CFW en modo DEX.** El menú SPRX lleva firma retail `0004` y el EBOOT incluido lleva firma debug `8000`. El EBOOT es el original de la base Eternal, sin cambios.

> **Versión de prueba.** No se ha probado todavía en una PS3. Lee el aviso de expulsiones antes de instalarla.

## Cambios respecto a la 2.2

- **Relay**: un mensaje de grupo o sala llamado `relay` (y cualquier nombre que empiece por `relay`) **ya no llega al juego**: se descarta. En la 2.2, algunos de esos mensajes se reenviaban al juego aunque el mod los detectara, y así se cayó la consola en la prueba en PS3.
- Si el mod ya muestra el aviso «Intento de crash» para ese caso, sigue mostrándolo antes de descartar el mensaje. En el resto de casos el mensaje se descarta sin aviso.
- **«Anti-cong. paquete»** ya no puede saltarse la comprobación de nombres de grupo y sala: esa comprobación siempre está activa, con el interruptor encendido o apagado. El interruptor sigue en el menú.
- Versión 2.3 en la cabecera y en la marca de agua.

## ⚠ Aviso: expulsiones en sala

La protección contra paquetes que pueden congelar la consola bloquea **36 nombres de mensaje de grupo y sala** que el EBOOT acepta de otros jugadores, además de `relay`. Varios de esos nombres son **mensajes normales** del protocolo de sala y grupo, así que **un jugador que los envíe puede ser expulsado** aunque no haga nada malicioso. El mod registra el intento con el texto «Intento de crash» (no se ha comprobado dónde aparece ese texto en consola).

Esos 36 nombres se comprueban aunque «Anti-cong. paquete» esté apagado. Según el código, la acción es la misma que usan las protecciones ya existentes (registro y expulsión). **No se ha probado en consola.** Si al jugar en sala alguien es expulsado sin motivo, no uses esta versión y vuelve a la 1.9.

Nombres bloqueados:

```text
ph endparty kickedFromParty partystate go notpresent keepalive doqos stopqos
pa_presence pa_accept pa_joined pa_joinlobbyrequest pa_actionresponse
voicefail pa_joinfailed
pha psack clientinfo ihear canthear pa_clientpres qosres pa_joinrequest
pa_memberjoin pa_membercommit pa_memberjoinresponse pa_dis
findbest nomigrate sessack mpng mpck makehost makehosttest makehosterror
```

`relay` y cualquier nombre que empiece por `relay` se descartan siempre. `migrateto`, `sessinfo`, `nominee`, `mstart` y `print` siguen igual que en la 2.2.

## Instalación

1. Copia `MW3Eternal.sprx` a `/dev_hdd0/tmp/MW3Eternal.sprx`.
2. Copia `EBOOT.BIN` al `USRDIR` que utilice tu instalación de MW3, conservando una copia de tu EBOOT anterior.
3. Abre MW3.

La cadena de carga es `EBOOT.BIN` → `/dev_hdd0/tmp/MW3Eternal.sprx`. Los perfiles, `autoload.txt` y `autoload_log.txt` están en `/dev_hdd0/tmp/Eternal_Engine/MW3/`.

## Cambios de la 2.2 que se mantienen

- **Nombre al azar** y **Perfil Aleatorio** aleatorizan el nombre (y, en el segundo, prestigio y nivel) y, **un segundo después**, ejecutan **Reparar cuenta**: aparece el aviso «Bug de conexion con activision corregido automaticamente». **Dos segundos después** aparece «Retrocede a la pantalla principal del modo multijugador para aplicar cambios». Solo pasa al pulsar esos dos botones. Reparar cuenta vuelve al menú principal, como lo hacía el botón; no se ha probado en consola si eso interrumpe algo.
- **Al arrancar** los interruptores que venían activados (y todas las protecciones con callback) se apagan y se vuelven a encender automáticamente, para que apliquen su efecto. El nombre aleatorio se vuelve a aplicar después de Reparar cuenta.
- **Reparar cuenta** también se ejecuta una vez al arrancar, cuando el juego ya tiene listos sus dvars y pasa la espera de arranque; en ese caso no aparece el segundo aviso.
- **Clan al azar** (en el submenú de clan) genera una etiqueta de clan de 4 letras mayúsculas aleatorias y la aplica como lo hace «Cambiar clan» con el teclado.
- El resto es igual que la 1.9:
  - carga automática de perfiles con salvaguarda;
  - submenú «Dirección IP» retirado de «Varios»;
  - correcciones de la 1.8: perfiles de 1.004 bytes con copia de respaldo, instrucción correcta al desactivar «Sin sacudida al recibir», protección de variables ausentes y los nombres aleatorios (52 del equipo y 201 de estilo de jugador online).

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
| WallHack: Objeto · Helicop. | activado |
| WallHack: Jugador · Misil | desactivado |
| WallHack: Misil | desactivado |
| Visual: Activar visual · Ver enemigos · Nombre | activado |
| VSAT | desactivado |
| Detectar modders · Lista negra | activado |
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
| `MW3Eternal.sprx` | 166.298 | retail `0004` · app 100.00 | `26c1a1c387dc2fcb6194199b0a592123` |

- El PRX descifrado tiene SHA-256 `d0c2a1da8acfbe9b970cb42e600d8af8d3662281732d9f386f3803a4a6a1d308`. Lo genera la receta `Tool/MagicKey/patches/estabilidad-2.3.{patch,json}` desde el SPRX original de la base.
- MagicKey verificó el SPRX contra ese PRX en las ramas DEX, CEX y HEN, y el EBOOT coincide byte a byte con el de la base.
- Las pruebas `Tool/MagicKey/tests/relay.test.js`, `anticmd.test.js` y `autoload.test.js` ejecutan el PRX real en un emulador PowerPC. Comprueban que el relay se descarta, la coincidencia de nombres, el texto del registro, la salvaguarda y la carga de perfiles.

**El emulador no sustituye la prueba en consola.**
