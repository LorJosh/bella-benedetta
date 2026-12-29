import { T, FOTOS, WEB } from './datos.js?v=6125018f';
import { crear } from './vistas.js?v=6125018f';
import './fecha.js?v=6125018f';
const V = crear(T, FOTOS), { esc, by, cop, precio, icono, I, foto } = V;
const $ = i => document.getElementById(i), $$ = s => document.querySelectorAll(s);
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'bb-pedido', WA = T.whatsapp;
let S = { cart: {}, name: '', city: '', fav: [], gift: false, note: '' }, cat = 'Todo', uso = 'Todo';
const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* modo privado */ } };
// Lo guardado en el navegador se valida antes de usarlo: solo productos, colores y cantidades que existen.
const limpiar = o => {
  const t = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', cart = {};
  for (const [k, q] of Object.entries(o.cart || {})) {
    const [id, c] = k.split('|'), p = by(id);
    if (p && Number.isInteger(q) && q > 0 && (p.colores ? p.fotos.some(f => f.texto === c) : c === undefined)) cart[k] = Math.min(q, p.maximo || 99);
  }
  return { cart, name: t(o.name, 80), city: t(o.city, 80), note: t(o.note, 160), gift: o.gift === true, fav: Array.isArray(o.fav) ? o.fav.filter(by) : [] };
};
const vt = () => { if (document.startViewTransition) $$('[data-vt]').forEach(e => { e.style.viewTransitionName = e.dataset.vt; }); };
const cambiar = f => { if (document.startViewTransition && !calma) { vt(); document.startViewTransition(() => { f(); vt(); }).finished.finally(() => $$('[data-vt]').forEach(e => { e.style.viewTransitionName = ''; })); } else f(); };

// Fecha de llegada
const d = V.dias();
if ($('eta')) { if (d > 0) $('days').textContent = d === 1 ? 'Falta 1 día' : `Faltan ${d} días`; else $('eta').remove(); }
if (d <= 0) document.querySelector('.tick div').innerHTML = V.cinta();

// Portada
const activar = i => { if (i.dataset.src) { i.srcset = i.dataset.srcset; i.src = i.dataset.src; delete i.dataset.src; } };
let cur = 0, anda = !calma, tm;
const ir = async i => {
  if (i === cur) return;
  const l = $$('.sl'), im = l[i].querySelector('img'); activar(im); cur = i;
  $$('.dot').forEach((e, j) => e.setAttribute('aria-pressed', j === i));
  try { await im.decode(); } catch { /* se muestra igual */ }
  if (cur !== i) return;
  l.forEach((e, j) => { const era = e.classList.contains('on'); e.classList.toggle('prev', era && j !== i); e.classList.toggle('on', j === i); e.querySelector('button').tabIndex = j === i ? 0 : -1; });
};
const reloj = () => {
  clearInterval(tm); $('pz').innerHTML = icono(anda ? I.pausa : I.play); $('pz').setAttribute('aria-label', anda ? 'Pausar animaciones' : 'Reproducir animaciones'); document.body.classList.toggle('quieto', !anda);
  if (anda) tm = setInterval(() => { if (!document.hidden && enPortada && !document.querySelector('dialog[open]')) ir((cur + 1) % T.portada.length); }, 5500);
};
let enPortada = true, y0 = 0, baja = false;
// La burbuja de WhatsApp se aparta al bajar, para no tapar lo que se lee, y vuelve al subir
const burbuja = () => $('chat').classList.toggle('ver', !enPortada && !baja);
addEventListener('scroll', () => { if (Math.abs(scrollY - y0) > 24) { baja = innerWidth < 900 && scrollY > y0; y0 = scrollY; burbuja(); } }, { passive: true });
new IntersectionObserver(([e]) => { enPortada = e.isIntersecting; burbuja(); }, { threshold: .15 }).observe($('inicio'));
$('pz').onclick = () => { anda = !anda; reloj(); };
addEventListener('load', () => setTimeout(() => $$('.sl img').forEach(activar), 1500));

