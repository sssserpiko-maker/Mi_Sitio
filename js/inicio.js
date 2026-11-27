(() => {
  "use strict";

  const productsContainer = document.getElementById("featured-products");
  if (!productsContainer) return;

  window.PixelForge.loadProducts()
    .then((products) => {
      const featured = products.filter((product) => product.destacado === true);
      productsContainer.innerHTML = featured.length
        ? featured.map(window.PixelForge.renderProductCard).join("")
        : '<p class="empty-message">Pronto tendremos nuevos productos destacados.</p>';
    })
    .catch((error) => {
      console.error("No se pudieron cargar los productos destacados.", error);
      productsContainer.innerHTML = '<p class="error-message">No fue posible cargar los productos. Intenta actualizar la página.</p>';
    });
})();
