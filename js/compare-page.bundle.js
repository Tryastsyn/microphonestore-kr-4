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

  // js/compare-page.jsx
  var React2 = window.MicrophoneStoreReact;
  var shop2 = window.MicrophoneStoreShop;
  var groups = [
    ["compare-prices", "\u0426\u0435\u043D\u0430 \u0438 \u043D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435", "\u0415\u0441\u043B\u0438 \u0434\u043B\u044F \u0437\u0430\u043F\u0438\u0441\u0438 \u043D\u0443\u0436\u0435\u043D \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u044B\u0439 \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441 \u0438\u043B\u0438 \u043A\u0440\u043E\u043D\u0448\u0442\u0435\u0439\u043D, \u0443\u0447\u0442\u0438\u0442\u0435 \u0438\u0445 \u0441\u0442\u043E\u0438\u043C\u043E\u0441\u0442\u044C \u043F\u0440\u0438 \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u0438.", [
      ["\u0426\u0435\u043D\u0430", "currentPrice"],
      ["\u0426\u0435\u043D\u0430 \u0434\u043E \u0441\u043A\u0438\u0434\u043A\u0438", "originalPrice"],
      ["\u042D\u043A\u043E\u043D\u043E\u043C\u0438\u044F", "saving"],
      ["\u0414\u043B\u044F \u043A\u0430\u043A\u0438\u0445 \u0437\u0430\u0434\u0430\u0447", "use"],
      ["\u041E\u043F\u0438\u0441\u0430\u043D\u0438\u0435", "description"]
    ]],
    ["compare-sound", "\u041F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u044B \u0437\u0432\u0443\u043A\u0430", "\u041D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043D\u043E\u0441\u0442\u044C \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442, \u0441 \u043A\u0430\u043A\u0438\u0445 \u0441\u0442\u043E\u0440\u043E\u043D \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D \u043F\u0440\u0438\u043D\u0438\u043C\u0430\u0435\u0442 \u0437\u0432\u0443\u043A. \u041C\u0430\u043A\u0441\u0438\u043C\u0430\u043B\u044C\u043D\u043E\u0435 \u0437\u0432\u0443\u043A\u043E\u0432\u043E\u0435 \u0434\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u043F\u043E\u043C\u043E\u0433\u0430\u0435\u0442 \u043E\u0446\u0435\u043D\u0438\u0442\u044C, \u0434\u043B\u044F \u043A\u0430\u043A\u0438\u0445 \u0433\u0440\u043E\u043C\u043A\u0438\u0445 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u043E\u0432 \u043E\u043D \u043F\u043E\u0434\u0445\u043E\u0434\u0438\u0442.", [
      ["\u0422\u0438\u043F \u043A\u0430\u043F\u0441\u044E\u043B\u044F", "type"],
      ["\u041D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043D\u043E\u0441\u0442\u044C", "pattern"],
      ["\u0427\u0430\u0441\u0442\u043E\u0442\u043D\u044B\u0439 \u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D", "response"],
      ["\u041E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u0435 \u0441\u0438\u0433\u043D\u0430\u043B/\u0448\u0443\u043C", "snr"],
      ["\u041C\u0430\u043A\u0441. \u0437\u0432\u0443\u043A\u043E\u0432\u043E\u0435 \u0434\u0430\u0432\u043B\u0435\u043D\u0438\u0435", "maxSpl"],
      ["\u0424\u043E\u0440\u043C\u0430\u0442 \u0437\u0430\u043F\u0438\u0441\u0438 \u043F\u043E USB", "usbFormat"]
    ]],
    ["compare-connection", "\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435", "\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435, \u043A\u0430\u043A \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0430\u0435\u0442\u0441\u044F \u043A \u0432\u0430\u0448\u0435\u043C\u0443 \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0443 \u0438 \u043C\u043E\u0436\u043D\u043E \u043B\u0438 \u0441\u043B\u0443\u0448\u0430\u0442\u044C \u0441\u0435\u0431\u044F \u0432\u043E \u0432\u0440\u0435\u043C\u044F \u0437\u0430\u043F\u0438\u0441\u0438.", [
      ["\u0420\u0430\u0437\u044A\u0451\u043C\u044B", "connection"],
      ["\u041A\u0430\u043A \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u044C", "setup"],
      ["\u041F\u0438\u0442\u0430\u043D\u0438\u0435 \u043F\u043E USB", "power"],
      ["\u0412\u044B\u0445\u043E\u0434 \u0434\u043B\u044F \u043D\u0430\u0443\u0448\u043D\u0438\u043A\u043E\u0432", "headphones"],
      ["\u041C\u043E\u043D\u0438\u0442\u043E\u0440\u0438\u043D\u0433", "monitoring"]
    ]],
    ["compare-equipment", "\u0423\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u0438 \u043E\u0441\u043D\u0430\u0449\u0435\u043D\u0438\u0435", "\u0423 \u043C\u043E\u0434\u0435\u043B\u0435\u0439 \u0441 USB \u0438 XLR \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435, \u0432 \u043A\u0430\u043A\u043E\u043C \u0440\u0435\u0436\u0438\u043C\u0435 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0440\u0435\u0433\u0443\u043B\u044F\u0442\u043E\u0440\u044B, \u043F\u043E\u0434\u0441\u0432\u0435\u0442\u043A\u0430 \u0438 \u0432\u044B\u0445\u043E\u0434 \u0434\u043B\u044F \u043D\u0430\u0443\u0448\u043D\u0438\u043A\u043E\u0432.", [
      ["\u041E\u0442\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u0437\u0432\u0443\u043A\u0430", "mute"],
      ["\u0423\u0440\u043E\u0432\u0435\u043D\u044C \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u0430", "gain"],
      ["\u0413\u0440\u043E\u043C\u043A\u043E\u0441\u0442\u044C \u043D\u0430\u0443\u0448\u043D\u0438\u043A\u043E\u0432", "headphoneGain"],
      ["\u041F\u043E\u0434\u0441\u0432\u0435\u0442\u043A\u0430", "lighting"],
      ["\u041A\u0440\u0435\u043F\u043B\u0435\u043D\u0438\u0435", "mount"],
      ["\u041A\u043E\u043C\u043F\u043B\u0435\u043A\u0442\u0430\u0446\u0438\u044F", "kit"],
      ["\u041E\u0441\u043E\u0431\u0435\u043D\u043D\u043E\u0441\u0442\u0438", "highlights"],
      ["\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A \u0434\u0430\u043D\u043D\u044B\u0445", "source"]
    ]]
  ];
  function ComparisonGuide() {
    return /* @__PURE__ */ React2.createElement("section", { className: "shop-section shop-section--compact", "aria-labelledby": "compare-guide-title" }, /* @__PURE__ */ React2.createElement("h2", { className: "mb-3", id: "compare-guide-title" }, "\u041A\u0430\u043A \u0432\u044B\u0431\u0440\u0430\u0442\u044C \u043C\u0435\u0436\u0434\u0443 \u043C\u043E\u0434\u0435\u043B\u044F\u043C\u0438"), /* @__PURE__ */ React2.createElement("div", { className: "row row-cols-1 row-cols-lg-3 g-3" }, /* @__PURE__ */ React2.createElement("div", { className: "col" }, /* @__PURE__ */ React2.createElement("article", { className: "info-card" }, /* @__PURE__ */ React2.createElement("h3", null, "\u041E\u0434\u0438\u043D \u0433\u043E\u043B\u043E\u0441 \u0438\u043B\u0438 \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E"), /* @__PURE__ */ React2.createElement("p", null, "\u0414\u043B\u044F \u043E\u0434\u043D\u043E\u0433\u043E \u0432\u0435\u0434\u0443\u0449\u0435\u0433\u043E \u043D\u0430\u0447\u043D\u0438\u0442\u0435 \u0441 \u043A\u0430\u0440\u0434\u0438\u043E\u0438\u0434\u043D\u043E\u0439 \u043C\u043E\u0434\u0435\u043B\u0438 \u0438 \u0433\u043E\u0432\u043E\u0440\u0438\u0442\u0435 \u0441 \u0435\u0451 \u0440\u0430\u0431\u043E\u0447\u0435\u0439 \u0441\u0442\u043E\u0440\u043E\u043D\u044B. \u0414\u043B\u044F \u0434\u0432\u0443\u0445 \u0441\u043E\u0431\u0435\u0441\u0435\u0434\u043D\u0438\u043A\u043E\u0432 \u0437\u0430 \u043E\u0434\u043D\u0438\u043C \u0441\u0442\u043E\u043B\u043E\u043C \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435, \u0435\u0441\u0442\u044C \u043B\u0438 \u0434\u0432\u0443\u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043D\u044B\u0439 \u0440\u0435\u0436\u0438\u043C."))), /* @__PURE__ */ React2.createElement("div", { className: "col" }, /* @__PURE__ */ React2.createElement("article", { className: "info-card" }, /* @__PURE__ */ React2.createElement("h3", null, "\u041A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440 \u0438\u043B\u0438 \u0430\u0443\u0434\u0438\u043E\u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441"), /* @__PURE__ */ React2.createElement("p", null, "\u041F\u0440\u0438 \u0437\u0430\u043F\u0438\u0441\u0438 \u043D\u0430 \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440 \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0440\u0430\u0437\u044A\u0451\u043C USB \u0438 \u043A\u043E\u043C\u043F\u043B\u0435\u043A\u0442\u043D\u044B\u0439 \u043A\u0430\u0431\u0435\u043B\u044C. \u0414\u043B\u044F XLR \u043F\u043E\u043D\u0430\u0434\u043E\u0431\u044F\u0442\u0441\u044F \u043A\u0430\u0431\u0435\u043B\u044C \u0438 \u0430\u0443\u0434\u0438\u043E\u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441 \u0438\u043B\u0438 \u043C\u0438\u043A\u0448\u0435\u0440 \u0441 \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u043D\u044B\u043C \u0432\u0445\u043E\u0434\u043E\u043C."))), /* @__PURE__ */ React2.createElement("div", { className: "col" }, /* @__PURE__ */ React2.createElement("article", { className: "info-card" }, /* @__PURE__ */ React2.createElement("h3", null, "\u041A\u0440\u0435\u043F\u043B\u0435\u043D\u0438\u0435 \u0438 \u0443\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435"), /* @__PURE__ */ React2.createElement("p", null, "\u0421\u0432\u0435\u0440\u044C\u0442\u0435 \u0440\u0435\u0437\u044C\u0431\u0443 \u0441 \u0432\u0430\u0448\u0438\u043C \u043A\u0440\u043E\u043D\u0448\u0442\u0435\u0439\u043D\u043E\u043C. \u0415\u0441\u043B\u0438 \u0437\u0430\u043F\u0438\u0441\u044B\u0432\u0430\u0435\u0442\u0435\u0441\u044C \u0432 \u043D\u0430\u0443\u0448\u043D\u0438\u043A\u0430\u0445, \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0432\u044B\u0445\u043E\u0434 \u0434\u043B\u044F \u043C\u043E\u043D\u0438\u0442\u043E\u0440\u0438\u043D\u0433\u0430. \u0414\u043B\u044F \u0441\u0442\u0440\u0438\u043C\u043E\u0432 \u043F\u0440\u0438\u0433\u043E\u0434\u0438\u0442\u0441\u044F \u0431\u044B\u0441\u0442\u0440\u043E\u0435 \u043E\u0442\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u0430.")))));
  }
  function readDetails(item, detailsById) {
    const details = Object.prototype.hasOwnProperty.call(detailsById, item.id) ? detailsById[item.id] : {};
    const previousPrice = item.previousPrice == null ? details.previousPrice : item.previousPrice;
    const saving = previousPrice > item.price ? previousPrice - item.price : 0;
    return {
      ...details,
      currentPrice: shop2.formatPrice(item.price),
      originalPrice: saving ? shop2.formatPrice(previousPrice) : "",
      saving: saving ? shop2.formatPrice(saving) : "",
      highlights: details.features ? details.features.join(" \xB7 ") : ""
    };
  }
  function ComparisonTable({ selected, detailsById }) {
    const columns = selected.map((item) => ({ item, details: readDetails(item, detailsById) }));
    return /* @__PURE__ */ React2.createElement("div", { className: "compare-scroll", role: "region", "aria-label": "\u0422\u0430\u0431\u043B\u0438\u0446\u0430 \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u043E\u0432", tabIndex: 0 }, /* @__PURE__ */ React2.createElement("table", { className: "compare-table", "data-compare-table": "" }, /* @__PURE__ */ React2.createElement("caption", { className: "visually-hidden" }, "\u0425\u0430\u0440\u0430\u043A\u0442\u0435\u0440\u0438\u0441\u0442\u0438\u043A\u0438 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0445 \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u043E\u0432"), /* @__PURE__ */ React2.createElement("thead", null, /* @__PURE__ */ React2.createElement("tr", null, /* @__PURE__ */ React2.createElement("th", { scope: "col" }, "\u041C\u043E\u0434\u0435\u043B\u044C"), selected.map((item) => /* @__PURE__ */ React2.createElement("th", { key: item.id, scope: "col" }, /* @__PURE__ */ React2.createElement("a", { className: "compare-product", href: shop2.productHref(item.id) }, /* @__PURE__ */ React2.createElement(SavedProductMedia, { item }), /* @__PURE__ */ React2.createElement("span", null, item.name)))))), groups.map(([id, title, description, rows]) => /* @__PURE__ */ React2.createElement("tbody", { key: id }, /* @__PURE__ */ React2.createElement("tr", { className: "compare-group", id }, /* @__PURE__ */ React2.createElement("th", { scope: "rowgroup", colSpan: columns.length + 1 }, title, /* @__PURE__ */ React2.createElement("span", { className: "compare-group__description" }, description))), rows.filter(([, field]) => field === "type" || field === "connection" || columns.some(({ details }) => details[field])).map(([label, field]) => /* @__PURE__ */ React2.createElement("tr", { key: field }, /* @__PURE__ */ React2.createElement("th", { scope: "row" }, label), columns.map(({ item, details }) => {
      const value = details[field];
      const fallback = field === "originalPrice" || field === "saving" ? "\u0411\u0435\u0437 \u0441\u043A\u0438\u0434\u043A\u0438" : "\u041D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D\u043E";
      return /* @__PURE__ */ React2.createElement("td", { key: item.id, className: field === "currentPrice" ? "compare-price" : void 0 }, field === "source" && value ? /* @__PURE__ */ React2.createElement("a", { className: "shop-link", href: value }, "\u041F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C") : value || fallback);
    })))))));
  }
  function ComparisonPage({ detailsById }) {
    const { useEffect, useState } = React2;
    const { favorites } = useFavorites();
    const [excluded, setExcluded] = useState(() => /* @__PURE__ */ new Set());
    const selected = favorites.filter((item) => !excluded.has(item.id));
    useEffect(() => {
      const ids = new Set(favorites.map((item) => item.id));
      setExcluded((current) => {
        const remaining = [...current].filter((id) => ids.has(id));
        return remaining.length === current.size ? current : new Set(remaining);
      });
    }, [favorites]);
    function selectProduct(id, checked) {
      setExcluded((current) => {
        const next = new Set(current);
        if (checked) next.delete(id);
        else next.add(id);
        return next;
      });
    }
    if (favorites.length < 2) {
      return /* @__PURE__ */ React2.createElement("p", { className: "saved-products__empty", "data-compare-empty": "" }, "\u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u0432 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435 \u0445\u043E\u0442\u044F \u0431\u044B \u0434\u0432\u0430 \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u0430. ", /* @__PURE__ */ React2.createElement("a", { className: "shop-link", href: "catalog.html" }, "\u041F\u0435\u0440\u0435\u0439\u0442\u0438 \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433"));
    }
    return /* @__PURE__ */ React2.createElement("div", { "data-compare-ready": "" }, /* @__PURE__ */ React2.createElement("fieldset", { className: "compare-options" }, /* @__PURE__ */ React2.createElement("legend", null, "\u0422\u043E\u0432\u0430\u0440\u044B \u0434\u043B\u044F \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F"), /* @__PURE__ */ React2.createElement("div", { className: "compare-options__list", "data-compare-options": "" }, favorites.map((item) => /* @__PURE__ */ React2.createElement("label", { key: item.id, className: "compare-option" }, /* @__PURE__ */ React2.createElement(
      "input",
      {
        type: "checkbox",
        checked: !excluded.has(item.id),
        onChange: (event) => selectProduct(item.id, event.target.checked)
      }
    ), /* @__PURE__ */ React2.createElement("span", null, item.name))))), selected.length < 2 ? /* @__PURE__ */ React2.createElement("p", { className: "saved-products__empty", "data-compare-insufficient": "", role: "status" }, "\u041E\u0442\u043C\u0435\u0442\u044C\u0442\u0435 \u0445\u043E\u0442\u044F \u0431\u044B \u0434\u0432\u0430 \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u0430 \u0434\u043B\u044F \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F.") : /* @__PURE__ */ React2.createElement("div", { "data-compare-results": "" }, /* @__PURE__ */ React2.createElement("nav", { className: "compare-jump", "aria-label": "\u0420\u0430\u0437\u0434\u0435\u043B\u044B \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F" }, groups.map(([id, title]) => /* @__PURE__ */ React2.createElement("a", { key: id, className: "shop-link", href: "#" + id }, title))), /* @__PURE__ */ React2.createElement(ComparisonTable, { selected, detailsById }), /* @__PURE__ */ React2.createElement(ComparisonGuide, null)));
  }
  var root = document.querySelector("[data-compare-section]");
  if (root && React2 && shop2) {
    const specifications = document.getElementById("compare-product-data");
    React2.createRoot(root).render(/* @__PURE__ */ React2.createElement(ComparisonPage, { detailsById: JSON.parse(specifications.textContent) }));
  }
})();
