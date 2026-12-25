# Casa Conocida

Portal inmobiliario para asesores que trabajan por su cuenta, sin franquicia.

Por ahora esto es un **prototipo**: una simulación que se puede usar, hecha para enseñarla a asesores
reales antes de gastar en el sistema definitivo. No tiene servidor ni cuentas de usuario.

## La idea en cuatro reglas

1. **El asesor gana algo desde el primer día.** Tiene su propia página para mandar por WhatsApp, aunque el portal todavía no tenga visitas.
2. **Los anuncios vencen.** Si el asesor no confirma en 15 días, la propiedad sale del portal.
3. **El contacto es del asesor.** No se revende ni se reparte.
4. **Los colegas comparten con la comisión acordada desde antes.**

## Cómo verlo en tu computadora

Necesitas Python 3 (para abrirlo) y Node 20 o más nuevo (solo para las pruebas). No hay nada que instalar.

```bash
cd prototipo
npm run ver     # abre http://localhost:4173 en el navegador
npm test        # corre las pruebas de las reglas
```

No funciona con doble clic en `index.html`: los navegadores no dejan cargar módulos ni datos desde un archivo suelto.

## Qué hay en cada archivo

| Archivo | Para qué sirve |
|---|---|
| `prototipo/js/modelo.js` | Las reglas del negocio. No sabe nada de pantallas y es lo que cubren las pruebas. |
| `prototipo/js/datos.js` | Los asesores y propiedades inventados. |
| `prototipo/js/vistas.js` | El contenido de cada pantalla. |
| `prototipo/js/app.js` | Escucha los clics, aplica las reglas y vuelve a dibujar. |
| `prototipo/js/mapa.js` | El mapa, sin librerías externas. |
| `prototipo/js/dibujos.js` | Retratos, fachadas e iconos. |
| `prototipo/js/html.js` | Plantillas que escapan todo lo que escribe la gente, para que nadie inyecte código. |

## Lo que este prototipo no es

El sistema real se escribe aparte, con servidor y base de datos. De aquí se aprovechan las reglas de
`modelo.js` y el diseño. Lo que falta para el sistema real: cuentas de usuario, base de datos con permisos por
asesor, fotos en un servidor, páginas que Google pueda leer, avisos por WhatsApp o correo y cobro.

## Pendiente de confirmar

- Que asesores reales lo quieran, y cuánto pagarían.
- El nombre en el IMPI. Los dominios `.com` y `.mx` aparecían libres el 25 de diciembre de 2026.
- El texto vigente de la ley que regula a los agentes inmobiliarios en Querétaro.
- El aviso de privacidad.

## Créditos

- Fotos: [Unsplash](https://unsplash.com/license). No son casas de Querétaro.
- Calles y zonas: © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright), licencia ODbL. `datos/mapa.json` es una versión simplificada.
- Ilustraciones: propias.

## Otro proyecto en este repositorio

[`thermomix/`](thermomix/) es la página de ventas de Alonso Miranda para la Thermomix TM7. No comparte código con el portal; conviene pasarla a su propio repositorio antes de publicarla.
