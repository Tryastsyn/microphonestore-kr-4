const React = window.MicrophoneStoreReact;
const shop = window.MicrophoneStoreShop;

export function SavedProductMedia({ item }) {
  const [failedSource, setFailedSource] = React.useState("");
  const source = shop.productImage(item);

  return (
    <div className="saved-product__media">
      {source && source !== failedSource ? (
        <img className="saved-product__image" src={source} alt="" loading="lazy" decoding="async" onError={() => setFailedSource(source)} />
      ) : (
        <i className="icon icon-mic saved-product__placeholder" aria-hidden="true" />
      )}
    </div>
  );
}

export function useFavorites() {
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
    const saved = current.some(item => item.id === product.id);
    const item = { id: product.id, name: product.name, price: product.currentPrice };
    if (product.image) item.image = product.image;
    if (product.discount > 0) item.previousPrice = product.price;
    const next = saved ? current.filter(item => item.id !== product.id) : [...current, item];
    const message = saved ? "Товар убран из избранного." : "Товар добавлен в избранное.";
    return save(next, message + (next.length >= 2 ? " Доступно сравнение." : ""));
  }

  function removeFavorite(id) {
    return save(shop.readFavorites().filter(item => item.id !== id), "Товар удалён.");
  }

  return { favorites, toggleFavorite, removeFavorite };
}

export function FavoriteButton({ product, saved, compareCount, onToggle, onDismiss }) {
  const { useEffect, useRef } = React;
  const group = useRef(null);
  const favoriteButton = useRef(null);
  const showPrompt = compareCount >= 2;

  useEffect(() => {
    if (!showPrompt) return;

    function closeOutside(event) {
      if (group.current && !group.current.contains(event.target)) onDismiss(product.id);
    }

    function closeOnEscape(event) {
      if (event.key !== "Escape") return;
      if (group.current && group.current.contains(document.activeElement)) favoriteButton.current.focus();
      onDismiss(product.id);
    }

    document.addEventListener("click", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("click", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [showPrompt, onDismiss, product.id]);

  if (!shop) return null;

  function closePrompt() {
    favoriteButton.current.focus();
    onDismiss(product.id);
  }

  return (
    <div className="catalog-favorite" ref={group}>
      <button
        ref={favoriteButton}
        className="btn btn-outline-primary w-100"
        type="button"
        data-catalog-favorite=""
        aria-label={"Избранное — " + product.name}
        aria-pressed={saved}
        onClick={() => onToggle(product)}
      >
        {saved ? "В избранном" : "В избранное"}
      </button>
      {showPrompt && (
        <div className="compare-prompt">
          <a className="shop-link" href="compare.html">Сравнить ({compareCount})</a>
          <button className="btn-close" type="button" aria-label="Закрыть подсказку сравнения" onClick={closePrompt} />
        </div>
      )}
    </div>
  );
}
