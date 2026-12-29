(() => {
  const ojos = document.querySelector(".ojos");
  const par = (texto) => {
    const [x, y] = texto.split(" ").map(Number);
    return { x, y };
  };
  const pupilas = [...ojos.querySelectorAll(".ojos-pupila")].map((nodo) => ({
    nodo,
    reposo: par(nodo.dataset.reposo),
    centro: par(nodo.dataset.centro),
    alcance: par(nodo.dataset.alcance),
    actual: par(nodo.dataset.reposo),
  }));
  const entreOjos = {
    x: (pupilas[0].centro.x + pupilas[1].centro.x) / 2,
    y: (pupilas[0].centro.y + pupilas[1].centro.y) / 2,
  };
  const distanciaMaxima = 260;

  let mirada = null;
  let cuadro = 0;
  let anterior = 0;
  let regreso;

  const animar = (ahora) => {
    const avance = 1 - Math.exp((anterior - ahora) / 70);
    anterior = ahora;
    let pendiente = false;

    pupilas.forEach((pupila) => {
      const { nodo, reposo, centro, alcance, actual } = pupila;
      const meta = mirada
        ? { x: centro.x + mirada.x * alcance.x, y: centro.y + mirada.y * alcance.y }
        : reposo;
      actual.x += (meta.x - actual.x) * avance;
      actual.y += (meta.y - actual.y) * avance;
      nodo.setAttribute("cx", actual.x.toFixed(2));
      nodo.setAttribute("cy", actual.y.toFixed(2));
      if (Math.hypot(meta.x - actual.x, meta.y - actual.y) > 0.1) pendiente = true;
    });

    cuadro = pendiente ? requestAnimationFrame(animar) : 0;
    if (!pendiente && !mirada) ojos.classList.remove("activos");
  };

  const despertar = () => {
    if (cuadro) return;
    anterior = performance.now();
    cuadro = requestAnimationFrame(animar);
  };

  const mirar = (evento) => {
    clearTimeout(regreso);
    const caja = ojos.getBoundingClientRect();
    const escala = 1920 / caja.width;
    const x = (evento.clientX - caja.left) * escala - entreOjos.x;
    const y = (evento.clientY - caja.top) * escala - entreOjos.y;
    const distancia = Math.hypot(x, y) || 1;
    const fuerza = Math.min(distancia / distanciaMaxima, 1);
    mirada = { x: (x / distancia) * fuerza, y: (y / distancia) * fuerza };
    ojos.classList.add("activos");
    despertar();
    if (evento.pointerType !== "mouse") descansar(1500);
  };

  const descansar = (espera) => {
    clearTimeout(regreso);
    regreso = setTimeout(() => {
      mirada = null;
      despertar();
    }, espera);
  };

  window.addEventListener("pointermove", mirar, { passive: true });
  window.addEventListener("pointerdown", mirar, { passive: true });
  document.documentElement.addEventListener("pointerleave", (evento) => {
    if (evento.pointerType === "mouse") descansar(300);
  });
})();
