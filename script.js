// Lumen & Lazo · interacciones de la web
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Año en el pie
  $("#year").textContent = new Date().getFullYear();

  // Cabecera al hacer scroll
  const header = $(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Menú móvil
  const toggle = $(".nav-toggle");
  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", open);
  });
  $$(".main-nav a").forEach(a => a.addEventListener("click", () => {
    document.body.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
  }));

  // Aparición de elementos al hacer scroll
  const revealTargets = $$(".section-head, .about-text, .about-images, .price-card, .extra, .g-item, .steps li, .slider, .accordion, .contact-info, .contact-form");
  revealTargets.forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(el => io.observe(el));

  // Contadores animados
  const counters = $$("[data-count]");
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      countIO.unobserve(target);
      const end = parseFloat(target.dataset.count);
      const dec = parseInt(target.dataset.decimals || "0", 10);
      const start = performance.now();
      const dur = 1600;
      const tick = now => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        target.textContent = (end * eased).toFixed(dec).replace(".", ",");
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => countIO.observe(c));

  // Filtros del portfolio
  const items = $$(".g-item");
  $$(".filter").forEach(btn => btn.addEventListener("click", () => {
    $$(".filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    items.forEach(it => it.classList.toggle("hidden", f !== "all" && it.dataset.cat !== f));
  }));

  // Lightbox
  const lb = $(".lightbox");
  const lbImg = $("img", lb);
  const lbCap = $("figcaption", lb);
  let current = 0;
  const visibleItems = () => items.filter(i => !i.classList.contains("hidden"));
  const show = idx => {
    const list = visibleItems();
    current = (idx + list.length) % list.length;
    const item = list[current];
    const img = $("img", item);
    if (img) {
      lbImg.src = img.src.replace(/w=\d+/, "w=1800");
      lbImg.alt = img.alt;
      lbImg.style.display = "";
    } else {
      lbImg.style.display = "none";
    }
    lbCap.innerHTML = item.dataset.caption || "";
  };
  const openLb = idx => { show(idx); lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); };
  const closeLb = () => { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); };
  items.forEach(it => it.addEventListener("click", () => openLb(visibleItems().indexOf(it))));
  $(".lb-close").addEventListener("click", closeLb);
  $(".lb-prev").addEventListener("click", e => { e.stopPropagation(); show(current - 1); });
  $(".lb-next").addEventListener("click", e => { e.stopPropagation(); show(current + 1); });
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });

  // Slider de opiniones
  const slides = $$(".slide");
  const dotsWrap = $(".dots");
  let sIdx = 0, timer;
  slides.forEach((_, i) => {
    const d = document.createElement("button");
    d.setAttribute("aria-label", `Opinión ${i + 1}`);
    d.addEventListener("click", () => goTo(i, true));
    dotsWrap.appendChild(d);
  });
  const dots = $$("button", dotsWrap);
  const goTo = (i, user) => {
    sIdx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("active", k === sIdx));
    dots.forEach((d, k) => d.classList.toggle("active", k === sIdx));
    if (user) restart();
  };
  const restart = () => { clearInterval(timer); timer = setInterval(() => goTo(sIdx + 1), 7000); };
  $(".slider-prev").addEventListener("click", () => goTo(sIdx - 1, true));
  $(".slider-next").addEventListener("click", () => goTo(sIdx + 1, true));
  goTo(0); restart();

  // Botones "Solicitar" preseleccionan el paquete
  const form = $(".contact-form");
  $$("[data-pack]").forEach(b => b.addEventListener("click", () => {
    form.paquete.value = b.dataset.pack;
  }));

  // Fecha mínima: hoy
  form.fecha.min = new Date().toISOString().split("T")[0];

  // Validación y envío (simulado)
  const status = $(".form-status");
  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    $$("[required]", form).forEach(f => {
      const valid = f.type === "checkbox" ? f.checked : f.checkValidity() && f.value.trim() !== "";
      f.classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    status.className = "form-status";
    if (!ok) {
      status.textContent = "Revisad los campos marcados, por favor.";
      status.classList.add("err");
      return;
    }
    const btn = $("button[type=submit]", form);
    btn.disabled = true;
    btn.textContent = "Enviando…";
    setTimeout(() => {
      const nombres = form.nombres.value.trim();
      status.textContent = `¡Gracias, ${nombres}! Hemos recibido vuestra consulta y os escribiremos en menos de 24 horas.`;
      status.classList.add("ok");
      form.reset();
      btn.disabled = false;
      btn.textContent = "Enviar consulta";
    }, 1100);
  });
  $$("input, select, textarea", form).forEach(f =>
    f.addEventListener("input", () => f.classList.remove("invalid")));
})();
