import { SavedProductMedia, useFavorites } from "./favorites.jsx";

const React = window.MicrophoneStoreReact;
const shop = window.MicrophoneStoreShop;

const groups = [
  ["compare-prices", "Цена и назначение", "Если для записи нужен отдельный интерфейс или кронштейн, учтите их стоимость при сравнении.", [
    ["Цена", "currentPrice"], ["Цена до скидки", "originalPrice"], ["Экономия", "saving"],
    ["Для каких задач", "use"], ["Описание", "description"],
  ]],
  ["compare-sound", "Параметры звука", "Направленность показывает, с каких сторон микрофон принимает звук. Максимальное звуковое давление помогает оценить, для каких громких источников он подходит.", [
    ["Тип капсюля", "type"], ["Направленность", "pattern"], ["Частотный диапазон", "response"],
    ["Отношение сигнал/шум", "snr"], ["Макс. звуковое давление", "maxSpl"], ["Формат записи по USB", "usbFormat"],
  ]],
  ["compare-connection", "Подключение", "Проверьте, как микрофон подключается к вашему устройству и можно ли слушать себя во время записи.", [
    ["Разъёмы", "connection"], ["Как подключить", "setup"], ["Питание по USB", "power"],
    ["Выход для наушников", "headphones"], ["Мониторинг", "monitoring"],
  ]],
  ["compare-equipment", "Управление и оснащение", "У моделей с USB и XLR проверьте, в каком режиме доступны регуляторы, подсветка и выход для наушников.", [
    ["Отключение звука", "mute"], ["Уровень микрофона", "gain"], ["Громкость наушников", "headphoneGain"],
    ["Подсветка", "lighting"], ["Крепление", "mount"], ["Комплектация", "kit"],
    ["Особенности", "highlights"], ["Источник данных", "source"],
  ]],
];

function ComparisonGuide() {
  return (
    <section className="shop-section shop-section--compact" aria-labelledby="compare-guide-title">
      <h2 className="mb-3" id="compare-guide-title">Как выбрать между моделями</h2>
      <div className="row row-cols-1 row-cols-lg-3 g-3">
        <div className="col">
          <article className="info-card">
            <h3>Один голос или несколько</h3>
            <p>Для одного ведущего начните с кардиоидной модели и говорите с её рабочей стороны. Для двух собеседников за одним столом проверьте, есть ли двунаправленный режим.</p>
          </article>
        </div>
        <div className="col">
          <article className="info-card">
            <h3>Компьютер или аудиоинтерфейс</h3>
            <p>При записи на компьютер проверьте разъём USB и комплектный кабель. Для XLR понадобятся кабель и аудиоинтерфейс или микшер с микрофонным входом.</p>
          </article>
        </div>
        <div className="col">
          <article className="info-card">
            <h3>Крепление и управление</h3>
            <p>Сверьте резьбу с вашим кронштейном. Если записываетесь в наушниках, проверьте выход для мониторинга. Для стримов пригодится быстрое отключение микрофона.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

function readDetails(item, detailsById) {
  const details = Object.prototype.hasOwnProperty.call(detailsById, item.id) ? detailsById[item.id] : {};
  const previousPrice = item.previousPrice == null ? details.previousPrice : item.previousPrice;
  const saving = previousPrice > item.price ? previousPrice - item.price : 0;
  return {
    ...details,
    currentPrice: shop.formatPrice(item.price),
    originalPrice: saving ? shop.formatPrice(previousPrice) : "",
    saving: saving ? shop.formatPrice(saving) : "",
    highlights: details.features ? details.features.join(" · ") : "",
  };
}

function ComparisonTable({ selected, detailsById }) {
  const columns = selected.map(item => ({ item, details: readDetails(item, detailsById) }));

  return (
    <div className="compare-scroll" role="region" aria-label="Таблица сравнения микрофонов" tabIndex={0}>
      <table className="compare-table" data-compare-table="">
        <caption className="visually-hidden">Характеристики выбранных микрофонов</caption>
        <thead>
          <tr>
            <th scope="col">Модель</th>
            {selected.map(item => (
              <th key={item.id} scope="col">
                <a className="compare-product" href={shop.productHref(item.id)}>
                  <SavedProductMedia item={item} />
                  <span>{item.name}</span>
                </a>
              </th>
            ))}
          </tr>
        </thead>
        {groups.map(([id, title, description, rows]) => (
          <tbody key={id}>
            <tr className="compare-group" id={id}>
              <th scope="rowgroup" colSpan={columns.length + 1}>
                {title}<span className="compare-group__description">{description}</span>
              </th>
            </tr>
            {rows.filter(([, field]) => field === "type" || field === "connection" || columns.some(({ details }) => details[field]))
              .map(([label, field]) => (
                <tr key={field}>
                  <th scope="row">{label}</th>
                  {columns.map(({ item, details }) => {
                    const value = details[field];
                    const fallback = field === "originalPrice" || field === "saving" ? "Без скидки" : "Не указано";
                    return (
                      <td key={item.id} className={field === "currentPrice" ? "compare-price" : undefined}>
                        {field === "source" && value ? (
                          <a className="shop-link" href={value}>Производитель</a>
                        ) : value || fallback}
                      </td>
                    );
                  })}
                </tr>
              ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

function ComparisonPage({ detailsById }) {
  const { useEffect, useState } = React;
  const { favorites } = useFavorites();
  const [excluded, setExcluded] = useState(() => new Set());
  const selected = favorites.filter(item => !excluded.has(item.id));

  useEffect(() => {
    const ids = new Set(favorites.map(item => item.id));
    setExcluded(current => {
      const remaining = [...current].filter(id => ids.has(id));
      return remaining.length === current.size ? current : new Set(remaining);
    });
  }, [favorites]);

  function selectProduct(id, checked) {
    setExcluded(current => {
      const next = new Set(current);
      if (checked) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (favorites.length < 2) {
    return (
      <p className="saved-products__empty" data-compare-empty="">
        Добавьте в избранное хотя бы два микрофона. <a className="shop-link" href="catalog.html">Перейти в каталог</a>
      </p>
    );
  }

  return (
    <div data-compare-ready="">
      <fieldset className="compare-options">
        <legend>Товары для сравнения</legend>
        <div className="compare-options__list" data-compare-options="">
          {favorites.map(item => (
            <label key={item.id} className="compare-option">
              <input
                type="checkbox"
                checked={!excluded.has(item.id)}
                onChange={event => selectProduct(item.id, event.target.checked)}
              />
              <span>{item.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {selected.length < 2 ? (
        <p className="saved-products__empty" data-compare-insufficient="" role="status">Отметьте хотя бы два микрофона для сравнения.</p>
      ) : (
        <div data-compare-results="">
          <nav className="compare-jump" aria-label="Разделы сравнения">
            {groups.map(([id, title]) => <a key={id} className="shop-link" href={"#" + id}>{title}</a>)}
          </nav>
          <ComparisonTable selected={selected} detailsById={detailsById} />
          <ComparisonGuide />
        </div>
      )}
    </div>
  );
}

const root = document.querySelector("[data-compare-section]");
if (root && React && shop) {
  const specifications = document.getElementById("compare-product-data");
  React.createRoot(root).render(<ComparisonPage detailsById={JSON.parse(specifications.textContent)} />);
}
