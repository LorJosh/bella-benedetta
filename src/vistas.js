// Plantillas compartidas: las usa build.mjs para escribir el HTML y tienda.js en el navegador.
export const crear = (T, FOTOS) => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const by = id => T.productos.find(p => p.id === id);
  const cop = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const precio = p => p.precio ? cop(p.precio) : 'Precio por confirmar';
  const [aa, mm, dd] = T.llegada ? T.llegada.split('-').map(Number) : [];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const fecha = T.llegada ? `${dd} de ${MESES[mm - 1]}` : '';
  const dias = () => { const h = new Date(); return T.llegada ? Math.round((new Date(aa, mm - 1, dd) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5) : 0; };
  const detalles = p => (p.detalles || [p.resumen]).map(d => d === '{llegada}' ? (dias() > 0 ? `Bajo pedido, llega el ${fecha}` : 'Bajo pedido') : d);
  // Textos con fecha: data-luego es lo que se muestra cuando la fecha ya pasó
  const vence = luego => dias() > 0 ? ` data-hasta="${T.llegada}" data-luego="${esc(luego)}"` : '';
  const icono = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = { cora: 'M12 20.500C5 15.500 2.500 12 2.500 8.500a4.700 4.700 0 0 1 9.500-1.500 4.700 4.700 0 0 1 9.500 1.500c0 3.500-2.500 7-9.500 12z', mas: 'M12 5v14M5 12h14', x: 'M5 5l14 14M19 5 5 19', ir: 'M5 12h14M13 6l6 6-6 6', pausa: 'M8 5v14M16 5v14', play: 'M7 4l13 8-13 8z' };
  // Foto adaptable. modo: 'lazy' (por defecto), 'ya' (prioritaria) o 'luego' (la activa tienda.js)
  const foto = (f, alt, sizes, modo = 'lazy', base = '') => {
    const { w, h, anchos } = FOTOS[f], u = a => `${base}img/${f}-${a}.webp`, set = anchos.map(a => `${u(a)} ${a}w`).join(', ');
    const s = `sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" decoding="async"`, src = u(anchos[Math.min(1, anchos.length - 1)]);
    if (modo === 'luego') return `<img data-src="${src}" data-srcset="${set}" ${s}>`;
    return `<img ${modo === 'ya' ? 'fetchpriority="high"' : 'loading="lazy"'} srcset="${set}" ${s} src="${src}">`;
  };
  const tarjeta = (p, ancha) => `<article class="card${ancha ? ' w2' : ''}" data-vt="c-${p.id}"><button class="ph" data-item="${p.id}"${!p.colores && p.fotos[1] ? ` data-otra="${p.fotos[1].archivo}"` : ''} aria-label="Ver ${esc(p.nombre)}">${foto(p.fotos[0].archivo, p.nombre, ancha ? '(max-width:900px) 92vw, 640px' : '(max-width:640px) 46vw, (max-width:900px) 31vw, 310px')}</button>${p.etiqueta ? `<span class="bd">${esc(p.etiqueta)}</span>` : ''}<button class="fv" data-fav="${p.id}" aria-pressed="false" aria-label="Guardar ${esc(p.nombre)} en favoritas">${icono(I.cora)}</button><h3>${esc(p.nombre)}</h3><p class="pr">${precio(p)}</p><button class="btn o qk" ${p.colores ? 'data-item' : 'data-add'}="${p.id}">${p.colores ? 'Elegir color' : 'Agregar'}<span class="vh"> ${esc(p.nombre)}</span></button></article>`;
  const fila = p => `<article class="row" data-vt="r-${p.id}">${foto(p.fotos[0].archivo, '', '72px')}<div>${p.etiqueta ? `<em>${esc(p.etiqueta)}</em>` : ''}<h3>${esc(p.nombre)}</h3><p>${esc(p.resumen)}</p><strong>${precio(p)}</strong></div><button class="plus" data-add="${p.id}" aria-label="Agregar ${esc(p.nombre)}">${icono(I.mas)}</button></article>`;
  const onorata = (cat = 'Todo', fav = []) => T.productos.filter(p => p.categoria && (cat === 'Todo' || cat === p.categoria || (cat === 'Favoritas' && fav.includes(p.id)))).map(p => tarjeta(p, cat === 'Todo' && p.ancha)).join('') || '<p class="none">Aún no tienes favoritas. Toca el corazón de una prenda para guardarla aquí.</p>';
  const estante = (uso = 'Todo') => T.productos.filter(p => !p.categoria && (uso === 'Todo' || T.ocasiones[uso].includes(p.id))).map(fila).join('');
  const chips = (l, dato, on) => l.map(c => `<button data-${dato}="${esc(c)}" aria-pressed="${c === on}">${esc(c)}</button>`).join('');
  const categorias = ['Todo', ...new Set(T.productos.map(p => p.categoria).filter(Boolean)), 'Favoritas'];
  const laminas = () => T.portada.map((l, i) => { const p = by(l.producto); return `<div class="sl s${i}${i ? '' : ' on'}"><svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${l.mancha}" d="M560-60C700-140 1300-160 1330 200s-120 560-420 520-250-240-330-380S430 20 560-60z"/><path fill="${l.detalle}" d="M-80 560c90-120 300-110 380 10s10 240-160 260S-170 690-80 560z"/><path fill="none" stroke="${l.detalle}" stroke-width="12" stroke-linecap="round" d="M60 70 190 30M66 112 250 56M110 146 226 110"/></svg><button data-item="${p.id}" aria-label="Ver ${esc(p.nombre)}"${i ? ' tabindex="-1"' : ''}>${foto(p.fotos[0].archivo, p.nombre, '(max-width:640px) 78vw, 470px', i ? 'luego' : 'ya')}</button></div>`; }).join('');
  const puntos = () => T.portada.map((l, i) => `<button class="dot" data-sl="${i}" aria-pressed="${!i}" aria-label="Prenda ${i + 1} de ${T.portada.length}"></button>`).join('');
  const cinta = () => { const l = [...T.anuncios]; if (dias() > 0) l.splice(2, 0, `Llega el ${fecha}`); return [0, 1].map(k => [0, 1].map(() => l.map(t => `<span${k ? ' aria-hidden="true"' : ''}>${esc(t)}</span>`).join('')).join('')).join(''); };
  const cerca = () => T.acercamientos.map(a => `<button data-item="${a.producto}">${foto(a.foto, '', '(max-width:1000px) 260px, 310px')}<strong>${esc(a.texto)}</strong><span>${esc(by(a.producto).nombre)}</span></button>`).join('');
  const kit = () => { const l = T.kit.productos.map(by); return `<div>${l.map(p => foto(p.fotos[0].archivo, '', '84px')).join('')}</div><div><h3>${esc(T.kit.nombre)}</h3><p>${esc(l.map(p => p.nombre).join(', ').replace(/, ([^,]*)$/, ' y $1'))}. Suman ${cop(l.reduce((a, p) => a + p.precio, 0))}.</p></div><button class="btn" data-kit>Agregar los ${l.length === 3 ? 'tres' : l.length}</button>`; };
  const lista = p => `<ul class="pts">${detalles(p).map(d => `<li${d.includes(fecha) && fecha ? vence('Bajo pedido') : ''}>${esc(d)}</li>`).join('')}</ul>`;
  const looks = () => T.looks.map((l, i) => `<article class="look"><button class="ph" data-item="${l.productos[0]}" aria-label="Ver ${esc(by(l.productos[0]).nombre)}">${foto(l.foto, '', '(max-width:640px) 92vw, 410px')}</button><h3>${esc(l.nombre)}</h3><p>${esc(l.texto)}</p><ul>${l.productos.map(by).map(p => `<li>${esc(p.nombre)} <span>${precio(p)}</span></li>`).join('')}</ul><button class="btn o" data-look="${i}">Agregar el look</button></article>`).join('');
  const oraciones = () => `<div class="ors" role="group" aria-label="Elige una oración">${T.oraciones.map((o, i) => `<button data-ora="${i}" aria-pressed="${!i}">${esc(o.titulo)}</button>`).join('')}</div><div class="ov">${T.oraciones.map((o, i) => `<article${i ? ' hidden' : ''}><h3>${esc(o.titulo)}</h3>${o.texto.map(t => `<p>${esc(t)}</p>`).join('')}<p class="hand">${esc(o.cita)}</p><button class="btn" data-copia="${i}">Copiar para compartir</button></article>`).join('')}</div>`;
  const naipes = (n = [0, 1, 2]) => n.map((k, i) => { const [t, c] = T.salmos.versos[k % T.salmos.versos.length]; return `<button class="np n${i}" data-np aria-expanded="false"><span class="in3"><span class="cara">${icono(I.cora)}<span class="vh">Voltear la tarjeta ${i + 1}</span></span><span class="cara dor" aria-hidden="true"><strong>${esc(t)}</strong><small>${esc(c)}</small></span></span></button>`; }).join('');
  const preguntas = () => T.preguntas.map(q => `<details><summary>${esc(q.p)}${icono(I.mas)}</summary><p${q.luego ? vence(q.luego) : ''}>${esc(q.luego && dias() <= 0 ? q.luego : q.r.replace('{fecha}', fecha))}</p></details>`).join('');
  return { looks, oraciones, naipes, preguntas, esc, by, cop, precio, fecha, dias, detalles, icono, I, foto, onorata, estante, chips, categorias, laminas, puntos, cinta, cerca, kit, lista };
};
