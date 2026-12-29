# Bella Benedetta

Tienda web de ropa y papelería devocional. La clienta arma su pedido y lo envía por WhatsApp. No hay pagos en línea ni base de datos: el pedido se guarda solo en el navegador de cada persona.

**Sitio:** https://lorjosh.github.io/bella-benedetta/

## Cambiar precios, textos o productos

Casi todo está en [`tienda.json`](tienda.json):

| Campo | Para qué sirve |
|---|---|
| `productos[].precio` | Entero sin puntos (`89000`). Con `null` muestra "Precio por confirmar". |
| `whatsapp` | Indicativo y celular, solo números. Con el número, el pedido llega ya escrito al chat. |
| `llegada` | Fecha `AAAA-MM-DD`. Alimenta la cuenta regresiva, que se oculta sola al pasar. Déjala vacía si no aplica. |
| `borrador` | `true` muestra el aviso y pide a Google que no indexe. Cámbialo a `false` al lanzar. |
| `url` | Dirección del sitio. Cámbiala si usas dominio propio. |
| `looks`, `oraciones`, `salmos`, `preguntas` | Contenido de esas secciones. |
| `legal` | Razón social, NIT, dirección, teléfono y correo. Aparecen en el pie de página al llenarlos. |
| `seguidores` | Cifra de Instagram. Actualízala de vez en cuando o déjala vacía. |
| `anuncios`, `portada`, `ocasiones`, `kit`, `colores`, `seo` | Textos de la cinta, prendas de portada, filtros, paquete, paleta y datos para buscadores. |

Las fotos van en `fotos/` como `.jpg`, idealmente de 1200 px de ancho o más. El nombre del archivo es el que se usa en `tienda.json`.

Los títulos de cada sección están en `src/plantilla.html`.

## Generar el sitio

```sh
npm install
npm run build
```

El resultado queda en `docs/`, que es la carpeta que publica GitHub Pages. No edites `docs/` a mano: se reescribe en cada generación. Si un precio, una foto o un producto no cuadra, el comando se detiene y dice qué corregir.

Vuelve a generar cuando pase la fecha de llegada, para actualizar las páginas de producto.

## Estructura

- `tienda.json`: datos de la tienda
- `fotos/`: fotos originales
- `src/`: plantilla, estilos y código
- `build.mjs`: genera páginas, fotos WebP en varios tamaños, datos para buscadores y mapa del sitio
- `docs/`: sitio listo para publicar
