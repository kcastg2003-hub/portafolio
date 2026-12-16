var Gallery = (function() {
    var colors = ['#34495E', '#2E4053', '#283747', '#212F3C', '#1B2631', '#2C3E50', '#273746'];
    var scrollTimeId;
    var posLeft = 0;

    function Gallery(config) {
        this.list = $(config.list);
        this.items = this.list.find('li');
        this.itemWidth = this.items.outerWidth();
    };

    Gallery.prototype = {
        constructor: Gallery,

        init: function() {
            this.setGalleryWidth();
            this.setItemsColor();
            this.eventManager();

            return this;
        },

        eventManager: function() {
            var _this = this;

            $("html, body").on('mousewheel', function(event) {
                clearTimeout(scrollTimeId);
                scrollTimeId = setTimeout(onScrollEventHandler.bind(this, event, _this.itemWidth), 0);
            });
        },

        getRandomColor: function() {
            return colors[Math.floor(Math.random() * colors.length)];
        },

        setItemsColor: function() {
            var _this = this;

            $.each(this.items, function(index, item) {
                 item.style.backgroundColor = _this.getRandomColor();
            });
        },

        setGalleryWidth: function() {
            this.list.css('width', this.getGalleryWidth());
        },

        getGalleryWidth: function() {
            var width = 0;

            this.items.each(function(index, item) {
                width += $(this).outerWidth();
            });

            return width;
        }
    };

    function onScrollEventHandler(event, width) {
      if (event.deltaY > 0) {
        this.scrollLeft -= width / 2;
      } else {
        this.scrollLeft += width / 2;
      }
 
        // Firefox, please, stop it
         // if (navigator.userAgent.toLowerCase().indexOf('firefox') > -1) {
         //    if (event.originalEvent.detail > 0) {
         //        posLeft += width / 2;
         //        $('html').scrollLeft(posLeft);
         //    } else {
         //        posLeft -= width / 2;
         //        $('html').scrollLeft(posLeft);
         //    }
         // } else {
         //    if (event.originalEvent.wheelDelta > 0)  {
         //        this.body.scrollLeft -= width / 2;
         //    } else {
         //        this.body.scrollLeft += width / 2;
         //    }
         // }
        event.preventDefault();
    };

    return Gallery;
})();


//$(document).ready(function() {
//    var gallery = new Gallery({
//        list: '.gallery'
//    }).init();
//});



document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTOS DEL MODAL
    const modal = document.getElementById("modal");
    const modalImg = document.getElementById("modal-image");
    const modalTitle = document.getElementById("modal-title");
    const modalSubtitle = document.getElementById("modal-subtitle");
    const modalDesc = document.getElementById("modal-description");
    const closeBtn = document.querySelector(".close-button");

    // BOTONES DE NAVEGACIÓN
    const btnAnterior = document.getElementById("modal-prev");
    const btnSiguiente = document.getElementById("modal-next");

    // TARJETAS
    const tarjetas = Array.from(
        document.querySelectorAll(".front-page")
    );

    // ÍNDICE DE LA ILUSTRACIÓN ACTUAL
    let indiceActual = 0;

    // MOSTRAR UNA ILUSTRACIÓN
    function mostrarIlustracion(indice) {

        // Repetir la galería al llegar al principio o al final
        indiceActual = (indice + tarjetas.length) % tarjetas.length;

        const tarjeta = tarjetas[indiceActual];
        const tarjetaCompleta = tarjeta.closest(".card");

        // IMAGEN
        const estilo = window.getComputedStyle(tarjeta);
        const fondo = estilo.backgroundImage;
        const resultado = fondo.match(/url\(["']?(.*?)["']?\)/);

        if (resultado) {
            modalImg.src = resultado[1];
        }

        // TÍTULO
        const titulo = tarjeta.querySelector(".card-title");

        modalTitle.textContent = titulo
            ? titulo.textContent.trim()
            : "";

        // NÚMERO
        const subtitulo = tarjeta.querySelector(".card-subtitle");

        modalSubtitle.textContent = subtitulo
            ? subtitulo.textContent.trim()
            : "";

        // DESCRIPCIÓN
        const descripcion = tarjetaCompleta.querySelector(".card-description");

        modalDesc.innerHTML = descripcion
            ? descripcion.innerHTML
            : "";

    }

    // ABRIR ILUSTRACIONES DESDE LAS TARJETAS
    tarjetas.forEach((tarjeta, indice) => {

        tarjeta.addEventListener("click", () => {

            mostrarIlustracion(indice);

            modal.style.display = "flex";

        });

    });

    // RETROCEDER
    btnAnterior.addEventListener("click", () => {

        mostrarIlustracion(indiceActual - 1);

    });

    // AVANZAR
    btnSiguiente.addEventListener("click", () => {

        mostrarIlustracion(indiceActual + 1);

    });

    // NAVEGAR CON LAS FLECHAS DEL TECLADO
    document.addEventListener("keydown", (e) => {

        if (modal.style.display === "flex") {

            if (e.key === "ArrowLeft") {
                mostrarIlustracion(indiceActual - 1);
            }

            if (e.key === "ArrowRight") {
                mostrarIlustracion(indiceActual + 1);
            }

        }

    });

    // CERRAR MODAL
    closeBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    // CERRAR AL HACER CLIC FUERA
    modal.addEventListener("click", (e) => {

        if (e.target === modal) {
            modal.style.display = "none";
        }

    });

    // CERRAR CON ESCAPE
    document.addEventListener("keydown", (e) => {

        if (e.key === "Escape") {
            modal.style.display = "none";
        }

    });

});
