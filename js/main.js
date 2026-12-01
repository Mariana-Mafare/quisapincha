// Quisapincha Limpia - interacciones
document.addEventListener('DOMContentLoaded', () => {

  // Muestra un mensaje bajo el formulario
  const showMsg = (el, text, isError = false) => {
    el.textContent = text;
    el.classList.toggle('error', isError);
    el.classList.add('show');
  };

  // Valida campos obligatorios
  const isValid = (form) => {
    let ok = true;
    form.querySelectorAll('[required]').forEach(f => {
      const empty = f.type === 'radio'
        ? !form.querySelector(`input[name="${f.name}"]:checked`)
        : !f.value.trim() || (f.type === 'email' && !f.checkValidity());
      if (f.type !== 'radio') f.classList.toggle('is-invalid', empty);
      if (empty) ok = false;
    });
    return ok;
  };

  // Valida, muestra el agradecimiento y reinicia el formulario
  const handleForm = (formId, msgId, thanks, delay = 6000) => {
    const form = document.getElementById(formId);
    const msg = document.getElementById(msgId);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isValid(form)) {
        showMsg(msg, 'Completa los campos obligatorios para continuar.', true);
        return;
      }
      form.reset();
      showMsg(msg, thanks);
      setTimeout(() => msg.classList.remove('show'), delay);
    });
    form.addEventListener('input', (e) => e.target.classList.remove('is-invalid'));
  };

  handleForm('formInscripcion', 'msgInscripcion', '¡Gracias por sumarte! Nos pondremos en contacto contigo.');
  handleForm('formComentario', 'msgComentario', '¡Gracias! Hemos recibido tu comentario.');
  handleForm('formEncuesta', 'msgEncuesta', '¡Gracias por responder la encuesta!');

  // Galería: abre la imagen en un modal de Bootstrap
  const modal = new bootstrap.Modal(document.getElementById('modalGaleria'));
  document.querySelectorAll('.g-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('modalImg').src = item.dataset.img;
      document.getElementById('modalImg').alt = item.dataset.title;
      document.getElementById('modalTitulo').textContent = item.dataset.title;
      modal.show();
    });
  });

  // Cierra el menú móvil al elegir una opción
  const menu = document.getElementById('menu');
  document.querySelectorAll('#menu .nav-link, #menu .btn').forEach(link => {
    link.addEventListener('click', () => {
      if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });
});

