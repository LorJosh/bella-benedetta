// Genera el sitio estático en docs/ a partir de tienda.json, src/ y fotos/.
import { readFileSync as leer, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { crear } from './src/vistas.js';
const R = dirname(fileURLToPath(import.meta.url)), VISTA = process.argv.includes('--vista'), WEB = !VISTA, OUT = join(R, VISTA ? 'vista' : 'docs');
const T = JSON.parse(leer(join(R, 'tienda.json'), 'utf8'));
const txt = f => leer(join(R, f), 'utf8'), poner = (f, c) => { mkdirSync(dirname(join(OUT, f)), { recursive: true }); writeFileSync(join(OUT, f), c); };

// Revisión de la configuración: es mejor fallar aquí que en la página
const fallas = [], ids = new Set();
const debe = (ok, m) => { if (!ok) fallas.push(m); };
for (const p of T.productos) {
  debe(/^[a-z0-9-]+$/.test(p.id) && !ids.has(p.id), `id inválido o repetido: ${p.id}`); ids.add(p.id);
  debe(p.precio === null || (Number.isInteger(p.precio) && p.precio > 0), `precio de ${p.id}: usa un entero sin puntos, o null`);
  for (const f of p.fotos) debe(existsSync(join(R, 'fotos', f.archivo + '.jpg')), `falta la foto ${f.archivo}.jpg`);
}
for (const id of [...T.productos.flatMap(p => p.combina || []), ...T.portada.map(l => l.producto), ...T.acercamientos.map(a => a.producto), ...T.kit.productos, ...T.looks.flatMap(l => l.productos), T.salmos.producto, ...Object.values(T.ocasiones).flat()]) debe(ids.has(id), `producto desconocido: ${id}`);
for (const id of T.kit.productos) debe(T.productos.find(p => p.id === id)?.precio, `el kit necesita precio en ${id}`);
debe(T.whatsapp === '' || /^\d{10,15}$/.test(T.whatsapp), 'whatsapp: solo números con indicativo, por ejemplo 57 y el celular');
debe(T.llegada === '' || /^\d{4}-\d\d-\d\d$/.test(T.llegada), 'llegada: usa AAAA-MM-DD o déjala vacía');
debe(/^https:\/\/.+\/$/.test(T.url), 'url: debe empezar por https:// y terminar en /');
if (fallas.length) { console.error('Revisa tienda.json:\n- ' + fallas.join('\n- ')); process.exit(1); }

rmSync(OUT, { recursive: true, force: true }); mkdirSync(join(OUT, 'img'), { recursive: true });
// Fotos en WebP y varios anchos, sin ampliar las pequeñas
let FOTOS = {};
await Promise.all(readdirSync(join(R, 'fotos')).filter(f => f.endsWith('.jpg') && f !== 'compartir.jpg').map(async f => {
  const n = f.slice(0, -4), s = sharp(join(R, 'fotos', f)), { width: w, height: h } = await s.metadata();
  const anchos = [...new Set([160, 320, 480, 800, 1200].filter(a => a < w).concat(Math.min(w, 1600)))];
  FOTOS[n] = { w, h, anchos };
  await Promise.all(anchos.map(a => s.clone().resize(a).webp({ quality: 80, effort: 6 }).toFile(join(OUT, 'img', `${n}-${a}.webp`))));
}));
FOTOS = Object.fromEntries(Object.entries(FOTOS).sort(([a], [b]) => a < b ? -1 : 1));
const V = crear(T, FOTOS), { esc } = V;
// Tipografías propias, sin llamadas a terceros
const LETRAS = [['Gloock', 400, '@fontsource/gloock/files/gloock-latin-400-normal.woff2'], ['Caveat', 700, '@fontsource/caveat/files/caveat-latin-700-normal.woff2'], ['Urbanist Variable', '100 900', '@fontsource-variable/urbanist/files/urbanist-latin-wght-normal.woff2']];
mkdirSync(join(OUT, 'letras'));
const caras = LETRAS.map(([n, w, f]) => { const a = f.split('/').pop(); copyFileSync(join(R, 'node_modules', f), join(OUT, 'letras', a)); return `@font-face{font-family:"${n}";font-weight:${w};font-display:swap;src:url(letras/${a}) format("woff2")}`; }).join('\n');
const css = `${caras}\n:root{${Object.entries(T.colores).map(([k, v]) => `--${k}:${v}`).join(';')}}\n${T.portada.map((l, i) => `.s${i}{background:${l.fondo}}`).join('')}\n${txt('src/estilos.css')}`;
const datos = `export const WEB=${WEB};\nexport const T=${JSON.stringify(T)};\nexport const FOTOS=${JSON.stringify(FOTOS)};\n`;
const ver = createHash('sha256').update(css + datos + txt('src/tienda.js') + txt('src/vistas.js')).digest('hex').slice(0, 8);
poner('estilos.css', css); poner('datos.js', datos); poner('vistas.js', txt('src/vistas.js')); poner('fecha.js', txt('src/fecha.js'));
poner('tienda.js', txt('src/tienda.js').replace("'./datos.js'", `'./datos.js?v=${ver}'`).replace("'./vistas.js'", `'./vistas.js?v=${ver}'`).replace("'./fecha.js'", `'./fecha.js?v=${ver}'`));

// Íconos
const trazo = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const icono = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${T.colores.morado}"/><path fill="${T.colores.naranja}" d="M32 50C18 40 12 33 12 25a10 10 0 0 1 20-3 10 10 0 0 1 20 3c0 8-6 15-20 25z"/></svg>`;
if (WEB) {
  poner('icono.svg', icono); await sharp(Buffer.from(icono)).resize(180).flatten({ background: T.colores.morado }).png().toFile(join(OUT, 'icono-180.png'));
  copyFileSync(join(R, 'fotos/compartir.jpg'), join(OUT, 'compartir.jpg'));
  for (const p of T.productos) { const f = join(R, 'fotos', p.fotos[0].archivo + '.jpg'), { width } = await sharp(f).metadata(); await sharp(f).resize(Math.min(width, 800), null).jpeg({ quality: 82 }).toFile(join(OUT, 'img', `${p.id}-compartir.jpg`)); }
}
const CSP = "default-src 'none';script-src 'self';style-src 'self';img-src 'self';font-src 'self';connect-src 'self';base-uri 'none';form-action 'none'";
const cabeza = ({ titulo, descripcion, ruta = '', base = '', img = 'compartir.jpg', ld, js = true, fecha = false, indexar = !T.borrador }) => `<!DOCTYPE html>
<html lang="es-CO"><head><meta charset="utf-8">
<title>${esc(VISTA ? T.nombre : titulo)}</title>
${VISTA ? '<meta name="claude:search" content="Tienda de ropa en línea de Bella Benedetta: colección Onorata bajo pedido y catálogo con precios en pesos colombianos. Se filtran y buscan prendas, se guardan favoritas, se arma un pedido y se lleva al chat de WhatsApp. Portada animada en morado, naranja, rosa y turquesa. Catálogo, ecommerce.">\n' : ''}<meta name="viewport" content="width=device-width,initial-scale=1">
${WEB ? `<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="description" content="${esc(descripcion)}">
<meta name="robots" content="${indexar ? 'index,follow,max-image-preview:large' : 'noindex'}">
<link rel="canonical" href="${T.url}${ruta}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_CO"><meta property="og:site_name" content="${esc(T.nombre)}">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descripcion)}"><meta property="og:url" content="${T.url}${ruta}"><meta property="og:image" content="${T.url}${img}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}icono.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${base}icono-180.png">
` : ''}<meta name="theme-color" content="${T.colores.morado}">
<link rel="preload" href="${base}letras/gloock-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${base}letras/urbanist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}estilos.css?v=${ver}">
${js ? `<link rel="modulepreload" href="${base}vistas.js?v=${ver}"><link rel="modulepreload" href="${base}datos.js?v=${ver}"><script type="module" src="${base}tienda.js?v=${ver}"></script>\n` : ''}${fecha ? `<script type="module" src="${base}fecha.js?v=${ver}"></script>\n` : ''}${WEB && ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n` : ''}</head><body>`;
const oferta = p => ({ '@type': 'Product', name: p.nombre, description: V.detalles(p).join('. '), image: `${T.url}img/${p.id}-compartir.jpg`, url: `${T.url}p/${p.id}/`, brand: { '@type': 'Brand', name: T.nombre }, offers: { '@type': 'Offer', price: p.precio, priceCurrency: 'COP', url: `${T.url}p/${p.id}/` } });

// Página principal
const cat = (c, f) => `<button data-cat="${c}">${V.foto(f, '', '(max-width:640px) 46vw, 310px')}<span>${c}</span></button>`;
const porCat = V.categorias.slice(1, -1).map(c => cat(c, (T.productos.find(p => p.categoria === c && p.id !== T.portada[0].producto) || T.productos.find(p => p.categoria === c)).fotos[0].archivo)).join('');
const huecos = {
  aviso: T.borrador ? `<p class="draft">${esc(T.avisoBorrador)}</p>` : '', nombre: esc(T.nombre), cinta: V.cinta(), laminas: V.laminas(), puntos: V.puntos(),
  llegada: V.dias() > 0 ? `<section class="eta" id="eta" aria-label="Fecha de llegada"><b id="days">Llega pronto</b><p>Pide ahora y recibe tus prendas Onorata el ${V.fecha}. Vienen en talla única.</p><a class="btn" href="#onorata">Hacer mi pedido</a></section>` : '',
  cats: porCat + `<button class="pap" data-go="catalogo">${T.productos.filter(p => !p.categoria).slice(0, 4).map(p => V.foto(p.fotos[0].archivo, '', '110px')).join('')}<span>Y más</span></button>`,
  chips: V.chips(V.categorias, 'cat', 'Todo'), grid: V.onorata(), cerca: V.cerca(), looks: V.looks(), oraciones: V.oraciones(), naipes: V.naipes(), preguntas: V.preguntas(), version: esc(T.salmos.version), salprod: T.salmos.producto,
  seguidores: T.seguidores ? ` En Instagram ya nos siguen ${esc(T.seguidores).replace(' ', '&nbsp;')} personas.` : '',
  legal: Object.values(T.legal).some(Boolean) ? `<p class="legal">${[T.legal.razonSocial, T.legal.nit && 'NIT ' + T.legal.nit, T.legal.direccion, T.legal.telefono, T.legal.correo].filter(Boolean).map(esc).join(' · ')}</p>` : '', usos: V.chips(['Todo', ...Object.keys(T.ocasiones)], 'use', 'Todo'), list: V.estante(), kit: V.kit(),
  verso: esc(T.versiculo.texto), cita: esc(T.versiculo.cita), jeral: V.foto('jeraldine', 'Jeraldine Shilatrah', '200px'), canal: esc(T.comunidad.canal), oracion: esc(T.comunidad.oracion), chat: esc(T.chat),
  redes: Object.entries(T.redes).map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(''),
  'i-menu': trazo('<path d="M3 6h18M3 12h18M3 18h12"/>'), 'i-buscar': trazo('<circle cx="11" cy="11" r="7"/><path d="m16.500 16.500 5 5"/>'), 'i-bolsa': trazo('<path d="M5 8h14l1 13H4zM8.500 8a3.500 3.500 0 0 1 7 0"/>'), 'i-pausa': V.icono(V.I.pausa), 'i-x': V.icono(V.I.x),
  'i-wa': trazo('<path d="M3 21l1.700-5A9 9 0 1 1 8 19.500zM9 8.500c0 3.500 3 6.500 6.500 6.500l1-2-2.500-1-1 1c-1-.5-1.800-1.300-2.300-2.300l1-1L10.500 7.500z"/>'),
};
const cuerpo = txt('src/plantilla.html').replace(/\{\{([\w-]+)\}\}/g, (m, k) => { if (!(k in huecos)) throw Error('Falta ' + m); return huecos[k]; });
const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': T.url + '#marca', name: T.nombre, url: T.url, logo: T.url + 'icono-180.png', sameAs: Object.values(T.redes) }, { '@type': 'WebSite', name: T.nombre, url: T.url, inLanguage: 'es-CO', publisher: { '@id': T.url + '#marca' } }, ...T.productos.filter(p => p.precio).map(oferta)] };
poner('index.html', `${cabeza({ ...T.seo, ld })}\n${cuerpo}</body></html>\n`);

// Una página por producto: su enlace muestra la foto al compartirlo en WhatsApp
if (WEB) {
  for (const p of T.productos) {
    const b = '../../', de = `${V.detalles(p).join('. ')}. ${p.precio ? V.precio(p) + '. ' : ''}Pide por WhatsApp.`;
    poner(`p/${p.id}/index.html`, `${cabeza({ titulo: `${p.nombre} | ${T.nombre}`, descripcion: de, ruta: `p/${p.id}/`, base: b, img: `img/${p.id}-compartir.jpg`, js: false, fecha: true, ld: p.precio && { '@context': 'https://schema.org', ...oferta(p) } })}
