(() => {
  // js/favorites.jsx
  var React = window.MicrophoneStoreReact;
  var shop = window.MicrophoneStoreShop;
  function SavedProductMedia({ item }) {
    const [failedSource, setFailedSource] = React.useState("");
    const source = shop.productImage(item);
    return /* @__PURE__ */ React.createElement("div", { className: "saved-product__media" }, source && source !== failedSource ? /* @__PURE__ */ React.createElement("img", { className: "saved-product__image", src: source, alt: "", loading: "lazy", decoding: "async", onError: () => setFailedSource(source) }) : /* @__PURE__ */ React.createElement("i", { className: "icon icon-mic saved-product__placeholder", "aria-hidden": "true" }));
  }

  // js/cart-page.jsx
  var React2 = window.MicrophoneStoreReact;
  var shop2 = window.MicrophoneStoreShop;
  function validQuantity(quantity) {
    return Number.isSafeInteger(quantity) && quantity > 0;
  }
  function QuantityControls({ item, onQuantityChange }) {
    const [draft, setDraft] = React2.useState(null);
    const inputId = "cart-quantity-" + encodeURIComponent(item.id);
    function step(delta) {
      setDraft(null);
      onQuantityChange(item.id, (quantity) => quantity + delta);
    }
    function edit(event) {
      const { value, valueAsNumber } = event.currentTarget;
      setDraft(value);
      if (validQuantity(valueAsNumber)) onQuantityChange(item.id, () => valueAsNumber);
    }
    return /* @__PURE__ */ React2.createElement("div", { className: "saved-product__quantity" }, /* @__PURE__ */ React2.createElement("label", { htmlFor: inputId }, "\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E"), /* @__PURE__ */ React2.createElement("div", { className: "saved-product__stepper" }, /* @__PURE__ */ React2.createElement(
      "button",
      {
        className: "btn btn-outline-primary saved-product__step",
        type: "button",
        disabled: item.quantity <= 1,
        "aria-label": "\u0423\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u2014 " + item.name,
        onClick: () => step(-1)
      },
      "\u2212"
    ), /* @__PURE__ */ React2.createElement(
      "input",
      {
        className: "form-control",
        id: inputId,
        type: "number",
        inputMode: "numeric",
        min: "1",
        max: Number.MAX_SAFE_INTEGER,
        step: "1",
        value: draft === null ? String(item.quantity) : draft,
        "aria-label": "\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u2014 " + item.name,
        onChange: edit,
        onBlur: () => setDraft(null),
        onKeyDown: (event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }
      }
    ), /* @__PURE__ */ React2.createElement(
      "button",
      {
        className: "btn btn-outline-primary saved-product__step",
        type: "button",
        disabled: item.quantity >= Number.MAX_SAFE_INTEGER,
        "aria-label": "\u0423\u0432\u0435\u043B\u0438\u0447\u0438\u0442\u044C \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u2014 " + item.name,
        onClick: () => step(1)
      },
      "+"
    )));
  }
  function CartItem({ item, onQuantityChange, onRemove }) {
    return /* @__PURE__ */ React2.createElement("li", { className: "saved-product" }, /* @__PURE__ */ React2.createElement("a", { className: "saved-product__link", href: shop2.productHref(item.id) }, /* @__PURE__ */ React2.createElement(SavedProductMedia, { item }), /* @__PURE__ */ React2.createElement("div", { className: "saved-product__details" }, /* @__PURE__ */ React2.createElement("h2", { className: "saved-product__title" }, item.name), /* @__PURE__ */ React2.createElement("p", { className: "saved-product__price" }, shop2.formatPrice(item.price), /* @__PURE__ */ React2.createElement("small", { className: "saved-product__unit" }, " \u0437\u0430 \u0448\u0442.")))), /* @__PURE__ */ React2.createElement("div", { className: "saved-product__actions" }, /* @__PURE__ */ React2.createElement(QuantityControls, { item, onQuantityChange }), /* @__PURE__ */ React2.createElement("p", { className: "saved-product__subtotal" }, /* @__PURE__ */ React2.createElement("span", null, "\u0421\u0443\u043C\u043C\u0430"), /* @__PURE__ */ React2.createElement("strong", null, shop2.formatPrice(item.price * item.quantity))), /* @__PURE__ */ React2.createElement(
      "button",
      {
        className: "btn btn-outline-primary saved-product__remove",
        type: "button",
        "aria-label": "\u0423\u0431\u0440\u0430\u0442\u044C \u2014 " + item.name,
        onClick: () => onRemove(item.id)
      },
      "\u0423\u0431\u0440\u0430\u0442\u044C"
    )));
  }
  function CartPage() {
    const { useEffect, useLayoutEffect, useRef, useState } = React2;
    const [cart, setCart] = useState(shop2.readCart);
    const [placedOrder, setPlacedOrder] = useState(null);
    const list = useRef(null);
    const emptyLink = useRef(null);
    const nextFocus = useRef(null);
    const historyLink = useRef(null);
    const total = shop2.cartTotal(cart);
    useEffect(() => {
      function sync() {
        setCart(shop2.readCart());
      }
      function syncFromStorage(event) {
        if (event.key === shop2.cartKey || event.key === null) sync();
      }
      window.addEventListener("pageshow", sync);
      window.addEventListener("storage", syncFromStorage);
      return () => {
        window.removeEventListener("pageshow", sync);
        window.removeEventListener("storage", syncFromStorage);
      };
    }, []);
    useLayoutEffect(() => {
      document.dispatchEvent(new Event("cart:rendered"));
      if (nextFocus.current === null) return;
      if (cart.length === 0) {
        emptyLink.current.focus();
      } else {
        const buttons = list.current.querySelectorAll(".saved-product__remove");
        buttons[Math.min(nextFocus.current, buttons.length - 1)].focus();
      }
      nextFocus.current = null;
    }, [cart]);
    useLayoutEffect(() => {
      if (placedOrder && historyLink.current) historyLink.current.focus();
    }, [placedOrder]);
    function changeQuantity(id, getQuantity) {
      const currentCart = shop2.readCart();
      const item = currentCart.find((product) => product.id === id);
      if (!item) {
        setCart(currentCart);
        return;
      }
      const quantity = getQuantity(item.quantity);
      if (!validQuantity(quantity) || quantity === item.quantity) return;
      const next = currentCart.map((product) => product.id === id ? { ...product, quantity } : product);
      if (shop2.saveCart(next, "\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u043E.")) setCart(next);
    }
    function remove(id) {
      const next = shop2.readCart().filter((item) => item.id !== id);
      if (!shop2.saveCart(next, "\u0422\u043E\u0432\u0430\u0440 \u0443\u0434\u0430\u043B\u0451\u043D.")) return;
      nextFocus.current = cart.findIndex((item) => item.id === id);
      setCart(next);
    }
    function checkout() {
      const order = shop2.checkout();
      setCart(shop2.readCart());
      if (order) setPlacedOrder(order.number);
    }
    return /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("div", null, cart.length === 0 ? /* @__PURE__ */ React2.createElement("p", { className: "saved-products__empty", "data-shop-empty": "" }, "\u041A\u043E\u0440\u0437\u0438\u043D\u0430 \u043F\u0443\u0441\u0442\u0430. ", /* @__PURE__ */ React2.createElement("a", { ref: emptyLink, className: "shop-link", href: "catalog.html" }, "\u041F\u0435\u0440\u0435\u0439\u0442\u0438 \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433")) : /* @__PURE__ */ React2.createElement("ul", { className: "saved-products saved-products--cart", "data-shop-list": "cart", ref: list }, cart.map((item) => /* @__PURE__ */ React2.createElement(CartItem, { key: item.id, item, onQuantityChange: changeQuantity, onRemove: remove })))), /* @__PURE__ */ React2.createElement("aside", { className: "cart-summary", "aria-labelledby": "cart-summary-title" }, /* @__PURE__ */ React2.createElement("h2", { id: "cart-summary-title" }, "\u0418\u0442\u043E\u0433\u043E"), /* @__PURE__ */ React2.createElement("output", { id: "cart-total" }, shop2.formatPrice(total)), cart.length > 0 && /* @__PURE__ */ React2.createElement("button", { className: "btn btn-primary w-100 mt-3", type: "button", onClick: checkout }, "\u041E\u0444\u043E\u0440\u043C\u0438\u0442\u044C \u0434\u0435\u043C\u043E-\u0437\u0430\u043A\u0430\u0437"), placedOrder !== null && /* @__PURE__ */ React2.createElement("a", { className: "shop-link cart-summary__history", ref: historyLink, href: "account.html#order-history" }, "\u0417\u0430\u043A\u0430\u0437 \u2116", placedOrder, " \u0432 \u0438\u0441\u0442\u043E\u0440\u0438\u0438 \u0437\u0430\u043A\u0430\u0437\u043E\u0432")));
  }
  var root = document.getElementById("cart-root");
  if (root && React2 && shop2) React2.createRoot(root).render(/* @__PURE__ */ React2.createElement(CartPage, null));
})();
