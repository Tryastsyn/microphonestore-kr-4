(() => {
  // js/favorites.jsx
  var React = window.MicrophoneStoreReact;
  var shop = window.MicrophoneStoreShop;
  function SavedProductMedia({ item }) {
    const [failedSource, setFailedSource] = React.useState("");
    const source = shop.productImage(item);
    return /* @__PURE__ */ React.createElement("div", { className: "saved-product__media" }, source && source !== failedSource ? /* @__PURE__ */ React.createElement("img", { className: "saved-product__image", src: source, alt: "", loading: "lazy", decoding: "async", onError: () => setFailedSource(source) }) : /* @__PURE__ */ React.createElement("i", { className: "icon icon-mic saved-product__placeholder", "aria-hidden": "true" }));
  }
  function useFavorites() {
    const { useEffect, useState } = React;
    const [favorites, setFavorites] = useState(() => shop ? shop.readFavorites() : []);
    useEffect(() => {
      if (!shop) return;
      function sync() {
        setFavorites(shop.readFavorites());
      }
      function syncFromStorage(event) {
        if (event.key === shop.favoritesKey || event.key === null) sync();
      }
      window.addEventListener("storage", syncFromStorage);
      window.addEventListener("pageshow", sync);
      return () => {
        window.removeEventListener("storage", syncFromStorage);
        window.removeEventListener("pageshow", sync);
      };
    }, []);
    function save(next, message) {
      if (!shop.saveFavorites(next, message)) return null;
      setFavorites(next);
      return next.length;
    }
    function toggleFavorite(product) {
      const current = shop.readFavorites();
      const saved = current.some((item2) => item2.id === product.id);
      const item = { id: product.id, name: product.name, price: product.currentPrice };
      if (product.image) item.image = product.image;
      if (product.discount > 0) item.previousPrice = product.price;
      const next = saved ? current.filter((item2) => item2.id !== product.id) : [...current, item];
      const message = saved ? "\u0422\u043E\u0432\u0430\u0440 \u0443\u0431\u0440\u0430\u043D \u0438\u0437 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E." : "\u0422\u043E\u0432\u0430\u0440 \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D \u0432 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435.";
      return save(next, message + (next.length >= 2 ? " \u0414\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u0435." : ""));
    }
    function removeFavorite(id) {
      return save(shop.readFavorites().filter((item) => item.id !== id), "\u0422\u043E\u0432\u0430\u0440 \u0443\u0434\u0430\u043B\u0451\u043D.");
    }
    return { favorites, toggleFavorite, removeFavorite };
  }

  // js/favorites-page.jsx
  var React2 = window.MicrophoneStoreReact;
  var shop2 = window.MicrophoneStoreShop;
  function FavoriteCard({ item, onRemove }) {
    return /* @__PURE__ */ React2.createElement("li", { className: "saved-product" }, /* @__PURE__ */ React2.createElement("a", { className: "saved-product__link", href: shop2.productHref(item.id) }, /* @__PURE__ */ React2.createElement(SavedProductMedia, { item }), /* @__PURE__ */ React2.createElement("div", { className: "saved-product__details" }, /* @__PURE__ */ React2.createElement("h2", { className: "saved-product__title" }, item.name), /* @__PURE__ */ React2.createElement("p", { className: "saved-product__price" }, shop2.formatPrice(item.price)))), /* @__PURE__ */ React2.createElement("div", { className: "saved-product__actions" }, /* @__PURE__ */ React2.createElement("button", { className: "btn btn-primary", type: "button", onClick: () => shop2.addToCart(item) }, "\u0412 \u043A\u043E\u0440\u0437\u0438\u043D\u0443"), /* @__PURE__ */ React2.createElement(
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
  function FavoritesPage() {
    const { useLayoutEffect, useRef } = React2;
    const { favorites, removeFavorite } = useFavorites();
    const list = useRef(null);
    const emptyLink = useRef(null);
    const nextFocus = useRef(null);
    useLayoutEffect(() => {
      document.dispatchEvent(new Event("favorites:rendered"));
      if (nextFocus.current === null) return;
      if (favorites.length === 0) {
        emptyLink.current.focus();
      } else {
        const buttons = list.current.querySelectorAll(".saved-product__remove");
        buttons[Math.min(nextFocus.current, buttons.length - 1)].focus();
      }
      nextFocus.current = null;
    }, [favorites]);
    function remove(id) {
      const index = favorites.findIndex((item) => item.id === id);
      if (removeFavorite(id) !== null) nextFocus.current = index;
    }
    if (favorites.length === 0) {
      return /* @__PURE__ */ React2.createElement("p", { className: "saved-products__empty", "data-shop-empty": "" }, "\u0417\u0434\u0435\u0441\u044C \u043F\u043E\u044F\u0432\u044F\u0442\u0441\u044F \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0435 \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u044B. ", /* @__PURE__ */ React2.createElement("a", { ref: emptyLink, className: "shop-link", href: "catalog.html" }, "\u041F\u0435\u0440\u0435\u0439\u0442\u0438 \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433"));
    }
    return /* @__PURE__ */ React2.createElement("ul", { className: "saved-products saved-products--favorites", "data-shop-list": "favorites", ref: list }, favorites.map((item) => /* @__PURE__ */ React2.createElement(FavoriteCard, { key: item.id, item, onRemove: remove })));
  }
  var root = document.getElementById("favorites-root");
  if (root && React2 && shop2) React2.createRoot(root).render(/* @__PURE__ */ React2.createElement(FavoritesPage, null));
})();
