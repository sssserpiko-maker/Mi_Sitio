# Pixel Forge — hardware gamer

Catálogo multipágina responsive para una tienda ficticia de hardware y periféricos gamer. Está construido con HTML5 semántico, CSS modular y JavaScript vanilla; no requiere frameworks ni dependencias.

## Estructura

- `index.html`: portada, categorías y productos destacados.
- `catalogo.html`: catálogo con búsqueda, filtros por categoría y precio, y ordenamiento.
- `producto.html?id=...`: detalle dinámico de un producto.
- `carrito.html`: carrito persistido en `localStorage`, cantidades, eliminación y compra simulada.
- `contacto.html`: formulario con validación en tiempo real.
- `404.html`: página personalizada para rutas no encontradas.
- `css/`: variables de tema, estilos base, componentes y layouts por página.
- `data/productos.json`: catálogo de ocho productos.
- `img/`: ilustraciones SVG originales para los productos.
- `js/`: lógica compartida y módulos específicos de cada página.
- `manifest.json`, `sw.js` e `icons/`: instalación como PWA y recursos disponibles sin conexión.

## Ejecutar

1. Abre la carpeta del proyecto en Visual Studio Code.
2. Instala la extensión **Live Server** si aún no la tienes.
3. Haz clic derecho en `index.html` y selecciona **Open with Live Server**.

El servidor local es necesario para que `fetch()` pueda leer `data/productos.json`. También puedes servir la carpeta desde cualquier servidor estático compatible; todas las rutas del sitio son relativas.

## Instalar como PWA

- Publica el sitio mediante HTTPS o ejecútalo en `localhost`; no abras los archivos con `file://`.
- Al visitar el sitio por primera vez con conexión, el service worker guarda las páginas y recursos de la aplicación para que puedan abrirse sin conexión.
- En Chrome, usa **Instalar aplicación** desde el menú del navegador cuando aparezca disponible.
- El manifiesto y el service worker usan rutas relativas, por lo que también funcionan cuando el sitio está publicado en un subdirectorio.

## Funciones

- Tema oscuro/claro sincronizado entre páginas y guardado en `localStorage`.
- Menú responsive y contador global de unidades en el carrito.
- Búsqueda, categoría, precio máximo y ordenamiento en el catálogo.
- Carrito persistente con validación de stock y simulación de compra sin procesamiento de pagos.
- Validación de nombre, correo, asunto y mensaje en el formulario de contacto.
