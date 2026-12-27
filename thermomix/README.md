# Alonso Miranda, vendedor de Thermomix

Página de ventas de la Thermomix TM7. Al bajar corre una película de una sola toma: la máquina se abre pieza por pieza frente a un muro bugambilia mientras pasa el día, y **cada pieza contesta un pretexto** del cliente. Después viene una calculadora honesta (si no conviene, lo dice) y un formulario que deja escrito el mensaje de WhatsApp.

## Verla en tu computadora

```
cd thermomix
npm run ver      # abre http://localhost:4180
npm test         # prueba las cuentas, los mensajes y que no falte ningún cuadro
```

No hay nada que instalar ni compilar: es HTML, CSS y JavaScript directo.

## Lo que tienes que cambiar

Todo está en `js/config.js`: tu número de WhatsApp, tu ciudad y el precio. Mientras el número esté vacío, WhatsApp abre y deja escoger a quién mandarle el mensaje.
Si cambia el precio, búscalo también en `index.html` (aparece escrito en los textos).

## Cómo está hecha

| Archivo | Qué hace |
| --- | --- |
| `index.html` | Los textos. Se lee completa aunque falle la película o JavaScript |
| `estilo.css` | Colores, letra y acomodo en celular y computadora |
| `js/cuentas.js` | Las reglas: ahorro, meses, mensajes. No toca la página, por eso se puede probar sola |
| `js/app.js` | Une todo: formularios, en qué pretexto vas y carga de la película |
| `js/pelicula.js`, `js/motor.js`, `js/obrero.js` | La película: qué cuadro toca, cómo se dibuja, y el hilo aparte donde corre para que el dedo nunca espere. Si el navegador no puede, corre en la página |
| `pelicula/` | 8 fotos grandes y los cuadros de movimiento en tiras de 4, en versión de computadora (`grande`) y de celular (`chica`) |
| `estudio/` | El set de Blender con el que se hizo la película. No se sube al sitio |

El celular solo baja su versión. Con ahorro de datos o movimiento reducido, solo se bajan las fotos fijas.

## Rehacer la película

Solo hace falta si quieres cambiar la luz, el color del muro o el movimiento. Tarda cerca de 75 minutos en una computadora de 4 núcleos sin tarjeta gráfica.

```
cd estudio
python3.13 -m venv env && env/bin/pip install bpy==5.3.1 pillow
env/bin/python pelicula.py prueba 480 300 12 0 1 2 3 4 5 6 7   # borrador rápido en out/
env/bin/python rueda.py                                        # la buena; si se corta, retoma
env/bin/python revela.py                                       # la pasa a webp en dos tamaños
```

Los cuadros sin comprimir se quedan en `estudio/foto` y `estudio/cuadro`, que no se suben al repositorio. La luz, la cámara y las piezas de cada escena están en la lista `E` de `pelicula.py`.

## Antes de anunciarla

- Confirmar con Thermomix México que un presentador puede tener página propia, usar la marca y pagar anuncios.
- Poner el número de WhatsApp.
- Agregar aviso de privacidad si algún día se guardan datos. Hoy no se guarda nada fuera del navegador de quien la visita.

## Créditos

Datos: páginas de Thermomix México, Vorwerk España y Thermomix Estados Unidos, consultadas el 25 de diciembre de 2026 (ligas al pie de la página). Letra: Archivo (OFL). Fotos de comida: Unsplash. La máquina es una recreación propia en 3D. Thermomix, TM7, Varoma y Cookidoo son marcas de Vorwerk; esta no es una página oficial.

## Cómo está en el servidor

Corre en Coolify, en su propio proyecto y contenedor, aparte de cualquier otra cosa. `Dockerfile` arma el sitio y
`servidor/nginx.conf` dice cómo se entrega: qué guarda el celular, compresión y seguridad. Coolify lee esta rama de GitHub,
pero no se actualiza solo: después de subir un cambio, hay que presionar **Redeploy** en la aplicación.

Mientras no haya permiso de Thermomix para usar la marca, el sitio le pide a Google que no lo muestre (`X-Robots-Tag` en `nginx.conf`).
