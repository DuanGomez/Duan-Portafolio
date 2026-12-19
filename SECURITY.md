# Política de seguridad

## Versiones soportadas

Solo la rama `main` (lo que está publicado en duangomez.pages.dev) recibe correcciones.

## Reportar una vulnerabilidad

No abras un issue público. Escribe a **duangomez8@gmail.com** con el asunto `[seguridad] duan-room` y:

- qué encontraste y dónde,
- cómo reproducirlo,
- el impacto que crees que tiene.

Respondo en un máximo de 72 horas y te aviso cuando esté corregido. Si quieres, te doy crédito en el changelog.

## Medidas que ya tiene el proyecto

- **Sitio estático, sin backend ni formularios**: no se guardan datos de visitantes.
- **Cabeceras** (`public/_headers`): CSP estricta sin `unsafe-eval` ni scripts de terceros, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy` que apaga cámara, micrófono y ubicación.
- **Enlaces externos** siempre con `rel="noopener noreferrer"` (`LinkButton`).
- **Sin HTML inyectado**: React escapa todo el texto; el proyecto no usa `dangerouslySetInnerHTML` y la terminal trabaja con segmentos de texto, no con HTML.
- **Dependencias**: versiones exactas (`-E`), `npm audit` en CI y Dependabot semanal.
- **Secretos**: ninguno en el código. El deploy usa secretos de GitHub (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).
