const React = window.MicrophoneStoreReact;
const shop = window.MicrophoneStoreShop;
const dateFormat = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short" });

function OrderCard({ order, onRepeat }) {
  return (
    <li className="order-history__card">
      <header className="order-history__header">
        <h3>Заказ №{order.number}</h3>
        <time dateTime={order.createdAt}>{dateFormat.format(new Date(order.createdAt))}</time>
      </header>
      <ul className="order-history__items">
        {order.items.map((item, index) => (
          <li key={item.id + ":" + index}>
            <span>{item.name}</span>
            <span>{item.quantity} × {shop.formatPrice(item.price)}</span>
          </li>
        ))}
      </ul>
      <footer className="order-history__footer">
        <strong>Итого {shop.formatPrice(order.total)}</strong>
        <button
          className="btn btn-outline-primary"
          type="button"
          aria-label={"Повторить заказ №" + order.number}
          onClick={() => onRepeat(order.number)}
        >
          Повторить заказ
        </button>
      </footer>
    </li>
  );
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
    return <p className="saved-products__empty">Оформленные демо-заказы появятся здесь.</p>;
  }

  return (
    <>
      <ol className="saved-products">
        {orders.map(order => <OrderCard key={order.number} order={order} onRepeat={repeat} />)}
      </ol>
      {repeated && <p className="mt-3 mb-0"><a className="shop-link" href="cart.html">Перейти в корзину</a></p>}
    </>
  );
}

const root = document.getElementById("order-history-root");
if (root && React && shop) React.createRoot(root).render(<OrderHistory />);
