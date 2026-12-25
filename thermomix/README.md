# Alonso Miranda, vendedor de Thermomix

Página de ventas de la Thermomix TM7. Al bajar, la máquina se desarma en 3D y **cada pieza contesta un pretexto** del cliente. Después viene una calculadora honesta (si no conviene, lo dice) y un formulario que deja escrito el mensaje de WhatsApp.

## Verla en tu computadora

```
cd thermomix
npm run ver      # abre http://localhost:4180
npm test         # prueba las cuentas y los mensajes
```

No hay nada que instalar ni compilar: es HTML, CSS y JavaScript directo.

## Lo que tienes que cambiar

Todo está en `js/config.js`: tu número de WhatsApp, tu ciudad y el precio. Mientras el número esté vacío, WhatsApp abre y deja escoger a quién mandarle el mensaje.
Si cambia el precio, búscalo también en `index.html` (aparece escrito en los textos).

## Cómo está hecha

| Archivo | Qué hace |
| --- | --- |
| `index.html` | Los textos. Se lee completa aunque falle el 3D o JavaScript |
| `estilo.css` | Colores, letra y acomodo en celular y computadora |
| `js/maquina.js` | Las piezas de la TM7 y los ingredientes, modelados con código |
| `js/escena.js` | Cámara, luces y qué se mueve en cada etapa |
| `js/cuentas.js` | Las reglas: ahorro, meses, mensajes. No toca la página, por eso se puede probar sola |
| `js/app.js` | Une todo: formularios, colores al bajar y carga del 3D |
| `vendor/three.js` | Motor 3D Three.js 0.180 (MIT), empaquetado solo con lo que se usa desde `vendor/entrada.js` |

Rehacer el motor 3D, solo si algún día se actualiza:
`npm i three@0.180.0 esbuild && npx esbuild vendor/entrada.js --bundle --format=esm --minify --legal-comments=eof --outfile=vendor/three.js`

## Antes de anunciarla

- Confirmar con Thermomix México que un presentador puede tener página propia, usar la marca y pagar anuncios.
- Poner el número de WhatsApp.
- Agregar aviso de privacidad si algún día se guardan datos. Hoy no se guarda nada fuera del navegador de quien la visita.

## Créditos

Datos: páginas de Thermomix México, Vorwerk España y Thermomix Estados Unidos, consultadas el 25 de diciembre de 2026 (ligas al pie de la página). Letra: Sofia Sans (OFL). Fotos: Unsplash. Thermomix, TM7, Varoma y Cookidoo son marcas de Vorwerk; esta no es una página oficial.
