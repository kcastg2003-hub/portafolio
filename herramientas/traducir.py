import json
import re
import sys
import urllib.parse
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DICCIONARIO = RAIZ / "JS" / "textos-en.json"
ATRIBUTOS = {"alt", "title", "placeholder", "aria-label"}
TEXTO_EN_JS = re.compile(r'\b(?:descripcion|estado|titulo|texto)\s*:\s*"([^"]+)"')


class Lector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.omitir = 0
        self.textos = []

    def agregar(self, texto):
        limpio = re.sub(r"\s+", " ", texto or "").strip()
        if re.search(r"[^\W\d_]", limpio):
            self.textos.append(limpio)

    def handle_starttag(self, etiqueta, atributos):
        if etiqueta in ("script", "style"):
            self.omitir += 1
        for nombre, valor in atributos:
            if nombre in ATRIBUTOS:
                self.agregar(valor)

    def handle_endtag(self, etiqueta):
        if etiqueta in ("script", "style"):
            self.omitir -= 1

    def handle_data(self, texto):
        if not self.omitir:
            self.agregar(texto)
            return
        for encontrado in TEXTO_EN_JS.findall(texto):
            self.agregar(encontrado)


def textos_del_sitio():
    encontrados = {}
    for pagina in sorted(RAIZ.glob("*.html")):
        lector = Lector()
        lector.feed(pagina.read_text(encoding="utf-8"))
        for texto in lector.textos:
            encontrados.setdefault(texto, pagina.name)
    return encontrados


def pedir(texto):
    consulta = urllib.parse.urlencode({"q": texto, "langpair": "es|en"})
    direccion = f"https://api.mymemory.translated.net/get?{consulta}"
    with urllib.request.urlopen(direccion, timeout=30) as respuesta:
        datos = json.load(respuesta)
    if str(datos.get("responseStatus")) != "200":
        raise RuntimeError(datos.get("responseDetails") or "sin respuesta")
    return datos["responseData"]["translatedText"].strip()


def partir(texto, limite=450):
    partes = [""]
    for frase in re.split(r"(?<=[.!?,;:]) ", texto):
        unida = f"{partes[-1]} {frase}".strip()
        if len(unida.encode()) > limite and partes[-1]:
            partes.append(frase)
        else:
            partes[-1] = unida
    return partes


def traducir(texto):
    inicio, centro, fin = re.fullmatch(r"([^\w¡¿\"]*)(.*?)([\s\-|↓↑]*)", texto).groups()
    mayusculas = centro.isupper()
    base = centro.capitalize() if mayusculas else centro
    nuevo = " ".join(pedir(parte) for parte in partir(base))
    return inicio + (nuevo.upper() if mayusculas else nuevo) + fin


def main():
    textos = json.loads(DICCIONARIO.read_text(encoding="utf-8"))
    faltan = {t: p for t, p in textos_del_sitio().items() if t not in textos}

    if "--revisar" in sys.argv:
        for texto, pagina in faltan.items():
            print(f"{pagina}: {texto}")
        print(f"Textos sin inglés: {len(faltan)}")
        return 1 if faltan else 0

    fallos = 0
    for texto, pagina in faltan.items():
        try:
            textos[texto] = traducir(texto)
            print(f"{pagina}: {texto} -> {textos[texto]}")
        except Exception as error:
            fallos += 1
            print(f"No se pudo traducir ({pagina}): {texto} [{error}]")

    if len(faltan) > fallos:
        contenido = json.dumps(textos, ensure_ascii=False, indent=2) + "\n"
        DICCIONARIO.write_text(contenido, encoding="utf-8")
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
