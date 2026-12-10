const React = window.MicrophoneStoreReact;
const shop = window.MicrophoneStoreShop;
const recentKey = "shopproject.recently-viewed";
const recentLimit = 6;

function readRecentIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(recentKey));
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids.filter(id => typeof id === "string" && id.trim()))].slice(0, recentLimit);
  } catch {
    return null;
  }
}

export function useRecentProducts(products) {
  const { useEffect, useState } = React;
  const [ids, setIds] = useState(() => readRecentIds() || []);

  useEffect(() => {
    function refresh() {
      const current = readRecentIds();
      if (current) setIds(current);
    }

    function onStorage(event) {
      if (event.key === recentKey || event.key === null) refresh();
    }

    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  function remember(id) {
    const latest = readRecentIds() || ids;
    const updated = [id, ...latest.filter(previous => previous !== id)].slice(0, recentLimit);
    try {
      localStorage.setItem(recentKey, JSON.stringify(updated));
    } catch {
      // The list remains usable on the current page without browser storage.
    }
    setIds(updated);
  }

  const productsById = new Map((products || []).map(product => [product.id, product]));
  return { recent: ids.map(id => productsById.get(id)).filter(Boolean), remember };
}

function PreviewPhoto({ product, describe = false }) {
  const [failedSource, setFailedSource] = React.useState("");
  const source = product.image;

  return (
    <div className="saved-product__media">
      {source && source !== failedSource ? (
        <img
          className="saved-product__image"
          src={source}
          alt={describe ? product.alt : ""}
          onError={() => setFailedSource(source)}
        />
      ) : (
        <i className="icon icon-mic saved-product__placeholder" aria-hidden="true" />
      )}
    </div>
  );
}

export function QuickView({ product, onClose }) {
  const { useLayoutEffect, useRef, useState } = React;
  const dialog = useRef(null);
  const [message, setMessage] = useState("");

  useLayoutEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => {
      if (modal.open) modal.close();
    };
  }, []);

  function close() {
    dialog.current.close();
  }

  function addToCart() {
    const item = { id: product.id, name: product.name, price: product.currentPrice };
    if (product.image) item.image = product.image;
    const added = shop.addToCart(item);
    setMessage(added ? "Товар добавлен в корзину." : "Не удалось добавить товар в корзину.");
  }

  return (
    <dialog
      className="order-dialog quick-view"
      ref={dialog}
      aria-labelledby="quick-view-title"
      onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="modal-content">
        <header className="modal-header">
          <h2 className="modal-title" id="quick-view-title">{product.name}</h2>
          <button className="btn-close" type="button" aria-label="Закрыть быстрый просмотр" onClick={close} />
        </header>
        <div className="modal-body quick-view__body">
          <PreviewPhoto product={product} describe />
          <div className="quick-view__details">
            {product.description && <p>{product.description}</p>}
            {product.specs && product.specs.length > 0 && (
              <ul>{product.specs.map(spec => <li key={spec}>{spec}</li>)}</ul>
            )}
            <p className="product-card__price">
              <strong>{shop.formatPrice(product.currentPrice)}</strong>
              {product.discount > 0 && <s className="product-card__old-price">{shop.formatPrice(product.price)}</s>}
            </p>
            <p>{product.inStock ? "В наличии" : "Нет в наличии"}</p>
          </div>
        </div>
        <footer className="modal-footer quick-view__footer">
          <p role="status">{message}</p>
          <button className="btn btn-primary" type="button" onClick={addToCart} disabled={!product.inStock}>В корзину</button>
        </footer>
      </div>
    </dialog>
  );
}

export function RecentlyViewed({ products, onOpen }) {
  if (products.length === 0) return null;

  return (
    <section className="recent-products" aria-labelledby="recent-products-title">
      <h2 id="recent-products-title">Недавно просмотренные</h2>
      <ul className="saved-products recent-products__list">
        {products.map(product => (
          <li key={product.id}>
            <button type="button" className="recent-products__item" aria-haspopup="dialog" onClick={event => onOpen(product, event.currentTarget)}>
              <PreviewPhoto product={product} />
              <span>{product.name}</span>
              <strong className="saved-product__price">{shop.formatPrice(product.currentPrice)}</strong>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
