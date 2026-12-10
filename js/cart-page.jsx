import { SavedProductMedia } from "./favorites.jsx";

const React = window.MicrophoneStoreReact;
const shop = window.MicrophoneStoreShop;

function validQuantity(quantity) {
  return Number.isSafeInteger(quantity) && quantity > 0;
}

function QuantityControls({ item, onQuantityChange }) {
  const [draft, setDraft] = React.useState(null);
  const inputId = "cart-quantity-" + encodeURIComponent(item.id);

  function step(delta) {
    setDraft(null);
    onQuantityChange(item.id, quantity => quantity + delta);
  }

  function edit(event) {
    const { value, valueAsNumber } = event.currentTarget;
    setDraft(value);
    if (validQuantity(valueAsNumber)) onQuantityChange(item.id, () => valueAsNumber);
  }

  return (
    <div className="saved-product__quantity">
      <label htmlFor={inputId}>Количество</label>
      <div className="saved-product__stepper">
        <button
          className="btn btn-outline-primary saved-product__step"
          type="button"
          disabled={item.quantity <= 1}
          aria-label={"Уменьшить количество — " + item.name}
          onClick={() => step(-1)}
        >
          −
        </button>
        <input
          className="form-control"
          id={inputId}
          type="number"
          inputMode="numeric"
          min="1"
          max={Number.MAX_SAFE_INTEGER}
          step="1"
          value={draft === null ? String(item.quantity) : draft}
          aria-label={"Количество — " + item.name}
          onChange={edit}
          onBlur={() => setDraft(null)}
          onKeyDown={event => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
        />
        <button
          className="btn btn-outline-primary saved-product__step"
          type="button"
          disabled={item.quantity >= Number.MAX_SAFE_INTEGER}
          aria-label={"Увеличить количество — " + item.name}
          onClick={() => step(1)}
        >
          +
        </button>
      </div>
    </div>
  );
}

function CartItem({ item, onQuantityChange, onRemove }) {
  return (
    <li className="saved-product">
      <a className="saved-product__link" href={shop.productHref(item.id)}>
        <SavedProductMedia item={item} />
        <div className="saved-product__details">
          <h2 className="saved-product__title">{item.name}</h2>
          <p className="saved-product__price">
            {shop.formatPrice(item.price)}<small className="saved-product__unit"> за шт.</small>
          </p>
        </div>
      </a>
      <div className="saved-product__actions">
        <QuantityControls item={item} onQuantityChange={onQuantityChange} />
        <p className="saved-product__subtotal">
          <span>Сумма</span>
          <strong>{shop.formatPrice(item.price * item.quantity)}</strong>
        </p>
        <button
          className="btn btn-outline-primary saved-product__remove"
          type="button"
          aria-label={"Убрать — " + item.name}
          onClick={() => onRemove(item.id)}
        >
          Убрать
        </button>
      </div>
    </li>
  );
}

function CartPage() {
  const { useEffect, useLayoutEffect, useRef, useState } = React;
  const [cart, setCart] = useState(shop.readCart);
  const [placedOrder, setPlacedOrder] = useState(null);
  const list = useRef(null);
  const emptyLink = useRef(null);
  const nextFocus = useRef(null);
  const historyLink = useRef(null);
  const total = shop.cartTotal(cart);

  useEffect(() => {
    function sync() {
      setCart(shop.readCart());
    }

    function syncFromStorage(event) {
      if (event.key === shop.cartKey || event.key === null) sync();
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
    const currentCart = shop.readCart();
    const item = currentCart.find(product => product.id === id);
    if (!item) {
      setCart(currentCart);
      return;
    }
    const quantity = getQuantity(item.quantity);
    if (!validQuantity(quantity) || quantity === item.quantity) return;

    const next = currentCart.map(product => product.id === id ? { ...product, quantity } : product);
    if (shop.saveCart(next, "Количество обновлено.")) setCart(next);
  }

  function remove(id) {
    const next = shop.readCart().filter(item => item.id !== id);
    if (!shop.saveCart(next, "Товар удалён.")) return;
    nextFocus.current = cart.findIndex(item => item.id === id);
    setCart(next);
  }

  function checkout() {
    const order = shop.checkout();
    setCart(shop.readCart());
    if (order) setPlacedOrder(order.number);
  }

  return (
    <>
      <div>
        {cart.length === 0 ? (
          <p className="saved-products__empty" data-shop-empty="">
            Корзина пуста. <a ref={emptyLink} className="shop-link" href="catalog.html">Перейти в каталог</a>
          </p>
        ) : (
          <ul className="saved-products saved-products--cart" data-shop-list="cart" ref={list}>
            {cart.map(item => (
              <CartItem key={item.id} item={item} onQuantityChange={changeQuantity} onRemove={remove} />
            ))}
          </ul>
        )}
      </div>
      <aside className="cart-summary" aria-labelledby="cart-summary-title">
        <h2 id="cart-summary-title">Итого</h2>
        <output id="cart-total">{shop.formatPrice(total)}</output>
        {cart.length > 0 && (
          <button className="btn btn-primary w-100 mt-3" type="button" onClick={checkout}>Оформить демо-заказ</button>
        )}
        {placedOrder !== null && (
          <a className="shop-link cart-summary__history" ref={historyLink} href="account.html#order-history">
            Заказ №{placedOrder} в истории заказов
          </a>
        )}
      </aside>
    </>
  );
}

const root = document.getElementById("cart-root");
if (root && React && shop) React.createRoot(root).render(<CartPage />);