/* =====================================================
   v2: movimiento e interacción
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, c = document) => [...c.querySelectorAll(s)];

  // Fecha en la barra superior
  const fecha = document.getElementById('fechaHoy');
  if (fecha) fecha.textContent = new Date().toLocaleDateString('es-EC', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  // Barra de progreso, cabecera compacta y botón subir
  const barra = document.getElementById('progreso');
  const header = document.querySelector('.site-header');
  const subir = document.getElementById('subir');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    barra.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
    header.classList.toggle('compact', scrollY > 120);
    subir.classList.toggle('show', scrollY > 500);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  subir.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // Aparición al desplazar (con escalonado)
  const targets = $('.section-head, .card, .result, .flow-box, .why-box, .compare, .form-card, .accordion-item, .g-item, .map-frame, .stat, .benefits li');
  const io = new IntersectionObserver((es) => es.forEach(e => {
    e.target.classList.toggle('in', e.isIntersecting);
  }), { threshold: .12 });
  targets.forEach(t => {
    const i = [...t.parentElement.children].indexOf(t);
    t.style.setProperty('--d', (i % 4) * 0.1 + 's');
    t.classList.add('reveal'); io.observe(t);
  });

  // Contadores animados
  const cio = new IntersectionObserver((es) => es.forEach(e => {
    const el = e.target, fin = +el.dataset.count;
    clearInterval(el._t);
    if (!e.isIntersecting) { el.textContent = 0; return; }
    let n = 0;
    el._t = setInterval(() => { n++; el.textContent = n; if (n >= fin) clearInterval(el._t); }, 1000 / (fin + 4) * 1.6);
  }), { threshold: .6 });
  $('[data-count]').forEach(c => cio.observe(c));

  // Tarjetas desplegables
  $('.info-card, .action-card').forEach(card => {
    card.classList.add('js-exp');
    card.tabIndex = 0; card.setAttribute('role', 'button'); card.setAttribute('aria-expanded', 'false');
    card.querySelector('h3').insertAdjacentHTML('beforeend', '<i class="fa-solid fa-chevron-down chev"></i>');
    const toggle = () => { const o = card.classList.toggle('open'); card.setAttribute('aria-expanded', o); };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });

  // Efecto onda en botones
  $('.btn').forEach(b => b.addEventListener('click', e => {
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
    const w = document.createElement('span'); w.className = 'ripple';
    w.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(w); setTimeout(() => w.remove(), 600);
  }));

  // Formularios: sacudida si hay error
  $('.form-card').forEach(f => f.addEventListener('submit', () => {
    setTimeout(() => { if (f.querySelector('.form-msg.error.show')) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); } }, 0);
  }));

  // Enlace activo en el menú según la sección visible
  const links = $('.nav-link');
  const sio = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $('main section[id]').forEach(s => sio.observe(s));

  // Galería: navegación anterior / siguiente en el modal
  const items = $('.g-item'); let cur = 0;
  const img = document.getElementById('modalImg');
  const show = (i) => {
    cur = (i + items.length) % items.length;
    img.classList.remove('cambia'); void img.offsetWidth;
    img.src = items[cur].dataset.img; img.alt = items[cur].dataset.title; img.classList.add('cambia');
    document.getElementById('modalTitulo').textContent = items[cur].dataset.title;
  };
  items.forEach((it, i) => it.addEventListener('click', () => show(i)));
  document.getElementById('modalPrev').addEventListener('click', () => show(cur - 1));
  document.getElementById('modalNext').addEventListener('click', () => show(cur + 1));
  document.addEventListener('keydown', e => {
    if (!document.getElementById('modalGaleria').classList.contains('show')) return;
    if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1);
  });
});

/* =====================================================
   v3: texto dinámico
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, c = document) => [...c.querySelectorAll(s)];

  // Frase que se escribe y se borra sola
  const typed = document.getElementById('typed');
  if (typed) {
    const frases = ['qué problema enfrenta Quisapincha', 'qué hace el MSP por la comunidad', 'cómo puedes participar tú', 'cómo recuperamos nuestros espacios'];
    let f = 0, c = 0, borrando = false;
    const paso = () => {
      const txt = frases[f];
      c += borrando ? -1 : 1;
      typed.textContent = txt.slice(0, c);
      let t = borrando ? 35 : 70;
      if (!borrando && c === txt.length) { borrando = true; t = 1800; }
      else if (borrando && c === 0) { borrando = false; f = (f + 1) % frases.length; t = 400; }
      setTimeout(paso, t);
    };
    paso();
  }

  // Divide los títulos en palabras para animarlas una a una
  const dividir = (el) => {
    if (el.children.length) return;
    const texto = el.textContent.trim();
    el.setAttribute('aria-label', texto);
    el.textContent = '';
    texto.split(/\s+/).forEach((p, i) => {
      const s = document.createElement('span');
      s.className = 'w'; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i); s.textContent = p;
      el.append(s, ' ');
    });
    el.classList.add('split');
  };
  const titulos = $('.hero-big h1, main h2, .why-box h3, .site-footer h5');
  titulos.forEach(dividir);

  // Párrafos y listas con entrada animada
  const textos = $('main p, main li, .site-footer p, .site-footer li').filter(el =>
    !el.closest('.js-exp, .hero-big, .hint, .accordion, .form-msg, .modal, .ticker'));
  textos.forEach(el => el.classList.add('fx-text'));

  // Se activan al aparecer en pantalla
  const io = new IntersectionObserver((es) => es.forEach(e => {
    e.target.classList.toggle('in', e.isIntersecting);
  }), { threshold: .15 });
  [...$('.split'), ...textos].forEach(el => {
    if (el.matches('.hero h1')) setTimeout(() => el.classList.add('in'), 150);
    else {
      const i = [...el.parentElement.children].indexOf(el);
      if (el.classList.contains('fx-text')) el.style.transitionDelay = Math.min(i, 5) * 0.08 + 's';
      io.observe(el);
    }
  });
});

/* v4: ventana emergente de detalle y video */
document.addEventListener('DOMContentLoaded', () => {
  const modal = new bootstrap.Modal(document.getElementById('modalDetalle'));
  document.querySelectorAll('.detail-card').forEach(card => {
    const abrir = () => {
      const img = document.getElementById('mdImg');
      img.src = card.dataset.img;
      img.alt = card.querySelector('h3').textContent.trim();
      document.getElementById('mdTitle').textContent = card.querySelector('h3').textContent.trim();
      document.getElementById('mdText').textContent = card.querySelector('p').textContent.trim();
      modal.show();
    };
    card.addEventListener('click', abrir);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
  });

  // Video de la noticia: acepta enlace de YouTube o archivo (mp4) en data-src
  const v = document.getElementById('videoNoticia');
  const src = (v.dataset.src || '').trim();
  if (src) {
    const yt = src.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    v.innerHTML = yt
      ? `<iframe src="https://www.youtube.com/embed/${yt[1]}?rel=0" title="Noticia sobre Quisapincha" allowfullscreen loading="lazy"></iframe>`
      : `<video controls playsinline preload="metadata" src="${src}"></video>`;
  }
});
