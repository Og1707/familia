# API REST

Base: URL del Worker + `/api`. JSON de éxito `{ "data": ... }`; error `{ "error": { "message": "..." } }`. Todas las respuestas son no-store. Solicitudes con query string se rechazan: no hay selección arbitraria de personas.

| Método y ruta | Autorización | Respuesta |
|---|---|---|
| GET /health | pública | status ok tras comprobar DB |
| GET /participants | pública | ready, draw mínimo y participants (id/full_name/display_name), sin hashes |
| POST /auth/login | pública | body participantId y code; token, expiresAt, participant |
| POST /auth/logout | Bearer | loggedOut, sesión eliminada |
| GET /session | Bearer | participante y expiración |
| GET /draw/status | Bearer | revealed boolean, nunca pareja antes del giro |
| GET /draw/eligible | Bearer | personas distintas del usuario cuyos nombres no son receptores ya revelados |
| POST /draw/spin | Bearer | resultado propio; body ignorado; operación idempotente |
| GET /draw/result | Bearer | resultado previamente revelado |
| GET /draw/result/photo | Bearer | image/webp únicamente del resultado revelado; 404 si falta |

Resultado: id, full_name, display_name, photo_key, minimum_gift_amount, currency, revealed_at. photo_key no permite acceso directo: no hay directorio público de fotos.

`Authorization: Bearer TOKEN`. No poner tokens en URLs. POST login exige Content-Type application/json y cuerpo de hasta 2048 caracteres. Códigos HTTP: 200 éxito, 204 preflight, 400 formato/query inválido, 401 autenticación, 403 origen, 404 ruta/foto, 409 resultado no revelado, 413 tamaño, 415 tipo, 429 límite, 500 fallo interno sin datos sensibles.

CORS acepta exactamente ALLOWED_ORIGIN (scheme + host + puerto, sin ruta). OPTIONS admite Authorization y Content-Type. No se usan cookies ni Access-Control-Allow-Credentials.
