import { FavoriteButton, useFavorites } from "./favorites.jsx";
import { QuickView, RecentlyViewed, useRecentProducts } from "./catalog-preview.jsx";

const React = window.MicrophoneStoreReact;
const shop = window.MicrophoneStoreShop;

const currency = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});
const productOrder = new Intl.Collator("ru", { numeric: true });
const initialFilters = { q: "", category: "all", min: "", max: "", sort: "default" };
const categories = [
  ["all", "Все товары"],
  ["popular", "Популярные"],
  ["discount", "Со скидкой"],
];
const sorts = [
  ["default", "По умолчанию"],
  ["price-asc", "Сначала дешевле"],
  ["price-desc", "Сначала дороже"],
  ["name", "По названию"],
];

function readInitialProducts(catalog) {
  return Array.from(catalog.querySelectorAll("#catalog-grid > [data-price]"), (card) => {
    const image = card.querySelector(".product-card__image");
    const oldPrice = card.querySelector(".product-card__old-price");
    const badge = card.querySelector(".product-card__badge");
    const currentPrice = Number(card.dataset.price);
    return {
      id: card.id,
      currentPrice,
      price: oldPrice ? Number(oldPrice.textContent.replace(/\D/g, "")) : currentPrice,
      discount: badge ? Number(badge.textContent.replace(/\D/g, "")) : 0,
      inStock: true,
      popular: card.hasAttribute("data-popular"),
      name: card.querySelector(".product-card__title").textContent,
      description: card.querySelector(".product-card__description").textContent,
      specs: Array.from(card.querySelectorAll(".product-card__specs li"), (item) => item.textContent),
      image: image.getAttribute("src"),
      alt: image.alt,
      imageClass: image.className,
    };
  });
}

function readProducts(data, initialProducts) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Ожидался объект с товарами.");
  }
  const initialById = new Map(initialProducts.map(product => [product.id, product]));
  return Object.entries(data).sort(([a], [b]) => productOrder.compare(a, b)).map(([id, product]) => {
    if (!id.trim() || !product || typeof product.name !== "string" || !product.name.trim() ||
        !Number.isSafeInteger(product.price) || product.price < 0 ||
        !Number.isInteger(product.discount) || product.discount < 0 || product.discount > 100 ||
        typeof product.inStock !== "boolean") {
      throw new Error("Проверьте данные товара " + id + ".");
    }
    const { name, price, discount, inStock } = product;
    // Повторяем целочисленный расчёт скидки из Go.
    const saving = Math.floor(price / 100) * discount + Math.floor((price % 100) * discount / 100);
    return { ...initialById.get(id), id, name, price, discount, inStock, currentPrice: price - saving };
  });
}

function visibleProducts(products, filters) {
  const terms = filters.q.trim().toLocaleLowerCase("ru-RU").split(/\s+/);
  const min = filters.min === "" ? 0 : Number(filters.min);
  const max = filters.max === "" ? Infinity : Number(filters.max);
  const matches = products.filter(product => {
    const matchesCategory = filters.category === "all" ||
      (filters.category === "popular" ? product.popular : product.discount > 0);
    const text = [
      product.name, product.description, ...(product.specs ?? []),
      currency.format(product.currentPrice), product.discount ? currency.format(product.price) : "",
    ].join(" ").toLocaleLowerCase("ru-RU");
    return matchesCategory && product.currentPrice >= min && product.currentPrice <= max &&
      terms.every(term => text.includes(term));
  });
  if (filters.sort === "price-asc") matches.sort((a, b) => a.currentPrice - b.currentPrice);
  if (filters.sort === "price-desc") matches.sort((a, b) => b.currentPrice - a.currentPrice);
  if (filters.sort === "name") matches.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  return matches;
}

