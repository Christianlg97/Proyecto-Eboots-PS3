# MW3 · xXKinkModZXx 1.8

**Plataforma: DEX / CFW en modo DEX.** El menú SPRX lleva firma retail `0004` y el EBOOT incluido lleva firma debug `8000`. Este paquete conserva el EBOOT original de la base Eternal.

## Instalación

1. Copia `MW3Eternal.sprx` a `/dev_hdd0/tmp/MW3Eternal.sprx`.
2. Copia `EBOOT.BIN` al `USRDIR` que utilice tu instalación de MW3, conservando una copia de tu EBOOT anterior.
3. Abre MW3. Los perfiles se guardan y cargan manualmente desde el menú.

La cadena de carga es `EBOOT.BIN` → `/dev_hdd0/tmp/MW3Eternal.sprx`. No necesita un segundo SPRX. Los datos y perfiles se guardan bajo `/dev_hdd0/tmp/Eternal_Engine/MW3/`.

Para CEX o HEN, utiliza el EBOOT de la plataforma correspondiente generado por MagicKey; este ZIP incluye el EBOOT DEX.

## Cambios de la 1.8

- Retira la carga automática de perfiles. Los perfiles se cargan manualmente.
- Comprueba el guardado y la lectura de los perfiles de 1.004 bytes. Antes de sobrescribir un perfil válido conserva la versión anterior en `.profiles_backup/`; si el archivo principal queda incompleto, intenta recuperar esa copia.
- Corrige la instrucción aplicada al desactivar «Sin sacudida al recibir» y protege accesos a variables que pueden faltar.
- Retira el submenú «Dirección IP» de la categoría «Varios», porque devolvía la consola al XMB. Las demás opciones de «Varios» se mantienen.
- Incluye 253 nombres distintos: 52 del equipo y 201 del diccionario, con guiones y 73 con números. Ejemplos: `Gofio-9000`, `Croqueta-360`, `Manco-4K`, `Gato-AltF4` y `Croissant-Pollo`.
- Respeta el máximo de 15 caracteres por nombre y 4 por insignia; verifica 2.464 configuraciones de nombre e insignia con adornos.
- Autores: `XxKnario97xX`, `xXFreshZx` y `Xx.-Gio-.xX`.

## Archivos y verificación

| Archivo | Bytes | Firma | MD5 |
|---|---:|---|---|
| `EBOOT.BIN` | 7.580.632 | DEX `8000` | `cd40f3d75c85769166d83eb0809b6fb4` |
| `MW3Eternal.sprx` | 163.154 | retail `0004` | `7372073d711dca9f25ab4ac50f7cc43b` |

El PRX descifrado tiene SHA-256 `5d232064ea4c8cb91ffe7df12a33ebc8b05dd26998a298d261109ca1e11548a5`. Parte del resultado de la receta de estabilidad 1.8 (`c7e62628…`) y cambia una sola instrucción: en `0x2fd78`, el menú «Varios» salta la entrada «Dirección IP». MagicKey verificó el SPRX firmado contra ese resultado. El EBOOT es idéntico al original de la base.

Las pruebas automáticas de MagicKey cubren la receta de estabilidad, no la retirada de «Dirección IP». **Prueba esta revisión en una PS3.** La comprobación de archivos y firmas no sustituye esa prueba.
