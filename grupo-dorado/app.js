{
const WHATSAPP = '50600000000'; // ← número real del grupo (código 506 + 8 dígitos)
const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);

/* ---- Navegación y menú móvil ---- */
const nav = $('nav'), hamb = $('hamb'), cajon = $('cajon');
const onNav = () => nav && nav.classList.toggle('solida', scrollY > 40 || !$('inicio'));
if (hamb && cajon) hamb.addEventListener('click', () => {
  const ab = cajon.classList.toggle('abierto'); hamb.setAttribute('aria-expanded', ab);
});

/* ---- Trompeta: fotogramas del video controlados por scroll (solo en inicio) ---- */
const hero = $('inicio'), lienzo = $('lienzo');
if (hero && lienzo) {
  const TOTAL = 96, ruta = i => `fotogramas/f_${String(i).padStart(3,'0')}.webp`;
  const ctx = lienzo.getContext('2d');
  const caps = [...document.querySelectorAll('.cap')];
  const cargaB = $('cargaB'), carga = $('carga'), barraB = $('barraB');
  const imgs = []; let listas = 0, pintado = -1;
  const FONDO = '#0c0907';

  // La trompeta se dibuja completa (más pequeña) para que se vean los pistones,
  // y sus bordes se funden con el fondo.
  function dibujar(img){
    const w = lienzo.width, h = lienzo.height, movil = w / h < 1;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const e = movil ? Math.min(w * .82 / iw, h * .34 / ih) : Math.min(w * .46 / iw, h * .56 / ih);
    const dw = iw * e, dh = ih * e;
    const x = movil ? (w - dw) / 2 : w - dw - w * .06;
    const y = movil ? h * .12 : (h - dh) / 2 + h * .03;
    ctx.fillStyle = FONDO; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, x, y, dw, dh);
    const f = Math.min(dw, dh) * .16;
    const borde = (x0, y0, x1, y1, rx, ry, rw, rh) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, FONDO); g.addColorStop(1, 'rgba(12,9,7,0)');
      ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh);
    };
    borde(x, 0, x + f, 0, x - 1, y - 1, f + 1, dh + 2);
    borde(x + dw, 0, x + dw - f, 0, x + dw - f, y - 1, f + 1, dh + 2);
    borde(0, y, 0, y + f, x - 1, y - 1, dw + 2, f + 1);
    borde(0, y + dh, 0, y + dh - f, x - 1, y + dh - f, dw + 2, f + 1);
    // brillo cálido detrás de la trompeta
    const rg = ctx.createRadialGradient(x + dw * .45, y + dh * .5, 0, x + dw * .45, y + dh * .5, dw * .75);
    rg.addColorStop(0, 'rgba(232,185,74,.10)'); rg.addColorStop(1, 'rgba(232,185,74,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
  }
  function pintar(i){
    if (i === pintado) return;
    let j = i; while (j >= 0 && !(imgs[j] && imgs[j].complete && imgs[j].naturalWidth)) j--;
    if (j < 0) return; dibujar(imgs[j]); pintado = j === i ? i : -1;
  }
  function tam(){
    const d = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = Math.round(lienzo.clientWidth * d); lienzo.height = Math.round(lienzo.clientHeight * d);
    const k = pintado; pintado = -1; pintar(Math.max(0, k));
  }
  function cargar(i){
    return new Promise(r => { const im = new Image(); im.decoding = 'async';
      im.onload = im.onerror = () => { listas++; if (cargaB) cargaB.style.width = (listas / TOTAL * 100) + '%'; r(); };
      im.src = ruta(i); imgs[i] = im; });
  }
  cargar(0).then(() => { tam(); const resto = []; for (let i = 1; i < TOTAL; i++) resto.push(cargar(i));
    const fin = () => { if (carga) carga.style.opacity = 0; }; Promise.all(resto).then(fin); setTimeout(fin, 7000); });
  // Reproducción automática: la trompeta "toca" sola en bucle (ida y vuelta), sin necesidad de scroll.
  const FPS = 12; let dir = 1, cuadro = 0, ult = 0, capI = 0;
  (function bucle(t){
    if (!reducir && t - ult >= 1000 / FPS) {
      ult = t; cuadro += dir;
      if (cuadro >= TOTAL - 1) { cuadro = TOTAL - 1; dir = -1; }
      if (cuadro <= 0) { cuadro = 0; dir = 1; }
      pintar(cuadro);
    }
    requestAnimationFrame(bucle);
  })(0);
  // Los mensajes de la portada se turnan cada 5 segundos
  if (caps.length > 1 && !reducir) setInterval(() => {
    capI = (capI + 1) % caps.length; caps.forEach((c, k) => c.classList.toggle('on', k === capI));
  }, 5000);
  addEventListener('resize', tam);
}

