# Portafolio de Kevin Castellanos

Sitio publicado: https://kcastg2003-hub.github.io/portafolio/

## Idioma: español e inglés

El sitio tiene un botón **ES | EN** en el encabezado de todas las páginas.

- **Textos actuales:** ya están todos en inglés, traducidos uno por uno, incluidas las descripciones de Clay, Benito, Jhons y Mapi.
- **Secciones nuevas:** se escriben solo en español. Al llegar a `main`, GitHub traduce lo que falte con [MyMemory](https://mymemory.translated.net/), un servicio gratuito, y vuelve a publicar el sitio.
- **Correcciones:** si una traducción automática no convence, se cambia en [JS/textos-en.json](JS/textos-en.json) y no se vuelve a tocar.
- **Idioma inicial:** el sitio abre en español y recuerda lo que elija cada visitante.

### Al cambiar un texto

El diccionario busca cada texto por su versión exacta en español. Si se edita un texto que ya existía, cuenta como nuevo y se traduce otra vez de forma automática.

El texto que va dentro de una imagen o de un PDF no se traduce.

### Revisar o traducir desde el computador

Ver qué textos no tienen inglés todavía:

```bash
python3 herramientas/traducir.py --revisar
```

Traducir los que falten:

```bash
python3 herramientas/traducir.py
```

### Archivos

| Archivo | Para qué sirve |
|---|---|
| [JS/textos-en.json](JS/textos-en.json) | Diccionario: texto en español y su versión en inglés |
| [JS/idioma.js](JS/idioma.js) | Pone el botón y cambia los textos de la página |
| [CSS/idioma.css](CSS/idioma.css) | Estilo del botón |
| [herramientas/traducir.py](herramientas/traducir.py) | Encuentra los textos sin inglés y los traduce |
| [.github/workflows/traducir.yml](.github/workflows/traducir.yml) | Ejecuta la traducción cuando cambia una página en `main` |

Una página nueva necesita estas dos líneas antes de `</head>`:

```html
<link rel="stylesheet" href="CSS/idioma.css">
<script src="JS/idioma.js"></script>
```