// Rejillas
const favs = () => $$('[data-fav]').forEach(b => b.setAttribute('aria-pressed', S.fav.includes(b.dataset.fav)));
const prendas = () => { $('chips').innerHTML = V.chips(V.categorias, 'cat', cat); $('grid').innerHTML = V.onorata(cat, S.fav); favs(); };
const estante = () => { $('uses').innerHTML = V.chips(['Todo', ...Object.keys(T.ocasiones)], 'use', uso); $('list').innerHTML = V.estante(uso); };
if (matchMedia('(hover:hover)').matches) $('grid').addEventListener('pointerover', e => {
  const b = e.target.closest('[data-otra]'); if (!b) return;
  b.insertAdjacentHTML('beforeend', foto(b.dataset.otra, '', '310px', 'ya')); b.removeAttribute('data-otra');
  const im = b.lastElementChild; im.decode().catch(() => {}).finally(() => b.classList.add('dos'));
});
$('strip').onkeydown = e => { const x = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (x) { e.preventDefault(); $('strip').scrollBy({ left: x * 300, behavior: calma ? 'auto' : 'smooth' }); } };

// Pedido
const lineas = () => Object.entries(S.cart).map(([k, q]) => { const [id, c] = k.split('|'); return { k, q, c, p: by(id) }; });
const suma = L => L.reduce((a, l) => a + (l.p.precio || 0) * l.q, 0);
const mensaje = () => {
  const L = lineas(), t = suma(L);
  return [`Hola, quiero hacer este pedido en ${T.nombre}:`, '', ...L.map(l => `${l.q} x ${l.p.nombre}${l.c ? ` (${l.c.toLowerCase()})` : ''}: ${l.p.precio ? cop(l.p.precio * l.q) : 'precio por confirmar'}`), t && `Subtotal con precio: ${cop(t)}`, L.some(l => !l.p.precio) && '¿Me confirmas los precios que faltan?', S.name.trim() && `Nombre: ${S.name.trim()}`, S.city.trim() && `Ciudad: ${S.city.trim()}`, S.gift && 'Es para regalo. ¿Qué opciones de empaque tienen?', S.gift && S.note.trim() && `Dedicatoria: ${S.note.trim()}`].filter((x, i) => x || i === 1).join('\n');
};
const enlace = () => { $('txt').textContent = mensaje(); $('wa').href = WA ? `https://wa.me/${WA}?text=${encodeURIComponent(mensaje())}` : T.chat; };
const pintar = () => {
  const L = lineas(), t = suma(L), n = L.reduce((a, l) => a + l.q, 0);
  $('n').textContent = n || ''; $('open').setAttribute('aria-label', n ? `Mi pedido, ${n}` : 'Mi pedido');
  $('items').innerHTML = L.length ? L.map(l => { const f = l.p.fotos.find(x => x.texto === l.c) || l.p.fotos[0]; return `<div class="it">${foto(f.archivo, '', '62px')}<div><strong>${esc(l.p.nombre)}</strong><p class="pr">${l.c ? esc(l.c) + '. ' : ''}${precio(l.p)}</p></div><div class="q"><button data-q="-1" data-k="${esc(l.k)}" aria-label="Quitar uno">−</button><span>${l.q}</span><button data-q="1" data-k="${esc(l.k)}" aria-label="Agregar uno"${l.q >= (l.p.maximo || 99) ? ' disabled' : ''}>+</button></div></div>`; }).join('') : '<p>Todavía no has agregado nada. Elige algo de la colección y aparecerá aquí.</p>';
  $('who').hidden = $('pay').hidden = !L.length; $('tot').textContent = cop(t); $('tot').parentNode.hidden = !t;
  $('pend').textContent = L.some(l => !l.p.precio) ? 'Hay prendas con precio por confirmar. Te lo dicen en el chat.' : '';
  $('wa').textContent = WA ? 'Enviar por WhatsApp' : 'Copiar pedido y abrir WhatsApp';
  $('nowa').textContent = WA ? '' : 'Al abrirse el chat de la tienda, pega el mensaje y envíalo.';
  $('vac').hidden = !L.length; enlace(); guardar();
};
const copiar = (t, si, no) => { const w = navigator.clipboard?.writeText(t); if (w) w.then(si, no); else no(); };
$('wa').onclick = () => { if (!WA) copiar(mensaje(), () => { $('nowa').textContent = 'Pedido copiado. Pégalo en el chat de la tienda.'; }, () => { $('nowa').textContent = 'No se pudo copiar solo. Mantén presionado el mensaje para copiarlo.'; $('msg').open = true; $('msg').scrollIntoView(); }); };
const sumar = (id, c) => { const k = c ? `${id}|${c}` : id; S.cart[k] = Math.min((S.cart[k] || 0) + 1, by(id).maximo || 99); };
const agregar = (id, c, desde) => {
  sumar(id, c); pintar();
  const im = desde.closest('.card,.row,.in,li')?.querySelector('img'), r = im?.getBoundingClientRect();
  if ($('item').open) $('item').close();
  const fin = () => { $('open').classList.remove('bump'); void $('open').offsetWidth; $('open').classList.add('bump'); if (!$('cart').open) $('cart').showModal(); };
  if (calma || !r) return fin();
  const o = $('open').getBoundingClientRect(), f = im.cloneNode(); f.alt = ''; f.className = 'fly';
  Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(f);
  f.animate([{}, { transform: `translate(${o.left + 23 - r.left - r.width / 2}px,${o.top + 23 - r.top - r.height / 2}px) scale(${30 / r.width})`, borderRadius: '50%' }], { duration: 620, easing: 'cubic-bezier(.5,-.1,.3,1)' }).finished.finally(() => { f.remove(); fin(); });
};