function ProductCard({ product, favorite, onPreview, hoverPaused, onResumeHover }) {
  const { id, name, image, alt, imageClass, description, specs, price, currentPrice, discount, inStock } = product;
  // Match the catalog links in shop.js, even if the shop script hasn't been updated yet.
  const anchor = /^product-\d+$/.test(id) ? id : "catalog-product-" + encodeURIComponent(id);
  return (
    <div className="col" id={anchor} data-product-id={id} data-price={currentPrice}>
      <article
        className="card product-card"
        data-preview-hover-paused={hoverPaused ? "" : undefined}
        onPointerMove={onResumeHover}
        onClick={event => {
          if (!event.target.closest("button, a, .compare-prompt")) {
            onPreview(product, event.currentTarget.querySelector("[data-quick-view]"));
          }
        }}
      >
        <div className="product-card__media">
          {image ? (
            <img className={imageClass} src={image} alt={alt} loading="lazy" decoding="async" />
          ) : (
            <i className="icon icon-mic saved-product__placeholder" aria-hidden="true" />
          )}
          {discount > 0 && (
            <span className="badge rounded-pill product-card__badge">
              <span className="visually-hidden">Скидка </span>−{discount}%
            </span>
          )}
        </div>
        <div className="card-body">
          <h3 className="product-card__title">
            <button
              className="product-card__preview"
              type="button"
              data-quick-view=""
              aria-haspopup="dialog"
              aria-label={"Быстрый просмотр — " + name}
              title="Быстрый просмотр"
              onClick={event => onPreview(product, event.currentTarget)}
            >
              {name}
            </button>
          </h3>
          {description && <p className="product-card__description">{description}</p>}
          {specs?.length > 0 && (
            <div className="product-card__specs">
              <ul>{specs.map(spec => <li key={spec}>{spec}</li>)}</ul>
            </div>
          )}
          <p className="product-card__price">
            <span>{currency.format(currentPrice)}</span>
            {discount > 0 && (
              <s className="product-card__old-price">
                <span className="visually-hidden">Прежняя цена </span>{currency.format(price)}
              </s>
            )}
          </p>
          <button
            className="btn btn-primary product-card__button"
            type="button"
            data-order=""
            data-product={name}
            aria-label={inStock ? "Заказать " + name : name + " — нет в наличии"}
            disabled={!inStock}
          >
            {inStock ? "Заказать" : "Нет в наличии"}
          </button>
          <div className="d-grid w-100 gap-2 mt-2">
            {favorite}
            <div data-catalog-cart="" />
          </div>
        </div>
      </article>
    </div>
  );
}

