(() => {
  "use strict";

  const container = document.getElementById("cart-content");
  if (!container) return;

  let products = [];
  let feedback = "";

  function render() {
    const knownProducts = new Map(products.map((product) => [product.id, product]));
    let cart = window.PixelForge.getCart();
    const validCart = cart.filter((item) => {
      const product = knownProducts.get(item.id);
      if (!product) console.error(`El producto "${item.id}" del carrito ya no existe en el catálogo.`);
      return Boolean(product);
    });
    if (validCart.length !== cart.length) {
      window.PixelForge.saveCart(validCart);
      cart = validCart;
    }

    if (cart.length === 0) {
      container.innerHTML = `
        <section class="cart-empty">
          <span aria-hidden="true">⌑</span>
          <h2>Tu carrito está esperando su primer upgrade.</h2>
          <p>${feedback || "Explora el catálogo y encuentra tu próxima pieza favorita."}</p>
          <a class="button button-primary" href="./catalogo.html">Explorar catálogo <span aria-hidden="true">↗</span></a>
        </section>`;
      return;
    }

    const lines = cart.map((item) => {
      const product = knownProducts.get(item.id);
      const quantity = Math.min(item.quantity, product.stock);
      if (quantity !== item.quantity) item.quantity = quantity;
      return { item, product, quantity };
    }).filter((line) => line.quantity > 0);
    if (lines.length !== cart.length) window.PixelForge.saveCart(lines.map((line) => line.item));

    const subtotal = lines.reduce((total, line) => total + line.product.precio * line.quantity, 0);
    const totalQuantity = lines.reduce((total, line) => total + line.quantity, 0);
    container.innerHTML = `
      <section class="cart-items" aria-label="Productos en tu carrito">
        ${lines.map(({ item, product, quantity }) => `
          <article class="cart-item">
            <img class="cart-item-image" src="${window.PixelForge.escapeHtml(product.imagen)}" alt="">
            <div>
              <p class="cart-item-category">${window.PixelForge.escapeHtml(product.categoria)}</p>
              <h2><a href="./producto.html?id=${encodeURIComponent(product.id)}">${window.PixelForge.escapeHtml(product.nombre)}</a></h2>
              <p class="cart-item-price">${window.PixelForge.formatPrice(product.precio)} c/u</p>
            </div>
            <div class="cart-item-controls">
              <div class="quantity-control" aria-label="Cantidad">
                <button type="button" data-action="decrease" data-product-id="${window.PixelForge.escapeHtml(product.id)}" aria-label="Disminuir cantidad" ${quantity <= 1 ? "disabled" : ""}>−</button>
                <span>${quantity}</span>
                <button type="button" data-action="increase" data-product-id="${window.PixelForge.escapeHtml(product.id)}" aria-label="Aumentar cantidad" ${quantity >= product.stock ? "disabled" : ""}>+</button>
              </div>
              <button class="remove-item" type="button" data-action="remove" data-product-id="${window.PixelForge.escapeHtml(product.id)}">Eliminar</button>
            </div>
          </article>`).join("")}
      </section>
      <aside class="cart-summary">
        <h2>Resumen del pedido</h2>
        <p class="summary-line"><span>Productos (${totalQuantity})</span><span>${window.PixelForge.formatPrice(subtotal)}</span></p>
        <p class="summary-line"><span>Envío</span><span>Gratis</span></p>
        <p class="summary-line summary-total"><span>Total</span><span>${window.PixelForge.formatPrice(subtotal)}</span></p>
        <p class="cart-note">Compra de demostración. No se realizará ningún cobro.</p>
        <button class="button button-primary" type="button" data-action="checkout">Simular compra <span aria-hidden="true">↗</span></button>
        <button class="clear-cart" type="button" data-action="clear">Vaciar carrito</button>
        <p class="cart-feedback" role="status">${window.PixelForge.escapeHtml(feedback)}</p>
      </aside>`;
  }

  container.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    const productId = button.dataset.productId;
    const cart = window.PixelForge.getCart();
    const item = cart.find((entry) => entry.id === productId);

    if (action === "increase" && item) {
      const product = products.find((entry) => entry.id === productId);
      if (product && item.quantity < product.stock) item.quantity += 1;
      window.PixelForge.saveCart(cart);
    } else if (action === "decrease" && item) {
      if (item.quantity > 1) item.quantity -= 1;
      window.PixelForge.saveCart(cart);
    } else if (action === "remove" && item) {
      window.PixelForge.saveCart(cart.filter((entry) => entry.id !== productId));
      feedback = "";
    } else if (action === "clear") {
      window.PixelForge.saveCart([]);
      feedback = "";
    } else if (action === "checkout") {
      feedback = "¡Compra simulada con éxito! Gracias por elegir Pixel Forge.";
      window.PixelForge.saveCart([]);
    }
    render();
  });

  window.PixelForge.loadProducts()
    .then((loadedProducts) => {
      products = loadedProducts;
      render();
    })
    .catch((error) => {
      console.error("No se pudo cargar el carrito.", error);
      container.innerHTML = '<p class="error-message">No fue posible cargar los productos del carrito. Intenta actualizar la página.</p>';
    });
})();
