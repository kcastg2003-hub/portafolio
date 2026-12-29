document.querySelectorAll("[data-carrusel]").forEach((pista) => {
  const nombre = pista.dataset.carrusel;
  const velocidad = Number(pista.dataset.velocidad) || 60;
  const continuo = "continuo" in pista.dataset;
  const originales = [...pista.children];
  const total = originales.length;

  const clonar = () =>
    originales.map((tarjeta) => {
      const copia = tarjeta.cloneNode(true);
      copia.setAttribute("aria-hidden", "true");
      copia.querySelectorAll("a, button").forEach((enlace) => {
        enlace.tabIndex = -1;
      });
      return copia;
    });

  const crearBoton = (clase, texto, icono, alHacerClic) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = clase;
    boton.setAttribute("aria-label", texto);
    boton.innerHTML = `<i class="fa-solid ${icono}"></i>`;
    boton.addEventListener("click", alHacerClic);
    return boton;
  };

  const marco = document.createElement("div");
  marco.className = "carrusel";
  marco.setAttribute("role", "group");
  marco.setAttribute("aria-roledescription", "carrusel");
  marco.setAttribute("aria-label", nombre);
  pista.before(marco);

  const ventana = document.createElement("div");
  ventana.className = "carrusel-ventana";
  ventana.append(pista);

  let detenido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let encima = false;
  let enfocado = false;
  let tocando = false;
  let visible = true;
  let animacion;

  const paso = () => originales[1].offsetLeft - originales[0].offsetLeft;
  const vuelta = () => paso() * total;
  const desplazado = () => ((animacion.currentTime ?? 0) / 1000) * velocidad;

  const colocar = (x) => {
    const largo = vuelta();
    animacion.currentTime = ((((x % largo) + largo) % largo) / velocidad) * 1000;
  };

  const sincronizar = () => {
    if (detenido || encima || enfocado || tocando || !visible) animacion.pause();
    else animacion.play();
  };

  const armar = () => {
    const avance = animacion ? animacion.effect.getComputedTiming().progress ?? 0 : 0;
    animacion?.cancel();
    const largo = vuelta();
    animacion = pista.animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(${-largo}px)` }],
      { duration: (largo / velocidad) * 1000, iterations: Infinity }
    );
    colocar(avance * largo);
    sincronizar();
  };

  const deslizar = (distancia, duracion = 500) => {
    colocar(desplazado() + distancia);
    pista.animate(
      [{ transform: `translateX(${distancia}px)` }, { transform: "translateX(0)" }],
      { duration: duracion, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", composite: "add" }
    );
  };

  const margen = () => {
    const libre = ventana.clientWidth - originales[0].offsetWidth;
    return libre > ventana.clientWidth / 2 ? 0 : libre / 2;
  };

  const mover = (sentido) => {
    const x = (desplazado() + margen()) / paso();
    const indice = sentido > 0 ? Math.floor(x + 0.02) + 1 : Math.ceil(x - 0.02) - 1;
    deslizar((indice - x) * paso());
  };

  const pausa = crearBoton("carrusel-pausa", "", "fa-pause", () => {
    detenido = !detenido;
    pintarPausa();
    sincronizar();
  });

  const pintarPausa = () => {
    pausa.innerHTML = `<i class="fa-solid ${detenido ? "fa-play" : "fa-pause"}"></i>`;
    pausa.setAttribute("aria-label", detenido ? "Reanudar movimiento" : "Pausar movimiento");
  };

  marco.append(ventana);
  if (continuo) {
    marco.classList.add("carrusel-continuo");
  } else {
    ventana.before(
      crearBoton("carrusel-flecha carrusel-anterior", "Anterior", "fa-chevron-left", () => mover(-1))
    );
    ventana.after(
      crearBoton("carrusel-flecha carrusel-siguiente", "Siguiente", "fa-chevron-right", () => mover(1)),
      pausa
    );
  }

  const copias = Math.max(2, Math.ceil(screen.width / vuelta()));
  for (let i = 0; i < copias; i++) pista.append(...clonar());

  marco.addEventListener("pointerenter", (evento) => {
    encima = !continuo && evento.pointerType === "mouse";
    sincronizar();
  });
  marco.addEventListener("pointerleave", () => {
    encima = false;
    sincronizar();
  });

  marco.addEventListener("focusin", (evento) => {
    enfocado = evento.target.matches(":focus-visible");
    sincronizar();
    const indice = originales.findIndex((tarjeta) => tarjeta.contains(evento.target));
    if (enfocado && indice >= 0) colocar(indice * paso() - margen());
  });
  marco.addEventListener("focusout", () => {
    enfocado = false;
    sincronizar();
  });

  pista.addEventListener(
    "wheel",
    (evento) => {
      if (Math.abs(evento.deltaX) <= Math.abs(evento.deltaY)) return;
      evento.preventDefault();
      colocar(desplazado() + evento.deltaX);
    },
    { passive: false }
  );

  let dedoX = 0;
  let dedoTiempo = 0;
  let impulso = 0;

  pista.addEventListener("pointerdown", (evento) => {
    if (evento.pointerType === "mouse") return;
    tocando = true;
    impulso = 0;
    dedoX = evento.clientX;
    dedoTiempo = evento.timeStamp;
    sincronizar();
  });
  pista.addEventListener("pointermove", (evento) => {
    if (!tocando) return;
    const distancia = dedoX - evento.clientX;
    impulso = distancia / Math.max(evento.timeStamp - dedoTiempo, 1);
    dedoX = evento.clientX;
    dedoTiempo = evento.timeStamp;
    colocar(desplazado() + distancia);
  });
  const soltar = (evento) => {
    if (!tocando) return;
    tocando = false;
    if (evento.type === "pointerup" && Math.abs(impulso) > 0.1) {
      deslizar(Math.max(-400, Math.min(400, impulso * 250)), 700);
    }
    sincronizar();
  };
  window.addEventListener("pointerup", soltar);
  window.addEventListener("pointercancel", soltar);

  new ResizeObserver(armar).observe(ventana);
  new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    sincronizar();
  }).observe(marco);

  armar();
  pintarPausa();
});
