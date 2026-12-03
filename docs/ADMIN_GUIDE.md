# Administración privada

## Preparar personas

`Participantes.txt`: UTF-8, un nombre por línea. `npm run admin -- import Participantes.txt` crea IDs estables derivados de nombres, sin sobrescribir existentes. Para agregar, amplía el archivo y vuelve a importar antes de activar. Para cambiar un nombre usa `rename ID Nombre completo`; para retirar alguien, `deactivate ID`. Puedes obtener IDs con Wrangler en una consulta privada a participants. El catálogo queda congelado al activarse.

## Códigos

`npm run admin -- codes --confirm` genera 24 bytes aleatorios por persona, guarda hashes y crea un archivo privado `private/access-codes-FECHA.txt`. Entrégale a cada persona únicamente su línea por un medio privado. No imprimas ni publiques el archivo completo. Esta operación rota todos los códigos activos y revoca sesiones; si una operación remota falla, revisa y repite conscientemente. No usar PIN cortos ni introducir códigos manuales. En Windows, verifica que la carpeta privada sea accesible solo desde tu cuenta; el modo POSIX 0600 no sustituye ACL de Windows.

## Sorteo

1. `npm run admin -- new 2026` crea borrador sin importe.
2. `npm run admin -- list` muestra sus IDs, estados e importes, sin parejas.
3. `npm run admin -- amount ID IMPORTE` fija pesos colombianos enteros positivos.
4. `npm run admin -- initialize ID --confirm` genera y almacena todo atómicamente; no muestra parejas.
5. `npm run admin -- progress ID` muestra quién reveló, total y porcentaje, nunca receptores.

Para otra Navidad, `archive ID --confirm` conserva parejas y fechas, cierra acceso al sorteo anterior y permite modificar el catálogo antes de crear uno nuevo. No existe comando reset ni borrado de resultados. Los cambios posteriores de nombre afectan la presentación histórica del catálogo.

## Fotos

Carpeta privada `assets-private/participants/`, utiliza la clave privada `photo_key` del participante (por ejemplo, `persona-ejemplo.webp`). No introducir fotografías en frontend/public.

```sh
node scripts/photos.mjs ID_PARTICIPANTE ruta/foto.jpg
```

Valida JPEG/PNG/WebP/HEIF reconocido por sharp, máximo 20 MB y 40 millones de píxeles; rota según orientación, recorta a 480×600, convierte WebP y elimina metadatos. Reduce calidad progresivamente hasta un máximo de 45 KB. Si no cabe, rechaza y pide otra imagen. Guarda la versión optimizada localmente y en D1 privado. No hay fotografía hasta que el organizador la carga; se muestra inicial elegante.

## Operaciones remotas

Las mismas órdenes admiten `--remote --confirm-remote`. Configura CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_DATABASE_ID y CLOUDFLARE_API_TOKEN como variables de entorno privadas, nunca argumentos ni archivos públicos. El token requiere permisos D1 de la cuenta adecuada. Comprueba los identificadores antes de confirmar. No se ha probado este flujo contra una cuenta real en esta entrega.


Las nuevas importaciones usan el ID estable como nombre de archivo fotográfico. Los registros existentes conservan su photo_key; no renombrar sus archivos ni volver a importar con intención de sustituirlos.

