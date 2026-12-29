// Cambia los textos con fecha cuando esa fecha ya pasó, aunque el sitio no se haya vuelto a generar.
const hoy = new Date(), h = [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()].map(n => String(n).padStart(2, '0')).join('-');
for (const e of document.querySelectorAll('[data-hasta]')) if (e.dataset.hasta <= h) e.textContent = e.dataset.luego;
