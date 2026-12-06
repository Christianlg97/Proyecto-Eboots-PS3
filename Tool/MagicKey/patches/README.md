# 🩹 Parches de MagicKey

Ejecuta **[9] Parchear** o `MagicKey.cmd 9`. Necesita **Node.js y Git en PATH**; las demás opciones conservan sus dependencias anteriores.

| Carpeta | Destino |
|---|---|
| `EBOOT/` | Parches para EBOOT, sobre su ELF descifrado |
| `SPRX/` | Parches para módulos SPRX, sobre su PRX descifrado |

La operación lee los `.BIN`, `.sprx`, `.ELF` y `.prx` de las carpetas habituales de `input/`. Si encuentra el firmado y su editable, **da prioridad al editable**, igual que [2]. Trabaja con copias en `%TEMP%`, descifra lo necesario con MagicKey, comprueba los hashes del parche, genera el ejecutable y vuelve a firmarlo. Copia las salidas a `output/{DEX,CEX,HEN}/{EBOOT,SPRX}/` después de que **todos** los parches y firmas hayan superado la verificación. Conserva los archivos de `input/`.

Los archivos sin parche compatible conservan su ELF/PRX y se firman para las tres plataformas. Si un archivo lleva el nombre previsto por un parche pero tiene una revisión desconocida, se detiene la pasada. También rechaza entradas de distintas plataformas que producirían una salida del mismo nombre. Ante un error previo a la copia final, conserva las salidas anteriores: no deben confundirse con una pasada nueva.

## 🎮 MW3 Eternal 1.8 incluido

Ya están instalados:

```text
patches/
├── EBOOT/.gitkeep
└── SPRX/
    ├── estabilidad-1.8.patch
    └── estabilidad-1.8.json
```

El `.patch` está sincronizado con `Release/xXKinkModZXx/estabilidad-1.8.patch` y `Tool/MW3_Eternal/estabilidad-1.8.patch` (SHA-256 del diff: `1663e9894628727c97de312249d52f918488e4467e7c4f2e7f0ed75315cca96d`). Modifica **código JavaScript**, por lo que también se incluyen la receta `.json` y las fuentes de partida en `engine/patch-sources/mw3-eternal/`. No basta con copiar un diff de fuentes sobre un PRX. Las ediciones posteriores necesitan volver a validar fuentes, límites y hashes de la receta.

1. Copia `MW3Eternal.sprx` de la base Eternal o de la entrega **1.7** a `input/SPRX/DEX/` (también se admiten CEX y HEN).
2. Si quieres generar los EBOOT de las tres plataformas, copia además el EBOOT a `input/Eboot/DEX/`.
3. Ejecuta **[9] Parchear**. El parche **solo modifica el SPRX**. El contenido ELF del EBOOT se conserva y se convierte su firma.
4. Recoge los `.BIN` y `.sprx` de `output/`. Los SPRX quedan retail `0004` en las tres plataformas; EBOOT DEX queda `8000` y CEX/HEN `0004`.

Se admiten el PRX original, la revisión exacta 1.7 de esta entrega, la primera instantánea 1.8 integrada en MagicKey y el resultado actualizado ya parcheado. Para actualizar una revisión reconocida, reconstruye la 1.8 desde el SPRX original de `COD_Mw3/Base 1 (Eternal)/SPRX/`, comprobando también su SHA-256. No descarta modificaciones desconocidas: las revisiones incompatibles se rechazan. La comprobación de contenido funciona aunque se haya cambiado el nombre del archivo. El PRX final debe tener SHA-256 `c7e62628732bc2755e501e93e2fec0f68e5281af1910f899a8691d1f2b9d335e`.

La 1.8 elimina el autoload, mantiene los perfiles manuales de 1.004 bytes con copia anterior y recuperación, corrige la instrucción de «Sin sacudida al recibir», protege accesos a dvars y limita los nombres. **La prueba en consola PS3 sigue pendiente.**

### 😄 Nombres revisados

Hay **253 nombres distintos**: 52 del equipo y 201 del diccionario. Todos llevan guion y 73 incorporan números. Se mantienen las referencias personales y el autor `XxKnario97xX`. Se comprueban los **15 caracteres máximos** del nombre, los **4 de la insignia**, los caracteres admitidos y la ausencia de duplicados sin distinguir mayúsculas. Los 201 nombres caben completos en sus huecos reales del PRX; no se recortan para encajarlos.

| Ejemplo | Caracteres |
|---|---:|
| `Gofio-9000` | 10 |
| `Croqueta-360` | 12 |
| `Manco-4K` | 8 |
| `Gato-AltF4` | 10 |
| `Pantalla-0FPS` | 13 |
| `Croissant-Pollo` | 15 |
| `Oreo-Dorayaki11` | 15 |

Se verifican **2.464 configuraciones de nombre e insignia**, incluidos los adornos. Cuando un adorno superaría los 15 caracteres, el generador usa el nombre completo sin adorno.

## 🧩 Añadir otro parche de fuentes

Coloca `<nombre>.patch` junto a `<nombre>.json` en la carpeta de su destino. La receta debe usar `format: "MagicKey-source-v1"`, `kind: "EBOOT"` o `"SPRX"`, un `name`, `targetNames` (nombres sin extensión), `inputSha256` (lista de hashes del ELF/PRX aceptados) y `outputSha256` (hash esperado tras parchear). No son hashes del SELF firmado: su cifrado no es determinista.

`source` identifica una carpeta en `engine/patch-sources/` con las fuentes originales completas y `entry` su script `.js`. MagicKey copia esas fuentes a `%TEMP%`, comprueba y aplica el diff con `git apply`, y ejecuta el script con Node pasando **entrada descifrada y salida descifrada** como sus dos argumentos. El generador debe rechazar una entrada incompatible. Los parches se recorren por nombre dentro de cada destino; si se encadenan, los hashes deben corresponder al resultado anterior.

Opcionalmente, `baseFile` indica un binario firmado relativo a la raíz de MagicKey y `baseSha256` el hash de su ELF/PRX. Esto permite reconstruir revisiones expresamente reconocidas desde una base del proyecto, como la actualización 1.7 → 1.8. No se aplica a archivos con hashes desconocidos.

Las fuentes recuperadas (`patch_mw3_v6.js`, `texts.js` y `prx.js`) se guardan en el repositorio para no depender de scratchpads. La prueba automática reproduce la cadena real de descifrado, parcheo, firma y verificación, siempre fuera de la carpeta compartida:

```powershell
node --test Tool/MagicKey/tests/patching.test.js
```
