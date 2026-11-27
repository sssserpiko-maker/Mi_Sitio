(() => {
  "use strict";

  const container = document.getElementById("catalog-products");
  const searchInput = document.getElementById("search-input");
  const priceRange = document.getElementById("price-range");
  const priceValue = document.getElementById("price-value");
  const sortSelect = document.getElementById("sort-select");
  const resultCount = document.getElementById("results-count");
  const clearButton = document.getElementById("clear-filters");
  if (!container) return;

  let products = [];
  const params = new URLSearchParams(window.location.search);
  const requestedCategory = params.get("categoria");
  if (requestedCategory) {
    const categoryOption = document.querySelector(`input[name="category"][value="${CSS.escape(requestedCategory)}"]`);
    if (categoryOption) categoryOption.checked = true;
  }

  function selectedCategory() {
    return document.querySelector('input[name="category"]:checked')?.value || "";
  }

  function render() {
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    const category = selectedCategory();
    const maxPrice = Number(priceRange.value);
    const filtered = products.filter((product) => {
      const matchesText = `${product.nombre} ${product.descripcion} ${product.categoria}`.toLocaleLowerCase("es").includes(query);
      return matchesText && (!category || product.categoria === category) && product.precio <= maxPrice;
    });

    switch (sortSelect.value) {
      case "price-asc":
        filtered.sort((first, second) => first.precio - second.precio);
        break;
      case "price-desc":
        filtered.sort((first, second) => second.precio - first.precio);
        break;
      case "name":
        filtered.sort((first, second) => first.nombre.localeCompare(second.nombre, "es"));
        break;
      default:
        filtered.sort((first, second) => Number(second.destacado) - Number(first.destacado));
    }

    resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "producto encontrado" : "productos encontrados"}`;
    container.innerHTML = filtered.length
      ? filtered.map(window.PixelForge.renderProductCard).join("")
      : '<p class="empty-message">No encontramos productos con esos filtros. Prueba con otra búsqueda.</p>';
  }

  searchInput.addEventListener("input", render);
  document.querySelectorAll('input[name="category"]').forEach((input) => input.addEventListener("change", render));
  priceRange.addEventListener("input", () => {
    priceValue.textContent = window.PixelForge.formatPrice(Number(priceRange.value));
    render();
  });
  sortSelect.addEventListener("change", render);
  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    document.querySelector('input[name="category"][value=""]').checked = true;
    priceRange.value = priceRange.max;
    priceValue.textContent = window.PixelForge.formatPrice(Number(priceRange.value));
    sortSelect.value = "featured";
    render();
  });

  priceValue.textContent = window.PixelForge.formatPrice(Number(priceRange.value));
  window.PixelForge.loadProducts()
    .then((loadedProducts) => {
      products = loadedProducts;
      render();
    })
    .catch((error) => {
      console.error("No se pudo cargar el catálogo.", error);
      resultCount.textContent = "No se pudo cargar el catálogo";
      container.innerHTML = '<p class="error-message">No fue posible cargar los productos. Intenta actualizar la página.</p>';
    });
})();
