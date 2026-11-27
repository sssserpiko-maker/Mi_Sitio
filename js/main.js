(() => {
  "use strict";

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js")
        .then((registration) => console.info("Service worker registrado:", registration.scope))
        .catch((error) => console.error("No se pudo registrar el service worker.", error));
    });
  }

  const THEME_KEY = "pixelforge-theme";
  const CART_KEY = "pixelforge-cart";
  const root = document.documentElement;
  const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "USD" });

  function setTheme(theme, persist = true) {
    const selectedTheme = theme === "light" ? "light" : "dark";
    root.dataset.theme = selectedTheme;
    document.querySelectorAll(".theme-toggle").forEach((button) => {
      const nextTheme = selectedTheme === "dark" ? "claro" : "oscuro";
      button.setAttribute("aria-label", `Cambiar a modo ${nextTheme}`);
      button.title = `Cambiar a modo ${nextTheme}`;
      const icon = button.querySelector(".theme-icon");
      if (icon) icon.textContent = selectedTheme === "dark" ? "☼" : "☾";
    });
    if (persist) localStorage.setItem(THEME_KEY, selectedTheme);
  }

  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) root.dataset.theme = savedTheme === "light" ? "light" : "dark";
  } catch (error) {
    console.error("No se pudo leer el tema guardado.", error);
  }
  setTheme(root.dataset.theme, false);

  document.querySelectorAll(".theme-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
  });

  document.querySelectorAll(".menu-toggle").forEach((button) => {
    const nav = document.getElementById(button.getAttribute("aria-controls"));
    if (!nav) return;
    button.addEventListener("click", () => {
      const isExpanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!isExpanded));
      button.setAttribute("aria-label", isExpanded ? "Abrir menú" : "Cerrar menú");
      nav.classList.toggle("is-open", !isExpanded);
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-label", "Abrir menú");
        nav.classList.remove("is-open");
      });
    });
  });

  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  function getCart() {
    const storedCart = localStorage.getItem(CART_KEY);
    if (!storedCart) return [];
    try {
      const parsedCart = JSON.parse(storedCart);
      if (!Array.isArray(parsedCart)) throw new TypeError("El carrito guardado no es una lista.");
      return parsedCart.filter((item) => {
        const valid = item && typeof item.id === "string" && Number.isInteger(item.quantity) && item.quantity > 0;
        if (!valid) console.error("Se descartó una entrada inválida del carrito.", item);
        return valid;
      });
    } catch (error) {
      console.error("El carrito guardado no es válido y se ha reiniciado.", error);
      localStorage.removeItem(CART_KEY);
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  }

  function updateCartBadge() {
    const count = getCart().reduce((total, item) => total + item.quantity, 0);
    document.querySelectorAll(".cart-count").forEach((badge) => {
      badge.textContent = String(count);
      badge.setAttribute("aria-label", `${count} ${count === 1 ? "producto" : "productos"}`);
    });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function renderProductCard(product) {
    const productUrl = `./producto.html?id=${encodeURIComponent(product.id)}`;
    const unavailable = product.stock < 1;
    return `
      <article class="product-card">
        <a class="product-image-link" href="${productUrl}" aria-label="Ver ${escapeHtml(product.nombre)}">
          <img class="product-image" src="${escapeHtml(product.imagen)}" alt="${escapeHtml(product.nombre)}" loading="lazy">
          ${product.destacado ? '<span class="product-badge">Destacado</span>' : ""}
        </a>
        <div class="product-card-body">
          <p class="product-category">${escapeHtml(product.categoria)}</p>
          <h3 class="product-title"><a href="${productUrl}">${escapeHtml(product.nombre)}</a></h3>
          <div class="product-price-row"><span class="product-price">${formatPrice(product.precio)}</span><span class="stock-note">${unavailable ? "Agotado" : `${product.stock} disponibles`}</span></div>
          <button class="add-to-cart" type="button" data-product-id="${escapeHtml(product.id)}" data-stock="${product.stock}" ${unavailable ? "disabled" : ""}>${unavailable ? "Sin stock" : "Añadir al carrito"}</button>
        </div>
      </article>`;
  }

  function formatPrice(price) {
    return money.format(price);
  }

  async function loadProducts() {
    const response = await fetch("./data/productos.json");
    if (!response.ok) throw new Error(`No se pudo cargar el catálogo (${response.status}).`);
    const products = await response.json();
    if (!Array.isArray(products)) throw new TypeError("El archivo de productos debe contener una lista.");
    return products;
  }

  function announce(message) {
    let region = document.getElementById("site-announcement");
    if (!region) {
      region = document.createElement("div");
      region.id = "site-announcement";
      region.className = "site-announcement";
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      document.body.append(region);
    }
    region.textContent = message;
    window.clearTimeout(announce.timeout);
    announce.timeout = window.setTimeout(() => region.remove(), 3200);
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest(".add-to-cart");
    if (!button || button.disabled) return;
    const productId = button.dataset.productId;
    const stock = Number(button.dataset.stock);
    const cart = getCart();
    const existing = cart.find((item) => item.id === productId);
    if (existing && existing.quantity >= stock) {
      announce("Ya alcanzaste el stock disponible de este producto.");
      return;
    }
    if (existing) existing.quantity += 1;
    else cart.push({ id: productId, quantity: 1 });
    saveCart(cart);
    announce("Producto añadido al carrito.");
  });

  window.PixelForge = {
    announce,
    escapeHtml,
    formatPrice,
    getCart,
    loadProducts,
    renderProductCard,
    saveCart
  };
  updateCartBadge();
})();