function Catalog({ initialProducts }) {
  const { useEffect, useLayoutEffect, useRef, useState } = React;
  const [products, setProducts] = useState(location.protocol === "file:" ? initialProducts : null);
  const [loadError, setLoadError] = useState(false);
  const [filters, setFilters] = useState(initialFilters);
  const [draft, setDraft] = useState({ min: "", max: "" });
  const [panelOpen, setPanelOpen] = useState(false);
  const [comparePromptId, setComparePromptId] = useState(null);
  const [previewId, setPreviewId] = useState(null);
  const [hoverPausedId, setHoverPausedId] = useState(null);
  const { favorites, toggleFavorite } = useFavorites();
  const { recent, remember } = useRecentProducts(products);
  const savedIds = new Set(favorites.map(product => product.id));
  const previewTrigger = useRef(null);
  const maxInput = useRef(null);
  const searchInput = useRef(null);
  const filterToggle = useRef(null);
  const form = useRef(null);
  const matches = visibleProducts(products ?? [], filters);
  const preview = previewId === null ? null : products.find(product => product.id === previewId);

  useEffect(() => {
    if (location.protocol === "file:") return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("products.json", { cache: "no-cache", signal: controller.signal });
        if (!response.ok) throw new Error("Ошибка загрузки каталога: " + response.status);
        setProducts(readProducts(await response.json(), initialProducts));
      } catch {
        if (!controller.signal.aborted) {
          setProducts(initialProducts);
          setLoadError(true);
        }
      }
    }
    load();
    return () => controller.abort();
  }, [initialProducts]);

  // Подключаем корзину и наблюдатель анимации к карточкам React.
  useLayoutEffect(() => {
    document.dispatchEvent(new Event("catalog:updated"));
  }, [products, filters]);

  useLayoutEffect(() => {
    if (!location.hash) return;
    try {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
    } catch (error) {
      if (!(error instanceof URIError)) throw error;
    }
  }, [products]);

  function toggleCatalogFavorite(product) {
    const count = toggleFavorite(product);
    if (count !== null) setComparePromptId(count >= 2 ? product.id : null);
  }

  function dismissComparePrompt(id) {
    setComparePromptId(current => current === id ? null : current);
  }

  function openPreview(product, trigger) {
    if (!shop) return;
    previewTrigger.current = trigger;
    setComparePromptId(null);
    if (trigger.hasAttribute("data-quick-view")) setHoverPausedId(product.id);
    setPreviewId(product.id);
    remember(product.id);
  }

  function closePreview() {
    setPreviewId(null);
    if (previewTrigger.current) previewTrigger.current.focus();
  }

  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters(current => ({ ...current, [name]: value }));
  }

  function changeRange(event) {
    const { name, value } = event.target;
    maxInput.current.setCustomValidity("");
    setDraft(current => ({ ...current, [name]: value }));
  }

  function applyRange(event) {
    event.preventDefault();
    const reversed = draft.min !== "" && draft.max !== "" && Number(draft.min) > Number(draft.max);
    maxInput.current.setCustomValidity(reversed ? "Верхняя граница должна быть не меньше нижней." : "");
    if (!form.current.reportValidity()) return;
    setFilters(current => ({ ...current, ...draft }));
    if (panelOpen && filterToggle.current.getClientRects().length) {
      if (form.current.contains(document.activeElement)) filterToggle.current.focus();
      setPanelOpen(false);
    }
  }

  function resetFilters(moveFocus = false) {
    maxInput.current.setCustomValidity("");
    setFilters(initialFilters);
    setDraft({ min: "", max: "" });
    if (moveFocus) searchInput.current.focus();
  }

  return (
    <>
      <aside className="col-lg-3">
        <button
          ref={filterToggle}
          className="btn btn-outline-primary w-100 d-lg-none catalog-filter-toggle"
          type="button"
          aria-expanded={panelOpen}
          aria-controls="filter-panel"
          onClick={() => setPanelOpen(open => !open)}
        >
          <i className="icon icon-sliders" aria-hidden="true" />Фильтры
        </button>
        <div className={"collapse d-lg-block catalog-sidebar mt-2 mt-lg-0" + (panelOpen ? " show" : "")} id="filter-panel">
          <div className="catalog-filters">
            <h2 className="h5 d-flex align-items-center gap-2 mb-3">
              <i className="icon icon-sliders" aria-hidden="true" />Фильтры
            </h2>
            <form id="catalog-filters" ref={form} onSubmit={applyRange} noValidate>
              <div className="row g-3">
                <fieldset className="col-sm-6 col-lg-12">
                  <legend>Категория</legend>
                  {categories.map(([value, label]) => (
                    <div className="form-check" key={value}>
                      <input
                        className="form-check-input"
                        type="radio"
                        name="category"
                        id={"category-" + value}
                        value={value}
                        checked={filters.category === value}
                        onChange={changeFilter}
                      />
                      <label className="form-check-label" htmlFor={"category-" + value}>{label}</label>
                    </div>
                  ))}
                </fieldset>
                <fieldset className="col-sm-6 col-lg-12">
                  <legend>Цена, ₽</legend>
                  <div className="row gx-2">
                    <div className="col-6">
                      <label className="form-label" htmlFor="price-from">От</label>
                      <input
                        className="form-control" id="price-from" name="min" type="number" inputMode="numeric"
                        min="0" placeholder="0" value={draft.min} onChange={changeRange}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label" htmlFor="price-to">До</label>
                      <input
                        ref={maxInput}
                        className="form-control" id="price-to" name="max" type="number" inputMode="numeric"
                        min="0" placeholder="5 000" value={draft.max} onChange={changeRange}
                      />
                    </div>
                  </div>
                </fieldset>
                <div className="col-12 d-flex flex-wrap gap-2">
                  <button className="btn btn-primary flex-grow-1" type="submit">Применить</button>
                  <button className="btn btn-outline-primary flex-grow-1" type="button" onClick={() => resetFilters()}>Сбросить</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </aside>

      <div className="col-lg-9">
        <h2 className="visually-hidden">Товары</h2>
        <div className="catalog-tools d-flex flex-column flex-sm-row align-items-stretch gap-2">
          <div className="input-group flex-grow-1">
            <label className="input-group-text" htmlFor="catalog-search">
              <i className="icon icon-search" aria-hidden="true" /><span className="visually-hidden">Поиск по каталогу</span>
            </label>
            <input
              ref={searchInput} className="form-control" id="catalog-search" form="catalog-filters"
              name="q" type="search" placeholder="Поиск по каталогу" value={filters.q} onChange={changeFilter}
            />
          </div>
          <label className="visually-hidden" htmlFor="catalog-sort">Сортировка</label>
          <select className="form-select" id="catalog-sort" name="sort" value={filters.sort} onChange={changeFilter}>
            {sorts.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
        </div>
        {loadError && <p className="mt-3 mb-2" role="status">Не удалось обновить каталог. Показаны сохранённые карточки.</p>}
        <p className="catalog-count mt-3 mb-2" id="catalog-count" role="status">
          {products === null ? "Загрузка каталога…" : `Показано ${matches.length} из ${products.length}`}
        </p>
        <div className="row products-grid row-cols-2 row-cols-lg-3 g-3 g-xl-4" id="catalog-grid" hidden={matches.length === 0}>
          {matches.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onPreview={openPreview}
              hoverPaused={hoverPausedId === product.id}
              onResumeHover={hoverPausedId === product.id && previewId === null ? () => setHoverPausedId(null) : undefined}
              favorite={
                <FavoriteButton
                  product={product}
                  saved={savedIds.has(product.id)}
                  compareCount={comparePromptId === product.id ? favorites.length : 0}
                  onToggle={toggleCatalogFavorite}
                  onDismiss={dismissComparePrompt}
                />
              }
            />
          ))}
        </div>
        {products !== null && matches.length === 0 && (
          <div className="catalog-empty" id="catalog-empty">
            {products.length === 0 ? <h3>В каталоге пока нет товаров</h3> : (
              <>
                <h3>Товары не найдены</h3>
                <p>Попробуйте другое название или диапазон цен.</p>
                <button className="btn btn-outline-primary" type="button" onClick={() => resetFilters(true)}>Сбросить фильтры</button>
              </>
            )}
          </div>
        )}
        <RecentlyViewed products={recent} onOpen={openPreview} />
        {preview && <QuickView key={preview.id} product={preview} onClose={closePreview} />}
      </div>
    </>
  );
}

const root = document.getElementById("catalog-root");
if (root && React) React.createRoot(root).render(<Catalog initialProducts={readInitialProducts(root)} />);
