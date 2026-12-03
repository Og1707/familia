# Changelog

## 2026-12-03 — Recuperación y cierre de validación local

- Recuperado contexto desde fuentes, pruebas, documentación y resultados previos, sin reconstruir el proyecto.
- Corregidos título/grid y decoración de bienvenida a 320 px; ruleta limitada al contenedor y textos largos protegidos.
- Vinculada la respuesta de fotografía al contenedor original; una sesión posterior no recibe una fotografía tardía anterior.
- Corregida la expectativa de teclado del E2E, añadidas regresiones de fotografía y finalización de participantes restantes; comprobado almacenamiento de navegador vacío.
- Corregidas claves de fotografía de nuevas importaciones para primeros nombres iguales; identidad estable y filas existentes conservadas, con prueba sintética.
- Sustituidas referencias familiares de ADMIN_GUIDE por ejemplos genéricos.
- Ampliado AGENTS y creados TESTING, SESSION_HANDOFF y CHANGELOG; actualizado PROJECT_STATUS con auditoría y limitaciones.
- Validación final: 21 Vitest, 6 E2E, compilación correcta y auditoría npm sin vulnerabilidades.
- Base familiar inspeccionada solo en lectura: sigue en borrador sin importe ni parejas. Sin despliegues, cambios de dependencias o migraciones, commits, rotación de códigos ni carga de fotografías reales.

## Estado heredado

Frontend, API, esquema, CLI y workflows ya existían antes de esta sesión. La documentación previa registraba 20 pruebas Vitest y tres E2E aprobadas, con CP-020 pendiente. Son antecedentes; los resultados del apartado anterior fueron ejecutados de nuevo.

