(() => {
  // js/order-history.jsx
  var React = window.MicrophoneStoreReact;
  var shop = window.MicrophoneStoreShop;
  var dateFormat = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short" });
  function OrderCard({ order, onRepeat }) {
    return /* @__PURE__ */ React.createElement("li", { className: "order-history__card" }, /* @__PURE__ */ React.createElement("header", { className: "order-history__header" }, /* @__PURE__ */ React.createElement("h3", null, "\u0417\u0430\u043A\u0430\u0437 \u2116", order.number), /* @__PURE__ */ React.createElement("time", { dateTime: order.createdAt }, dateFormat.format(new Date(order.createdAt)))), /* @__PURE__ */ React.createElement("ul", { className: "order-history__items" }, order.items.map((item, index) => /* @__PURE__ */ React.createElement("li", { key: item.id + ":" + index }, /* @__PURE__ */ React.createElement("span", null, item.name), /* @__PURE__ */ React.createElement("span", null, item.quantity, " \xD7 ", shop.formatPrice(item.price))))), /* @__PURE__ */ React.createElement("footer", { className: "order-history__footer" }, /* @__PURE__ */ React.createElement("strong", null, "\u0418\u0442\u043E\u0433\u043E ", shop.formatPrice(order.total)), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "btn btn-outline-primary",
        type: "button",
        "aria-label": "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C \u0437\u0430\u043A\u0430\u0437 \u2116" + order.number,
        onClick: () => onRepeat(order.number)
      },
      "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C \u0437\u0430\u043A\u0430\u0437"
    )));
  }
  function OrderHistory() {
    const { useEffect, useState } = React;
    const [orders, setOrders] = useState(shop.readOrders);
    const [repeated, setRepeated] = useState(false);
    useEffect(() => {
      function refresh() {
        setOrders(shop.readOrders());
      }
      function onStorage(event) {
        if (event.key === shop.cartKey || event.key === null) refresh();
      }
      window.addEventListener("storage", onStorage);
      window.addEventListener("pageshow", refresh);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener("pageshow", refresh);
      };
    }, []);
    function repeat(number) {
      setRepeated(shop.repeatOrder(number));
    }
    if (orders.length === 0) {
      return /* @__PURE__ */ React.createElement("p", { className: "saved-products__empty" }, "\u041E\u0444\u043E\u0440\u043C\u043B\u0435\u043D\u043D\u044B\u0435 \u0434\u0435\u043C\u043E-\u0437\u0430\u043A\u0430\u0437\u044B \u043F\u043E\u044F\u0432\u044F\u0442\u0441\u044F \u0437\u0434\u0435\u0441\u044C.");
    }
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("ol", { className: "saved-products" }, orders.map((order) => /* @__PURE__ */ React.createElement(OrderCard, { key: order.number, order, onRepeat: repeat }))), repeated && /* @__PURE__ */ React.createElement("p", { className: "mt-3 mb-0" }, /* @__PURE__ */ React.createElement("a", { className: "shop-link", href: "cart.html" }, "\u041F\u0435\u0440\u0435\u0439\u0442\u0438 \u0432 \u043A\u043E\u0440\u0437\u0438\u043D\u0443")));
  }
  var root = document.getElementById("order-history-root");
  if (root && React && shop) React.createRoot(root).render(/* @__PURE__ */ React.createElement(OrderHistory, null));
})();
