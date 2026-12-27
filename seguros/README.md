# Letra Grande (ejemplo)

Página de venta de seguros de auto. Es un **ejemplo**: la marca es inventada y no vende nada.

La idea: la queja número uno ante la CONDUSEF es que no pagan. Por eso la página enseña primero lo que el seguro **no** cubre.

- `index.html`: la página de venta.
- `investigacion.html`: leyes, quejas, competencia, fuentes y lo que quedó sin confirmar.
- `js/config.js`: lo único que hay que llenar (nombre, cédula, WhatsApp). Lo vacío sale como "Por llenar".
- `js/cuentas.js`: cuentas y reglas del formulario, sin pantalla. `js/app.js`: lo que se mueve.

```bash
npm run ver   # http://localhost:4190
npm test
```

Antes de usarla de verdad: cédula vigente de la CNSF, permiso escrito de cada aseguradora para usar su
nombre, revisión de un abogado, y quitar `noindex` y el letrero de ejemplo de `index.html`.
