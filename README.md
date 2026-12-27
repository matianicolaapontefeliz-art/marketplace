# GROW Marketplace

La app de los clientes: buscar negocios, pedir, encargar y agendar. Se publica en `/marketplace/`, al lado de GROW (`/nova/`), que es la app de los negocios. Las dos usan el mismo servidor y la misma base de datos; cada una tiene su propia sesión, su propio `manifest.json` y su propio service worker.

## Publicar un cambio

1. Subir `VERSION` en `app.js` y en `sw.js` (tienen que ser iguales).
2. Unir a `main`. Quien tenga la app abierta verá «Hay una versión nueva · Actualizar».

## Qué se guarda en el aparato

- La sesión, el carrito, los favoritos y la dirección de entrega (`localStorage`).
- Una copia de los negocios y productos que cualquiera puede ver sin cuenta, con su hora, para mostrarlos sin conexión siempre con aviso. A la semana deja de usarse.
- Pedidos, citas y encargos no se guardan nunca.

## Archivos

- `app.js`, `estilo.css`, `index.html`: la app. `sw.js`: página sin conexión, fotos y avisos.
- `img/qr.svg` e `img/iphone-*.svg`: salen de `prueba/guia-mk.mjs`. Los iconos, de `prueba/iconos-mk.cjs`. Los créditos de las fotos están en `img/CREDITOS.txt`.
- Los accesos `127.0.0.1` son solo para probar en la computadora.
