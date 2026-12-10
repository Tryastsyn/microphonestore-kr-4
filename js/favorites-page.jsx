import { SavedProductMedia, useFavorites } from "./favorites.jsx";

const React = window.MicrophoneStoreReact;
const shop = window.MicrophoneStoreShop;

function FavoriteCard({ item, onRemove }) {
  return (
    <li className="saved-product">
      <a className="saved-product__link" href={shop.productHref(item.id)}>
        <SavedProductMedia item={item} />
        <div className="saved-product__details">
          <h2 className="saved-product__title">{item.name}</h2>
          <p className="saved-product__price">{shop.formatPrice(item.price)}</p>
        </div>
      </a>
      <div className="saved-product__actions">
        <button className="btn btn-primary" type="button" onClick={() => shop.addToCart(item)}>В корзину</button>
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

function FavoritesPage() {
  const { useLayoutEffect, useRef } = React;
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
    const index = favorites.findIndex(item => item.id === id);
    if (removeFavorite(id) !== null) nextFocus.current = index;
  }

  if (favorites.length === 0) {
    return (
      <p className="saved-products__empty" data-shop-empty="">
        Здесь появятся сохранённые микрофоны. <a ref={emptyLink} className="shop-link" href="catalog.html">Перейти в каталог</a>
      </p>
    );
  }

  return (
    <ul className="saved-products saved-products--favorites" data-shop-list="favorites" ref={list}>
      {favorites.map(item => <FavoriteCard key={item.id} item={item} onRemove={remove} />)}
    </ul>
  );
}

const root = document.getElementById("favorites-root");
if (root && React && shop) React.createRoot(root).render(<FavoritesPage />);
