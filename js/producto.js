(() => {
  "use strict";

  const container = document.getElementById("product-detail");
  const productId = new URLSearchParams(window.location.search).get("id");
  if (!container) return;
  if (!productId) {
    window.location.replace("./404.html");
    return;
  }

  window.PixelForge.loadProducts()
    .then((products) => {
      const product = products.find((item) => item.id === productId);
      if (!product) {
        window.location.replace("./404.html");
        return;
      }

      document.title = `${product.nombre} | Pixel Forge`;
      container.innerHTML = `
        <a class="detail-back" href="./catalogo.html">← Volver al catálogo</a>
        <article class="detail-layout">
          <div class="detail-image-wrap"><img class="detail-image" src="${window.PixelForge.escapeHtml(product.imagen)}" alt="${window.PixelForge.escapeHtml(product.nombre)}"></div>
          <div class="detail-copy">
            <p class="product-category">${window.PixelForge.escapeHtml(product.categoria)}</p>
            <h1>${window.PixelForge.escapeHtml(product.nombre)}</h1>
            <span class="detail-price">${window.PixelForge.formatPrice(product.precio)}</span>
            <p class="detail-description">${window.PixelForge.escapeHtml(product.descripcion)}</p>
            <p class="detail-stock">${product.stock > 0 ? `${product.stock} unidades disponibles` : "Producto agotado"}</p>
            <button class="add-to-cart" type="button" data-product-id="${window.PixelForge.escapeHtml(product.id)}" data-stock="${product.stock}" ${product.stock < 1 ? "disabled" : ""}>${product.stock > 0 ? "Añadir al carrito" : "Sin stock"}</button>
          </div>
        </article>`;
    })
    .catch((error) => {
      console.error("No se pudo cargar el detalle del producto.", error);
      container.innerHTML = '<p class="error-message">No fue posible cargar este producto. Intenta actualizar la página.</p>';
    });
})();
