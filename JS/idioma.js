(() => {
  const raiz = document.documentElement;
  const atributos = ["alt", "title", "placeholder", "aria-label"];
  const carpeta = document.currentScript.src;

  const leer = () => {
    try {
      return localStorage.getItem("idioma");
    } catch {
      return null;
    }
  };

  const ingles = leer() === "en";
  raiz.lang = ingles ? "en" : "es";

  let textos = {};

  const buscar = (texto) => {
    const limpio = texto.replace(/\s+/g, " ").trim();
    if (!limpio) return null;
    if (Object.hasOwn(textos, limpio)) return textos[limpio];

    const render = limpio.match(/^Render de (.+)$/);
    if (render) return `Render of ${textos[render[1]] ?? render[1]}`;

    const contador = limpio.match(/^(.*) - (\d+) de (\d+)$/);
    if (!contador) return null;
    const [, nombre, actual, total] = contador;
    return `${textos[nombre] ?? nombre} - ${actual} of ${total}`;
  };

  const traducirTexto = (nodo) => {
    if (nodo.parentElement?.closest("script, style")) return;
    const nuevo = buscar(nodo.data);
    if (nuevo === null) return;
    const [inicio] = nodo.data.match(/^\s*/);
    const [fin] = nodo.data.match(/\s*$/);
    const completo = inicio + nuevo + fin;
    if (completo !== nodo.data) nodo.data = completo;
  };

  const traducirAtributos = (elemento) => {
    atributos.forEach((nombre) => {
      const valor = elemento.getAttribute(nombre);
      const nuevo = valor && buscar(valor);
      if (nuevo && nuevo !== valor) elemento.setAttribute(nombre, nuevo);
    });
  };

  const traducir = (nodo) => {
    if (nodo.nodeType === Node.TEXT_NODE) return traducirTexto(nodo);
    if (nodo.nodeType !== Node.ELEMENT_NODE) return;
    traducirAtributos(nodo);
    nodo.querySelectorAll("*").forEach(traducirAtributos);
    const recorrido = document.createTreeWalker(nodo, NodeFilter.SHOW_TEXT);
    while (recorrido.nextNode()) traducirTexto(recorrido.currentNode);
  };

  const vigilar = () => {
    new MutationObserver((cambios) => {
      cambios.forEach((cambio) => {
        if (cambio.type === "characterData") traducirTexto(cambio.target);
        else if (cambio.type === "attributes") traducirAtributos(cambio.target);
        else cambio.addedNodes.forEach(traducir);
      });
    }).observe(raiz, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: atributos,
    });
  };

  const ponerBoton = () => {
    const menu = document.getElementById("nav");
    if (!menu) return;
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "idioma";
    boton.setAttribute("aria-label", ingles ? "Cambiar a español" : "Switch to English");
    boton.innerHTML = `<b${ingles ? "" : ' class="activo"'}>ES</b><b${ingles ? ' class="activo"' : ""}>EN</b>`;
    boton.addEventListener("click", () => {
      try {
        localStorage.setItem("idioma", ingles ? "es" : "en");
      } catch {
        return;
      }
      location.reload();
    });
    menu.after(boton);
  };

  const paginaLista = new Promise((seguir) => {
    if (document.readyState !== "loading") seguir();
    else document.addEventListener("DOMContentLoaded", seguir);
  });

  paginaLista.then(ponerBoton);

  if (!ingles) return;

  const mostrar = () => raiz.classList.remove("traduciendo");
  raiz.classList.add("traduciendo");
  setTimeout(mostrar, 2000);

  const diccionario = fetch(new URL("textos-en.json", carpeta))
    .then((respuesta) => (respuesta.ok ? respuesta.json() : {}))
    .catch(() => ({}));

  Promise.all([diccionario, paginaLista]).then(([leidos]) => {
    textos = leidos;
    traducir(raiz);
    vigilar();
    mostrar();
  });
})();