const par = $('parallax');
function onScroll(){
  onNav();
  if (par && !reducir){ const r = par.parentElement.getBoundingClientRect(); par.style.transform = `translateY(${(r.top / innerHeight) * -40}px)`; }
}
addEventListener('scroll', onScroll, {passive:true}); onScroll();

/* ---- Apariciones al hacer scroll + contadores ---- */
function contar(el){
  const n = +el.dataset.n, mas = el.hasAttribute('data-mas'), t0 = performance.now(), dur = reducir ? 0 : 1600;
  const paso = t => { const k = dur ? Math.min(1, (t - t0) / dur) : 1, v = Math.round(n * (1 - Math.pow(1 - k, 3)));
    el.textContent = (mas ? '+' : '') + v; if (k < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return;
  e.target.classList.add('si'); e.target.querySelectorAll('[data-n]').forEach(contar); io.unobserve(e.target); }), {threshold:.15});
document.querySelectorAll('.rev, #linea').forEach(el => io.observe(el));

/* ---- Línea de tiempo vertical en móvil ---- */
if ($('trazo')) {
  const vertical = () => { const v = innerWidth <= 800; ['base','trazo'].forEach(id => { const l = $(id);
    l.setAttribute('x1', v ? 2 : 0); l.setAttribute('y1', v ? 0 : 2); l.setAttribute('x2', v ? 2 : '100%'); l.setAttribute('y2', v ? '100%' : 2); }); };
  vertical(); addEventListener('resize', vertical);
}

/* ---- Cinta de repertorio ---- */
if ($('p1')) {
  const g1 = ['Rancheras','Boleros','Huapangos','Sones jaliscienses','Corridos','Valses'];
  const g2 = ['Música costarricense','Cumbias','Canciones de cuna','Música sacra','Baladas románticas','Las Mañanitas'];
  const fila = a => [...a, ...a].map(t => `<span>${t}</span>`).join('');
  $('p1').innerHTML = fila(g1); $('p2').innerHTML = fila(g2);
}

/* ---- Testimonios (marcadores de posición) ---- */
if ($('rot')) {
  const tes = [
    {q:'Aquí va la opinión de un cliente que contrató una serenata sorpresa.', c:'Nombre del cliente · Serenata'},
    {q:'Aquí va la opinión de una pareja que tuvo mariachi en su boda.', c:'Nombre de la pareja · Boda'},
    {q:'Aquí va la opinión de una familia que celebró un cumpleaños con el grupo.', c:'Nombre del cliente · Cumpleaños'}
  ];
  const rot = $('rot'), puntos = $('puntos'); let ti = 0, timer;
  rot.innerHTML = tes.map((t, i) => `<blockquote class="${i ? '' : 'on'}"><q>${t.q}</q><cite>${t.c}</cite></blockquote>`).join('');
  puntos.innerHTML = tes.map((t, i) => `<button type="button" aria-label="Opinión ${i + 1}" class="${i ? '' : 'on'}"><i></i></button>`).join('');
  const ver = i => { ti = i; rot.querySelectorAll('blockquote').forEach((b, k) => b.classList.toggle('on', k === i)); puntos.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === i)); };
  const auto = () => { clearInterval(timer); if (!reducir) timer = setInterval(() => ver((ti + 1) % tes.length), 5500); };
  puntos.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { ver(i); auto(); })); auto();
}

/* ---- Botones de servicio: recuerdan el tipo para el formulario ---- */
document.querySelectorAll('[data-servicio]').forEach(a => a.addEventListener('click', () => {
  try { sessionStorage.setItem('gdTipo', a.dataset.servicio); } catch (e) {}
}));

/* ---- Formulario → WhatsApp ---- */
const form = $('form');
if (form) {
  try { const t = sessionStorage.getItem('gdTipo'); if (t) { $('fTipo').value = t; sessionStorage.removeItem('gdTipo'); } } catch (e) {}
  const aviso = $('aviso');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $(id).value.trim();
    if (!v('fNom')) { aviso.textContent = 'Por favor escriba su nombre.'; $('fNom').focus(); return; }
    const txt = `¡Hola, Grupo Dorado! Soy ${v('fNom')}. Quiero cotizar: ${v('fTipo')}` + (v('fFecha') ? `, fecha ${v('fFecha')}` : '') + (v('fHora') ? ` a las ${v('fHora')}` : '') + (v('fLugar') ? `, en ${v('fLugar')}` : '') + '.' + (v('fMsg') ? ` ${v('fMsg')}` : '');
    const a = document.createElement('a'); a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(txt)}`; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Abrir WhatsApp con su mensaje →';
    aviso.textContent = ''; aviso.append('Mensaje listo. ', a); a.click();
  });
}
if ($('anio')) $('anio').textContent = new Date().getFullYear();
}
