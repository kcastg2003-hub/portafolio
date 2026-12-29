(() => {
  const logo = document.querySelector(".logo img.logoportafolio");
  if (!logo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const piel = "#ffeb87";
  const ojoIzquierdo =
    "M112 103C96 101 84 112 84 126C84 138 93 144 101 143C109 142 114 139 116 134";
  const ojoDerecho =
    "M146 94C151 89 158 88 163 90C171 93 175 101 174 109C173 119 163 125 156 125C151 125 147 124 144 122";

  const trazo = (d, ancho = 5) =>
    `<path d="${d}" fill="none" stroke="#000" stroke-width="${ancho}" />`;
  const tapa = (d, ancho = 9) =>
    `<path d="${d}" fill="${piel}" stroke="${piel}" stroke-width="${ancho}" />`;
  const pupila = (x, y, rx = 6.4, ry = 7.2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" />`;

  const sinPupilas = `<g fill="${piel}">${pupila(100.5, 123, 9, 9.5)}${pupila(148, 106.5, 9, 9.5)}</g>`;
  const sinOjoIzquierdo = tapa(ojoIzquierdo);
  const sinOjoDerecho = tapa(ojoDerecho) + tapa("M145 95L152 91");
  const sinCejas =
    tapa("M89 99C93 91 100 86 112 88", 7.5) + tapa("M138 87C143 79 150 77 161 80", 7.5);
  const sinBoca = tapa("M91 190C96 195 102 198 109 197", 10);

  const cejas = (izquierda, derecha) =>
    sinCejas +
    trazo("M89 99C93 91 100 86 112 88").replace("<path", `<path transform="${izquierda}"`) +
    trazo("M138 87C143 79 150 77 161 80").replace("<path", `<path transform="${derecha}"`);
  const mirada = (dx, dy) => sinPupilas + pupila(101 + dx, 123 + dy) + pupila(151 + dx, 107 + dy);
  const sonrisa = sinBoca + trazo("M84 188C90 203 112 208 126 195M80 190L87 185M122 192L129 197");
  const carcajada =
    sinBoca +
    `<path d="M82 185C94 191 114 192 130 187C130 204 118 212 105 211C92 210 83 200 82 185Z" stroke="#000" stroke-width="5" />` +
    `<path d="M95 204C101 199 112 199 118 203C112 209 101 209 95 204Z" fill="#e5484d" />`;

  const caras = {
    parpadeo:
      sinOjoIzquierdo +
      sinOjoDerecho +
      trazo("M84 126C92 134 106 133 115 124") +
      trazo("M144 111C152 118 166 116 173 107"),
    guino:
      sinOjoDerecho + trazo("M143 113C150 102 164 100 173 107", 6) + sonrisa,
    izquierda: mirada(-9, 2),
    derecha: mirada(9, 2),
    sorpresa:
      cejas("translate(-1 -3)", "translate(1 -3)") +
      sinPupilas +
      pupila(100, 123, 4, 4.5) +
      pupila(154, 107, 4, 4.5) +
      sinBoca +
      `<ellipse cx="104" cy="197" rx="9" ry="12" />`,
    risa:
      sinOjoIzquierdo +
      sinOjoDerecho +
      trazo("M84 132C88 114 106 110 115 125", 6) +
      trazo("M144 116C147 98 166 95 173 109", 6) +
      carcajada,
    duda:
      cejas("translate(0 5) rotate(16 100 92)", "translate(1 -3)") +
      mirada(7, -5) +
      sinBoca +
      trazo("M88 199C96 190 104 203 118 193"),
    enojo:
      cejas("translate(3 7) rotate(38 100 92)", "translate(0 5) rotate(-12 150 82)") +
      sinPupilas +
      pupila(104, 125) +
      pupila(151, 109) +
      sinBoca +
      trazo("M86 203C94 190 112 190 122 201", 6),
  };

  const gestos = [
    [["parpadeo", 130], [null, 120], ["parpadeo", 130]],
    [["guino", 900]],
    [["izquierda", 650], ["derecha", 650], ["izquierda", 450]],
    [["parpadeo", 110], ["sorpresa", 1100], ["parpadeo", 110]],
    [["risa", 1400]],
    [["parpadeo", 110], ["duda", 1300]],
    [["enojo", 1100], ["parpadeo", 130]],
  ];

  const capa = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  capa.setAttribute("viewBox", "0 0 240 246");
  capa.setAttribute("preserveAspectRatio", "xMidYMid slice");
  capa.setAttribute("stroke-linecap", "round");
  capa.setAttribute("stroke-linejoin", "round");
  capa.setAttribute("aria-hidden", "true");
  capa.setAttribute("class", "logoportafolio");
  capa.style.pointerEvents = "none";
  logo.after(capa);

  const poner = (cara) => {
    capa.innerHTML = cara ? caras[cara] : "";
  };
  const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

  let pendientes = [];
  const siguiente = () => {
    if (!pendientes.length) pendientes = [...gestos].sort(() => Math.random() - 0.5);
    return pendientes.pop();
  };

  const animar = async () => {
    await esperar(1500);
    while (true) {
      if (!document.hidden) {
        for (const [cara, duracion] of siguiente()) {
          poner(cara);
          await esperar(duracion);
        }
        poner(null);
      }
      await esperar(2500 + Math.random() * 1500);
    }
  };

  animar();
})();