<header class="s"><a class="logo" href="${b}">${esc(T.nombre)}</a><a class="btn o" href="${b}">Ver la tienda</a></header>
<main class="sola"><div class="zs${FOTOS[p.fotos[0].archivo].w < 200 ? ' mini' : ''}">${V.foto(p.fotos[0].archivo, p.nombre, '(max-width:760px) 92vw, 520px', 'ya', b)}</div><div><h1>${esc(p.nombre)}</h1><p class="pr">${V.precio(p)}</p>${V.lista(p)}<a class="btn" href="${b}#ver-${p.id}">${p.colores ? 'Elegir color y pedir' : 'Pedir'}</a></div></main></body></html>\n`);
  }
  poner('404.html', `${cabeza({ titulo: `Página no encontrada | ${T.nombre}`, descripcion: 'Esta página no existe.', base: new URL(T.url).pathname, js: false, indexar: false })}<main class="nada"><h1>No encontramos esta página</h1><p>Puede que el producto ya no esté.</p><a class="btn" href="${T.url}">Ir a la tienda</a></main></body></html>\n`);
  poner('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...T.productos.map(p => `p/${p.id}/`)].map(r => `<url><loc>${T.url}${r}</loc></url>`).join('\n')}\n</urlset>\n`);
  poner('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${T.url}sitemap.xml\n`); poner('.nojekyll', '');
}
console.log(`${VISTA ? 'vista' : 'docs'}: ${T.productos.length} productos, versión ${ver}${T.borrador ? ', borrador (noindex)' : ''}`);
