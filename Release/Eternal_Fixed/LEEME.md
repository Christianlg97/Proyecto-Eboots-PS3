# Eternal MW3 · "Create New Config" arreglado + autoload

## 1 · Qué fallaba

El menú guarda cada configuración en `/dev_hdd0/tmp/Eternal_Engine/MW3/<nombre>.bin` (no en un `.ini`),
pero **nunca crea esa carpeta**: importa `cellFsMkdir` y no lo llama en ningún sitio.
El paquete de Eternal MW3 solo instala `tmp/MW3Eternal.sprx`, así que la carpeta no existe,
`cellFsOpen(..., O_CREAT)` falla sin avisar, no se escribe el `.bin` y la lista sale vacía.
En Ghosts funciona porque `Eternal_Engine/Ghosts/` ya existe (el menú la usa para los fondos).

## 2 · Qué hace ahora el SPRX

- **Crea las carpetas** `Eternal_Engine/` y `Eternal_Engine/MW3/` antes de guardar y al entrar en **Configure**.
- **Recuerda la última config** que se crea (**Create New Config**), se sobrescribe (**Save Config**)
  o se carga (**Load Config**): escribe su nombre en `/dev_hdd0/tmp/Eternal_Engine/MW3/autoload.txt`
  (p. ej. `MiConfig.bin`). Ese archivo no sale en la lista (la lista solo muestra `.bin`).
- **Autoload**: en cada arranque, una sola vez, lee `autoload.txt` y ejecuta la misma función que
  **Load Config** con ese nombre. Se hace desde el callback por fotograma del menú (el mismo contexto
  en el que corre "Load Config") y solo cuando el juego ya tiene registrados todos los dvars que
  la carga modifica (`cg_fov`, `r_fog`, `fx_enable`, `bg_weaponBobAmplitudeBase`, `cg_overheadNamesSize`,
  `cg_hudMapBorderWidth`, `compassMaxRange`); si falta alguno, lo reintenta en el siguiente fotograma.
- Si `autoload.txt` no existe o la config que nombra se ha borrado, no se carga nada (no falla).
- **Desactivar el autoload**: borrar `autoload.txt` por FTP. Vuelve a crearse al guardar o cargar una config.

## 3 · Detalle del parche (para mantenimiento)

| Dirección (vaddr) | Antes | Después |
|---|---|---|
| `0x22F54` listar configs | `bl cellFsOpendir` | `bl 0x1D5A0` crea carpetas → `cellFsOpendir` |
| `0x433E0` Create New Config | `bl 0x4A09C` (escribir) | `bl 0x1D508` crea carpetas → escribe → recuerda |
| `0x437E4` Save Config | `bl 0x4A09C` (escribir) | `bl 0x1D508` |
| `0x43548` Load Config | `bl 0x49FC4` (leer) | `bl 0x1D55C` lee → recuerda |
| `0x2802C` callback por fotograma | `bl 0x22AF8` | `bl 0x1D5D8` autoload (una vez) → `0x22AF8` |
| `0x1D400`–`0x1D89F` | ceros | código nuevo + rutas + nombres de dvars |

- Offset en el `.prx` = vaddr + `0xF0`. `0x1D400` está al final de un bloque de 64 KB de ceros
  (`0xD980`–`0x1D97F`) dentro del segmento de código, sin ninguna referencia ni relocalización.
- Segmento de datos: `p_memsz` `0x29078` → `0x29088` (16 bytes de BSS nuevos; el indicador
  "autoload hecho" está en `0x8DCF8`).
- Relocalizaciones: 4 entradas nuevas al final del segmento `PRXRELOC` (`p_filesz` `0x34578` → `0x345D8`),
  para `0x8DCF8` y para `0x85E78` (puntero al nombre de la config seleccionada que lee "Load Config").
- Funciones usadas: `0x434C4` Load Config · `0x4A09C` escribir · `0x49FC4` leer · `0x49B54` OPD de una
  función del juego · `Dvar_FindVar` = EBOOT `0x2904C4`.

## 4 · Archivos

| Archivo | Qué es | Dónde va |
|---|---|---|
| `MW3Eternal.sprx` | SPRX con arreglo + autoload · retail `0004` | `/dev_hdd0/tmp/MW3Eternal.sprx` |
| `sin_autoload/MW3Eternal.sprx` | Versión anterior: solo el arreglo de carpetas (respaldo) | `/dev_hdd0/tmp/MW3Eternal.sprx` |
| `EBOOT.BIN` | EBOOT DEX `8000` **sin cambios** (= `COD_Mw3/Base 1 (Eternal)/EBOOT/EBOOT.BIN`) | `USRDIR/` del juego |
| `MW3Eternal.prx` | SPRX con arreglo + autoload, descifrado (para editar) | — |
| `EBOOT.ELF` | EBOOT descifrado, sin cambios | — |

`*.prx` y `*.ELF` están en `.gitignore`: no se suben a git.

## 5 · Verificación

- `MW3Eternal.sprx` descifrado (`scetool -d`) = `MW3Eternal.prx` byte a byte.
- `scetool -i`: misma cabecera que el original (auth `1010000001000003`, app version `100.00`,
  ctrl flags y capability flags); cambian claves, hashes, tamaños y los dos campos de `p_memsz`/`p_filesz`.
- **Sin probar todavía en consola** (Evilnat 4.93 DEX). Si el autoload diera problemas al arrancar,
  usa `sin_autoload/MW3Eternal.sprx` o borra `autoload.txt`.

Firma usada (desde `Tool/MagicKey/engine/`; replica la cabecera del original, que MagicKey no reproduce):

```bat
scetool.exe --sce-type=SELF --compress-data=TRUE --key-revision=04 --self-auth-id=1010000001000003 ^
  --self-vendor-id=01000002 --self-type=APP --self-app-version=0100000000000000 --self-add-shdrs=TRUE ^
  --self-ctrl-flags=4000000000000000000000000000000000000000000000000000000000000002 ^
  --self-cap-flags=2A290400000000000600000000010000000000000000007B0000000100020000 ^
  --encrypt MW3Eternal.prx MW3Eternal.sprx
```

md5: `MW3Eternal.sprx` `17ffaf76` · `MW3Eternal.prx` `b57619bf` · `sin_autoload/MW3Eternal.sprx` `0f29870f` ·
`EBOOT.BIN` `cd40f3d7` (original).
