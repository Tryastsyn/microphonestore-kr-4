// Preserve existing links while supporting any product ID entered in Go.
function shopProductAnchor(id) {
  return /^product-\d+$/.test(id) ? id : "catalog-product-" + encodeURIComponent(id);
}

(() => {
  const status = document.querySelector("[data-shop-status]");
  const cartBadge = document.querySelector("[data-cart-count]");
  const cartLink = cartBadge && cartBadge.closest("a");
  const catalog = document.getElementById("catalog-root");
  const price = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });
  const key = name => "shopproject." + name;

  function read(name, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key(name)));
      if (value === null) return fallback;
      return value;
    } catch {
      return fallback;
    }
  }

  function save(name, value, message) {
    try {
      localStorage.setItem(key(name), JSON.stringify(value));
    } catch {
      if (status) status.textContent = "Не удалось сохранить данные в этом браузере.";
      return false;
    }
    if (status) status.textContent = message;
    return true;
  }

  function validProducts(entries, withQuantity = false) {
    if (!Array.isArray(entries)) return [];
    return entries.filter(item =>
      item && typeof item.id === "string" && item.id.trim() && typeof item.name === "string" &&
      Number.isFinite(item.price) && item.price >= 0 &&
      (!withQuantity || (Number.isSafeInteger(item.quantity) && item.quantity > 0))
    );
  }

  function readCommerce() {
    const stored = read("cart", []);
    // Older versions saved the cart as an array.
    if (Array.isArray(stored)) return { cart: validProducts(stored, true), orders: [] };
    const orders = Array.isArray(stored.orders) ? stored.orders.filter(order =>
      order && Number.isSafeInteger(order.number) && order.number > 0 &&
      typeof order.createdAt === "string" && Number.isFinite(Date.parse(order.createdAt)) &&
      Number.isFinite(order.total) && order.total >= 0 &&
      Array.isArray(order.items) && order.items.length > 0 &&
      validProducts(order.items, true).length === order.items.length
    ) : [];
    return { cart: validProducts(stored.cart, true), orders };
  }

  function saveCommerce(cart, orders, message) {
    // Save the order and empty the cart in one write.
    if (!save("cart", orders.length ? { cart, orders } : cart, message)) return false;
    updateCartBadge(cart);
    return true;
  }

  function node(tag, classes, text = "") {
    const el = document.createElement(tag);
    el.className = classes;
    el.textContent = text;
    return el;
  }

  function button(label, action, variant = "btn-outline-primary") {
    const el = node("button", "btn " + variant, label);
    el.type = "button";
    el.addEventListener("click", action);
    return el;
  }

  function mergeCart(cart, products) {
    const next = new Map(cart.map(item => [item.id, item]));
    for (const product of products) {
      const current = next.get(product.id);
      const quantity = (current ? current.quantity : 0) + product.quantity;
      if (!Number.isSafeInteger(quantity)) {
        if (status) status.textContent = "Слишком большое количество товара.";
        return null;
      }
      next.set(product.id, { ...current, ...product, quantity });
    }
    return [...next.values()];
  }

  function addToCart(product) {
    const { cart, orders } = readCommerce();
    const next = mergeCart(cart, [{ ...product, quantity: 1 }]);
    return next !== null && saveCommerce(next, orders, "Товар добавлен в корзину.");
  }

  function cartTotal(cart) {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  function checkout() {
    const { cart, orders } = readCommerce();
    if (cart.length === 0) return null;
    const total = cartTotal(cart);
    const number = orders.reduce((max, order) => Math.max(max, order.number), 0) + 1;
    if (!Number.isFinite(total) || !Number.isSafeInteger(number)) {
      if (status) status.textContent = "Не удалось рассчитать сумму заказа.";
      return null;
    }
    const order = { number, createdAt: new Date().toISOString(), items: cart, total };
    return saveCommerce([], [order, ...orders], "Демо-заказ №" + number + " сохранён.") ? order : null;
  }

  function repeatOrder(number) {
    const { cart, orders } = readCommerce();
    const order = orders.find(item => item.number === number);
    if (!order) return false;
    const next = mergeCart(cart, order.items);
    return next !== null && saveCommerce(next, orders, "Товары из заказа добавлены в корзину.");
  }

  function readFavorites() {
    return [...new Map(validProducts(read("favorites", [])).map(item => [item.id, item])).values()];
  }

  function catalogProductId(card) {
    const { productId } = card.dataset;
    return productId === undefined ? card.id : productId;
  }

  function readCatalogProduct(card) {
    const photo = card.querySelector(".product-card__image");
    const product = {
      id: catalogProductId(card),
      name: card.querySelector(".product-card__title").textContent.trim(),
      price: Number(card.dataset.price),
    };
    if (photo) product.image = photo.getAttribute("src");
    return product;
  }

  function setupCatalogActions() {
    if (!catalog) return;
    for (const card of catalog.querySelectorAll("#catalog-grid > [data-price]")) {
      const actions = card.querySelector("[data-catalog-cart], [data-catalog-actions]");
      if (!actions) continue;
      let add = actions.querySelector("[data-catalog-add]");
      if (!add) {
        add = button("В корзину", () => addToCart(readCatalogProduct(card)));
        add.classList.add("w-100");
        add.dataset.catalogAdd = "";
        actions.append(add);
      }
      add.disabled = card.querySelector("[data-order]").disabled;
    }
  }

  setupCatalogActions();
  document.addEventListener("catalog:updated", setupCatalogActions);

  function updateCartBadge(cart) {
    if (!cartLink) return;
    const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.hidden = quantity === 0;
    cartBadge.textContent = quantity > 99 ? "99+" : String(quantity);
    cartLink.setAttribute("aria-label", quantity ? "Корзина, количество товаров: " + quantity : "Корзина");
  }

  function productImage(item) {
    if (typeof item.image === "string" && /^images\/[\w.-]+\.(?:avif|webp|png|jpe?g)$/i.test(item.image)) return item.image;
    return /^product-\d+$/.test(item.id) ? "images/" + item.id + ".webp" : "";
  }

  function productHref(id) {
    return "catalog.html#" + encodeURIComponent(shopProductAnchor(id));
  }

  window.MicrophoneStoreShop = {
    readFavorites,
    saveFavorites: (entries, message) => save("favorites", entries, message),
    favoritesKey: key("favorites"),
    readCart: () => readCommerce().cart,
    saveCart: (entries, message) => saveCommerce(entries, readCommerce().orders, message),
    cartKey: key("cart"),
    cartTotal,
    checkout,
    readOrders: () => readCommerce().orders,
    repeatOrder,
    addToCart,
    productImage,
    productHref,
    formatPrice: price.format,
  };

  const profile = document.getElementById("profile-form");
  if (profile) {
    const name = document.getElementById("profile-name");
    const email = document.getElementById("profile-email");
    const saved = read("profile", {});
    name.value = typeof saved.name === "string" ? saved.name : "";
    email.value = typeof saved.email === "string" ? saved.email : "";
    profile.addEventListener("submit", event => {
      event.preventDefault();
      name.value = name.value.trim();
      if (profile.reportValidity()) save("profile", { name: name.value, email: email.value }, "Профиль сохранён.");
    });
  }

  function refreshCartBadge() {
    updateCartBadge(readCommerce().cart);
  }

  window.addEventListener("pageshow", refreshCartBadge);
  window.addEventListener("storage", event => {
    if (event.key === key("cart") || event.key === null) refreshCartBadge();
  });
  refreshCartBadge();
})();
