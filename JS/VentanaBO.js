
$(document).ready(function () {

    let bocetos = [];
    let indiceBocetoActual = 0;

    const modal = document.getElementById("modal-boceto");
    const imagenAmpliada = document.getElementById("imagen-boceto-ampliada");
    const tituloBoceto = document.getElementById("titulo-boceto");

    // ========================================
    // CARGAR IMÁGENES DE LA GALERÍA
    // ========================================

$(".option").each(function () {

    const fondo = getComputedStyle(this)
        .getPropertyValue("--optionBackground").trim();

    const coincidencia = fondo.match(/url\(["']?(.*?)["']?\)/);

    if (!coincidencia) return;

    const rutaImagen = coincidencia[1];

    // Aplicar directamente la imagen como fondo de la tarjeta
    this.style.setProperty(
        "background-image",
        `url("${rutaImagen}")`,
        "important"
    );

    this.style.setProperty("background-size", "cover", "important");
    this.style.setProperty("background-position", "center", "important");
    this.style.setProperty("background-repeat", "no-repeat", "important");

    // Guardar información para el visor ampliado
    bocetos.push({
        imagen: rutaImagen,
        titulo: $(this).find(".main").text().trim() || "Portada"
    });

});


    // ========================================
    // SELECCIONAR Y ABRIR BOCETO
    // ========================================

    let esperaMouse;

    $(".option").on("pointerenter", function (event) {

        if (event.originalEvent.pointerType !== "mouse") return;

        clearTimeout(esperaMouse);

        esperaMouse = setTimeout(() => {
            $(".option").removeClass("active");
            $(this).addClass("active");
        }, 70);

    });

    $(".options").on("pointerleave", () => clearTimeout(esperaMouse));

    $(".option").click(function () {

        $(".option").removeClass("active");
        $(this).addClass("active");

        indiceBocetoActual = $(".option").index(this);

        actualizarBoceto();

        modal.style.display = "flex";

    });

    // ========================================
    // ACTUALIZAR VISOR
    // ========================================

    function actualizarBoceto() {

        const boceto = bocetos[indiceBocetoActual];

        imagenAmpliada.src = boceto.imagen;
        imagenAmpliada.alt = boceto.titulo;

        tituloBoceto.textContent =
            boceto.titulo + " - " +
            (indiceBocetoActual + 1) + " de " +
            bocetos.length;

    }

    // ========================================
    // BOCETO ANTERIOR
    // ========================================

    $("#boceto-anterior").click(function (event) {

        event.stopPropagation();

        indiceBocetoActual--;

        if (indiceBocetoActual < 0) {
            indiceBocetoActual = bocetos.length - 1;
        }

        actualizarBoceto();

    });

    // ========================================
    // BOCETO SIGUIENTE
    // ========================================

    $("#boceto-siguiente").click(function (event) {

        event.stopPropagation();

        indiceBocetoActual++;

        if (indiceBocetoActual >= bocetos.length) {
            indiceBocetoActual = 0;
        }

        actualizarBoceto();

    });

    // ========================================
    // CERRAR VISOR
    // ========================================

    function cerrarBoceto() {

        modal.style.display = "none";
        imagenAmpliada.src = "";

    }

    $("#cerrar-boceto").click(cerrarBoceto);

    $("#modal-boceto").click(function (event) {

        if (event.target === this) {
            cerrarBoceto();
        }

    });

    // ========================================
    // CERRAR CON ESCAPE
    // ========================================

    $(document).keydown(function (event) {

        if (event.key === "Escape" && modal.style.display === "flex") {
            cerrarBoceto();
        }

    });

});