// Ficha
const duda = p => `Hola, tengo una pregunta sobre ${p.nombre}: ${T.url}p/${p.id}/`;
const ver = (id, i = 0) => {
  const p = by(id), D = $('item'); if (!p) return;
  D.innerHTML = `<button class="x" data-close aria-label="Cerrar">${icono(I.x)}</button><div class="in"><div class="zm">${foto(p.fotos[i].archivo, `${p.nombre}. Toca para ampliar`, '(max-width:640px) 95vw, 520px', 'ya')}</div><div class="tx"><h2>${esc(p.nombre)}</h2><p class="pr">${precio(p)}</p>${p.fotos.length > 1 ? `<div class="th">${p.fotos.map((f, j) => `<button data-item="${id}" data-i="${j}" aria-pressed="${j === i}">${foto(f.archivo, '', '80px')}${esc(f.texto)}</button>`).join('')}</div>` : ''}${V.lista(p)}<div class="acc"><button class="btn" data-add="${id}" data-c="${p.colores ? esc(p.fotos[i].texto) : ''}">${p.colores ? `Agregar en ${esc(p.fotos[i].texto.toLowerCase())}` : 'Agregar al pedido'}</button>${WEB ? `<button class="btn o" data-link="${id}">Copiar enlace</button>` : ''}</div><a class="ask" data-ask="${id}" href="${WA ? `https://wa.me/${WA}?text=${encodeURIComponent(duda(p))}` : esc(T.chat)}" target="_blank" rel="noopener">¿Tienes dudas? Pregunta por WhatsApp</a>${p.combina ? `<div class="mix"><h3>Completa el look</h3><ul>${p.combina.map(by).map(m => `<li>${foto(m.fotos[0].archivo, '', '54px')}<div><strong>${esc(m.nombre)}</strong><br>${precio(m)}</div><button class="plus" ${m.categoria ? 'data-item' : 'data-add'}="${m.id}" aria-label="${m.categoria ? 'Ver' : 'Agregar'} ${esc(m.nombre)}">${icono(m.categoria ? I.ir : I.mas)}</button></li>`).join('')}</ul></div>` : ''}</div></div>`;
  if ($('find').open) $('find').close(); if (!D.open) D.showModal(); D.scrollTop = 0;
};
const deHash = () => { const m = location.hash.match(/^#ver-([a-z0-9-]+)$/); if (m) { ver(m[1]); history.replaceState(null, '', location.pathname); } };

// Botón Atrás: cierra la ventana abierta en vez de salir de la tienda
if (WEB) {
  new MutationObserver(() => setTimeout(() => {
    const hay = document.querySelector('dialog[open]');
    if (hay && !history.state?.v) history.pushState({ v: 1 }, '');
    else if (!hay && history.state?.v) history.back();
  })).observe(document.body, { subtree: true, attributeFilter: ['open'] });
  addEventListener('popstate', () => { if (!history.state?.v) $$('dialog[open]').forEach(x => x.close()); });
}

// Tarjetas de Salmos y oraciones
const barajar = () => { const n = T.salmos.versos.map((_, i) => i); for (let i = n.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [n[i], n[j]] = [n[j], n[i]]; } $('nps').innerHTML = V.naipes(n.slice(0, 3)); };
barajar(); $('mix').onclick = barajar;
const oracion = i => { const o = T.oraciones[i]; return `${o.titulo}\n\n${o.texto.join('\n\n')}\n\n${o.cita}\n${T.nombre}`; };
$('vac').onclick = () => { S.cart = {}; pintar(); };

// Buscador
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const buscar = () => { const q = norm($('qs').value.trim()), L = T.productos.filter(p => norm([p.nombre, p.categoria, p.resumen, ...(p.detalles || [])].join(' ')).includes(q)); $('res').innerHTML = L.map(p => `<button data-item="${p.id}">${foto(p.fotos[0].archivo, '', '54px')}<span><strong>${esc(p.nombre)}</strong><br>${precio(p)}</span></button>`).join('') || '<p>No encontramos productos con esa palabra.</p>'; };
$('qs').oninput = buscar; $('sb').onclick = () => { buscar(); $('find').showModal(); $('qs').focus(); };
$('mb').onclick = () => $('menu').showModal(); $('open').onclick = () => $('cart').showModal();

// Eventos
const apuntar = (z, e) => { const r = z.getBoundingClientRect(); z.firstChild.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; };
document.addEventListener('pointermove', e => { const z = e.target.closest?.('.zm.z'); if (z) apuntar(z, e); });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-ask]'); if (a && !WA) copiar(duda(by(a.dataset.ask)), () => { a.textContent = 'Pregunta copiada. Pégala en el chat.'; }, () => {});
  const z = e.target.closest('.zm'); if (z) { apuntar(z, e); z.classList.toggle('z'); return; }
  if (e.target.closest('#menu a')) $('menu').close();
  if (e.target.tagName === 'DIALOG') { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); return; }
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if ('close' in s) b.closest('dialog').close();
  else if (s.item) ver(s.item, +s.i || 0);
  else if (s.add) agregar(s.add, s.c, b);
  else if (s.link) copiar(`${T.url}p/${s.link}/`, () => { b.textContent = 'Enlace copiado'; }, () => { b.textContent = 'No se pudo copiar'; });
  else if (s.cat) { cat = s.cat; const lejos = b.closest('.cats'); if (lejos) { prendas(); $('onorata').scrollIntoView(); } else cambiar(prendas); }
  else if ('kit' in s) { T.kit.productos.forEach(k => sumar(k)); pintar(); $('cart').showModal(); }
  else if (s.look) { const l = T.looks[s.look]; l.productos.forEach(k => sumar(k)); pintar(); $('cart').showModal(); }
  else if ('np' in s) { const on = b.classList.toggle('on'); b.setAttribute('aria-expanded', on); b.querySelector('.dor').ariaHidden = String(!on); b.querySelector('.cara').ariaHidden = String(on); }
  else if (s.ora) { $$('[data-ora]').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.ov article').forEach((x, j) => { x.hidden = j !== +s.ora; }); }
  else if (s.copia) copiar(oracion(+s.copia), () => { b.textContent = 'Oración copiada'; }, () => { b.textContent = 'No se pudo copiar'; });
  else if (s.use) { uso = s.use; cambiar(estante); }
  else if (s.go) $(s.go).scrollIntoView();
  else if (s.sl) { ir(+s.sl); reloj(); }
  else if (s.fav) { S.fav = S.fav.includes(s.fav) ? S.fav.filter(x => x !== s.fav) : [...S.fav, s.fav]; guardar(); if (cat === 'Favoritas') cambiar(prendas); else favs(); }
  else if (s.q) { S.cart[s.k] += +s.q; if (S.cart[s.k] < 1) delete S.cart[s.k]; pintar(); }
});
for (const f of ['name', 'city', 'note']) $(f).oninput = e => { S[f] = e.target.value; enlace(); guardar(); };
$('gift').onchange = e => { S.gift = e.target.checked; $('gw').hidden = !S.gift; enlace(); guardar(); };
const iniciar = o => {
  if (!o?.cart) try { o = JSON.parse(localStorage.getItem(KEY)); } catch { o = null; }
  if (o && typeof o === 'object') S = limpiar(o);
  $('name').value = S.name; $('city').value = S.city; $('note').value = S.note; $('gift').checked = S.gift; $('gw').hidden = !S.gift; favs(); pintar(); deHash();
};
if (WA) $('chat').href = `https://wa.me/${WA}`;
reloj(); addEventListener('hashchange', deHash);
const hot = window.claude?.hot; hot?.snapshot?.(() => S); if (hot?.ready) hot.ready(iniciar); else iniciar(hot?.data);
