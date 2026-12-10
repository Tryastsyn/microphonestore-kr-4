(() => {
    // js/favorites.jsx
    var React = window.MicrophoneStoreReact;
    var shop = window.MicrophoneStoreShop;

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

    function FavoriteButton({ product, saved, compareCount, onToggle, onDismiss }) {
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
        return /* @__PURE__ */ React.createElement("div", { className: "catalog-favorite", ref: group }, /* @__PURE__ */ React.createElement(
            "button", {
                ref: favoriteButton,
                className: "btn btn-outline-primary w-100",
                type: "button",
                "data-catalog-favorite": "",
                "aria-label": "\u0418\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435 \u2014 " + product.name,
                "aria-pressed": saved,
                onClick: () => onToggle(product)
            },
            saved ? "\u0412 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u043C" : "\u0412 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435"
        ), showPrompt && /* @__PURE__ */ React.createElement("div", { className: "compare-prompt" }, /* @__PURE__ */ React.createElement("a", { className: "shop-link", href: "compare.html" }, "\u0421\u0440\u0430\u0432\u043D\u0438\u0442\u044C (", compareCount, ")"), /* @__PURE__ */ React.createElement("button", { className: "btn-close", type: "button", "aria-label": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0443 \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F", onClick: closePrompt })));
    }

    // js/catalog-preview.jsx
    var React2 = window.MicrophoneStoreReact;
    var shop2 = window.MicrophoneStoreShop;
    var recentKey = "shopproject.recently-viewed";
    var recentLimit = 6;

    function readRecentIds() {
        try {
            const ids = JSON.parse(localStorage.getItem(recentKey));
            if (!Array.isArray(ids)) return [];
            return [...new Set(ids.filter((id) => typeof id === "string" && id.trim()))].slice(0, recentLimit);
        } catch {
            return null;
        }
    }

    function useRecentProducts(products) {
        const { useEffect, useState } = React2;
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
            const updated = [id, ...latest.filter((previous) => previous !== id)].slice(0, recentLimit);
            try {
                localStorage.setItem(recentKey, JSON.stringify(updated));
            } catch {}
            setIds(updated);
        }
        const productsById = new Map((products || []).map((product) => [product.id, product]));
        return { recent: ids.map((id) => productsById.get(id)).filter(Boolean), remember };
    }

    function PreviewPhoto({ product, describe = false }) {
        const [failedSource, setFailedSource] = React2.useState("");
        const source = product.image;
        return /* @__PURE__ */ React2.createElement("div", { className: "saved-product__media" }, source && source !== failedSource ? /* @__PURE__ */ React2.createElement(
            "img", {
                className: "saved-product__image",
                src: source,
                alt: describe ? product.alt : "",
                onError: () => setFailedSource(source)
            }
        ) : /* @__PURE__ */ React2.createElement("i", { className: "icon icon-mic saved-product__placeholder", "aria-hidden": "true" }));
    }

    function QuickView({ product, onClose }) {
        const { useLayoutEffect, useRef, useState } = React2;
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
            const added = shop2.addToCart(item);
            setMessage(added ? "\u0422\u043E\u0432\u0430\u0440 \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D \u0432 \u043A\u043E\u0440\u0437\u0438\u043D\u0443." : "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0434\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0442\u043E\u0432\u0430\u0440 \u0432 \u043A\u043E\u0440\u0437\u0438\u043D\u0443.");
        }
        return /* @__PURE__ */ React2.createElement(
            "dialog", {
                className: "order-dialog quick-view",
                ref: dialog,
                "aria-labelledby": "quick-view-title",
                onClose,
                onClick: (event) => {
                    if (event.target === event.currentTarget) close();
                }
            },
            /* @__PURE__ */
            React2.createElement("div", { className: "modal-content" }, /* @__PURE__ */ React2.createElement("header", { className: "modal-header" }, /* @__PURE__ */ React2.createElement("h2", { className: "modal-title", id: "quick-view-title" }, product.name), /* @__PURE__ */ React2.createElement("button", { className: "btn-close", type: "button", "aria-label": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0431\u044B\u0441\u0442\u0440\u044B\u0439 \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440", onClick: close })), /* @__PURE__ */ React2.createElement("div", { className: "modal-body quick-view__body" }, /* @__PURE__ */ React2.createElement(PreviewPhoto, { product, describe: true }), /* @__PURE__ */ React2.createElement("div", { className: "quick-view__details" }, product.description && /* @__PURE__ */ React2.createElement("p", null, product.description), product.specs && product.specs.length > 0 && /* @__PURE__ */ React2.createElement("ul", null, product.specs.map((spec) => /* @__PURE__ */ React2.createElement("li", { key: spec }, spec))), /* @__PURE__ */ React2.createElement("p", { className: "product-card__price" }, /* @__PURE__ */ React2.createElement("strong", null, shop2.formatPrice(product.currentPrice)), product.discount > 0 && /* @__PURE__ */ React2.createElement("s", { className: "product-card__old-price" }, shop2.formatPrice(product.price))), /* @__PURE__ */ React2.createElement("p", null, product.inStock ? "\u0412 \u043D\u0430\u043B\u0438\u0447\u0438\u0438" : "\u041D\u0435\u0442 \u0432 \u043D\u0430\u043B\u0438\u0447\u0438\u0438"))), /* @__PURE__ */ React2.createElement("footer", { className: "modal-footer quick-view__footer" }, /* @__PURE__ */ React2.createElement("p", { role: "status" }, message), /* @__PURE__ */ React2.createElement("button", { className: "btn btn-primary", type: "button", onClick: addToCart, disabled: !product.inStock }, "\u0412 \u043A\u043E\u0440\u0437\u0438\u043D\u0443")))
        );
    }

    function RecentlyViewed({ products, onOpen }) {
        if (products.length === 0) return null;
        return /* @__PURE__ */ React2.createElement("section", { className: "recent-products", "aria-labelledby": "recent-products-title" }, /* @__PURE__ */ React2.createElement("h2", { id: "recent-products-title" }, "\u041D\u0435\u0434\u0430\u0432\u043D\u043E \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u043D\u043D\u044B\u0435"), /* @__PURE__ */ React2.createElement("ul", { className: "saved-products recent-products__list" }, products.map((product) => /* @__PURE__ */ React2.createElement("li", { key: product.id }, /* @__PURE__ */ React2.createElement("button", { type: "button", className: "recent-products__item", "aria-haspopup": "dialog", onClick: (event) => onOpen(product, event.currentTarget) }, /* @__PURE__ */ React2.createElement(PreviewPhoto, { product }), /* @__PURE__ */ React2.createElement("span", null, product.name), /* @__PURE__ */ React2.createElement("strong", { className: "saved-product__price" }, shop2.formatPrice(product.currentPrice)))))));
    }

    // js/catalog.jsx
    var React3 = window.MicrophoneStoreReact;
    var shop3 = window.MicrophoneStoreShop;
    var currency = new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "RUB",
        maximumFractionDigits: 0
    });
    var productOrder = new Intl.Collator("ru", { numeric: true });
    var initialFilters = { q: "", category: "all", min: "", max: "", sort: "default" };
    var categories = [
        ["all", "\u0412\u0441\u0435 \u0442\u043E\u0432\u0430\u0440\u044B"],
        ["popular", "\u041F\u043E\u043F\u0443\u043B\u044F\u0440\u043D\u044B\u0435"],
        ["discount", "\u0421\u043E \u0441\u043A\u0438\u0434\u043A\u043E\u0439"]
    ];
    var sorts = [
        ["default", "\u041F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E"],
        ["price-asc", "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0434\u0435\u0448\u0435\u0432\u043B\u0435"],
        ["price-desc", "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0434\u043E\u0440\u043E\u0436\u0435"],
        ["name", "\u041F\u043E \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044E"]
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
                imageClass: image.className
            };
        });
    }

    function readProducts(data, initialProducts) {
        if (!data || typeof data !== "object" || Array.isArray(data)) {
            throw new Error("\u041E\u0436\u0438\u0434\u0430\u043B\u0441\u044F \u043E\u0431\u044A\u0435\u043A\u0442 \u0441 \u0442\u043E\u0432\u0430\u0440\u0430\u043C\u0438.");
        }
        const initialById = new Map(initialProducts.map((product) => [product.id, product]));
        return Object.entries(data).sort(([a], [b]) => productOrder.compare(a, b)).map(([id, product]) => {
            if (!id.trim() || !product || typeof product.name !== "string" || !product.name.trim() || !Number.isSafeInteger(product.price) || product.price < 0 || !Number.isInteger(product.discount) || product.discount < 0 || product.discount > 100 || typeof product.inStock !== "boolean") {
                throw new Error("\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u0442\u043E\u0432\u0430\u0440\u0430 " + id + ".");
            }
            const { name, price, discount, inStock } = product;
            const saving = Math.floor(price / 100) * discount + Math.floor(price % 100 * discount / 100);
            return {...initialById.get(id), id, name, price, discount, inStock, currentPrice: price - saving };
        });
    }

    function visibleProducts(products, filters) {
        const terms = filters.q.trim().toLocaleLowerCase("ru-RU").split(/\s+/);
        const min = filters.min === "" ? 0 : Number(filters.min);
        const max = filters.max === "" ? Infinity : Number(filters.max);
        const matches = products.filter((product) => {
            var _a;
            const matchesCategory = filters.category === "all" || (filters.category === "popular" ? product.popular : product.discount > 0);
            const text = [
                product.name,
                product.description,
                ...(_a = product.specs) != null ? _a : [],
                currency.format(product.currentPrice),
                product.discount ? currency.format(product.price) : ""
            ].join(" ").toLocaleLowerCase("ru-RU");
            return matchesCategory && product.currentPrice >= min && product.currentPrice <= max && terms.every((term) => text.includes(term));
        });
        if (filters.sort === "price-asc") matches.sort((a, b) => a.currentPrice - b.currentPrice);
        if (filters.sort === "price-desc") matches.sort((a, b) => b.currentPrice - a.currentPrice);
        if (filters.sort === "name") matches.sort((a, b) => a.name.localeCompare(b.name, "ru"));
        return matches;
    }

    function ProductCard({ product, favorite, onPreview }) {
        const { id, name, image, alt, imageClass, description, specs, price, currentPrice, discount, inStock } = product;
        const anchor = /^product-\d+$/.test(id) ? id : "catalog-product-" + encodeURIComponent(id);
        return /* @__PURE__ */ React3.createElement("div", { className: "col", id: anchor, "data-product-id": id, "data-price": currentPrice }, /* @__PURE__ */ React3.createElement("article", {
            className: "card product-card",
            onClick: (event) => {
                if (!event.target.closest("button, a, .compare-prompt")) {
                    onPreview(product, event.currentTarget.querySelector("[data-quick-view]"));
                }
            }
        }, /* @__PURE__ */ React3.createElement("div", { className: "product-card__media" }, image ? /* @__PURE__ */ React3.createElement("img", { className: imageClass, src: image, alt, loading: "lazy", decoding: "async" }) : /* @__PURE__ */ React3.createElement("i", { className: "icon icon-mic saved-product__placeholder", "aria-hidden": "true" }), discount > 0 && /* @__PURE__ */ React3.createElement("span", { className: "badge rounded-pill product-card__badge" }, /* @__PURE__ */ React3.createElement("span", { className: "visually-hidden" }, "\u0421\u043A\u0438\u0434\u043A\u0430 "), "\u2212", discount, "%")), /* @__PURE__ */ React3.createElement("div", { className: "card-body" }, /* @__PURE__ */ React3.createElement("h3", { className: "product-card__title" }, /* @__PURE__ */ React3.createElement(
            "button", {
                className: "product-card__preview",
                type: "button",
                "data-quick-view": "",
                "aria-haspopup": "dialog",
                "aria-label": "\u0411\u044B\u0441\u0442\u0440\u044B\u0439 \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 \u2014 " + name,
                title: "\u0411\u044B\u0441\u0442\u0440\u044B\u0439 \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440",
                onClick: (event) => onPreview(product, event.currentTarget)
            },
            name
        )), description && /* @__PURE__ */ React3.createElement("p", { className: "product-card__description" }, description), (specs == null ? void 0 : specs.length) > 0 && /* @__PURE__ */ React3.createElement("div", { className: "product-card__specs" }, /* @__PURE__ */ React3.createElement("ul", null, specs.map((spec) => /* @__PURE__ */ React3.createElement("li", { key: spec }, spec)))), /* @__PURE__ */ React3.createElement("p", { className: "product-card__price" }, /* @__PURE__ */ React3.createElement("span", null, currency.format(currentPrice)), discount > 0 && /* @__PURE__ */ React3.createElement("s", { className: "product-card__old-price" }, /* @__PURE__ */ React3.createElement("span", { className: "visually-hidden" }, "\u041F\u0440\u0435\u0436\u043D\u044F\u044F \u0446\u0435\u043D\u0430 "), currency.format(price))), /* @__PURE__ */ React3.createElement(
            "button", {
                className: "btn btn-primary product-card__button",
                type: "button",
                "data-order": "",
                "data-product": name,
                "aria-label": inStock ? "\u0417\u0430\u043A\u0430\u0437\u0430\u0442\u044C " + name : name + " \u2014 \u043D\u0435\u0442 \u0432 \u043D\u0430\u043B\u0438\u0447\u0438\u0438",
                disabled: !inStock
            },
            inStock ? "\u0417\u0430\u043A\u0430\u0437\u0430\u0442\u044C" : "\u041D\u0435\u0442 \u0432 \u043D\u0430\u043B\u0438\u0447\u0438\u0438"
        ), /* @__PURE__ */ React3.createElement("div", { className: "d-grid w-100 gap-2 mt-2" }, favorite, /* @__PURE__ */ React3.createElement("div", { "data-catalog-cart": "" })))));
    }

    function Catalog({ initialProducts }) {
        const { useEffect, useLayoutEffect, useRef, useState } = React3;
        const [products, setProducts] = useState(location.protocol === "file:" ? initialProducts : null);
        const [loadError, setLoadError] = useState(false);
        const [filters, setFilters] = useState(initialFilters);
        const [draft, setDraft] = useState({ min: "", max: "" });
        const [panelOpen, setPanelOpen] = useState(false);
        const [comparePromptId, setComparePromptId] = useState(null);
        const [previewId, setPreviewId] = useState(null);
        const { favorites, toggleFavorite } = useFavorites();
        const { recent, remember } = useRecentProducts(products);
        const savedIds = new Set(favorites.map((product) => product.id));
        const previewTrigger = useRef(null);
        const maxInput = useRef(null);
        const searchInput = useRef(null);
        const filterToggle = useRef(null);
        const form = useRef(null);
        const matches = visibleProducts(products != null ? products : [], filters);
        const preview = previewId === null ? null : products.find((product) => product.id === previewId);
        useEffect(() => {
            if (location.protocol === "file:") return;
            const controller = new AbortController();
            async function load() {
                try {
                    const response = await fetch("products.json", { cache: "no-cache", signal: controller.signal });
                    if (!response.ok) throw new Error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430: " + response.status);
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
        useLayoutEffect(() => {
            document.dispatchEvent(new Event("catalog:updated"));
        }, [products, filters]);
        useLayoutEffect(() => {
            var _a;
            if (!location.hash) return;
            try {
                (_a = document.getElementById(decodeURIComponent(location.hash.slice(1)))) == null ? void 0 : _a.scrollIntoView();
            } catch (error) {
                if (!(error instanceof URIError)) throw error;
            }
        }, [products]);

        function toggleCatalogFavorite(product) {
            const count = toggleFavorite(product);
            if (count !== null) setComparePromptId(count >= 2 ? product.id : null);
        }

        function dismissComparePrompt(id) {
            setComparePromptId((current) => current === id ? null : current);
        }

        function openPreview(product, trigger) {
            if (!shop3) return;
            previewTrigger.current = trigger;
            setComparePromptId(null);
            setPreviewId(product.id);
            remember(product.id);
        }

        function closePreview() {
            setPreviewId(null);
            if (previewTrigger.current) previewTrigger.current.focus();
        }

        function changeFilter(event) {
            const { name, value } = event.target;
            setFilters((current) => ({...current, [name]: value }));
        }

        function changeRange(event) {
            const { name, value } = event.target;
            maxInput.current.setCustomValidity("");
            setDraft((current) => ({...current, [name]: value }));
        }

        function applyRange(event) {
            event.preventDefault();
            const reversed = draft.min !== "" && draft.max !== "" && Number(draft.min) > Number(draft.max);
            maxInput.current.setCustomValidity(reversed ? "\u0412\u0435\u0440\u0445\u043D\u044F\u044F \u0433\u0440\u0430\u043D\u0438\u0446\u0430 \u0434\u043E\u043B\u0436\u043D\u0430 \u0431\u044B\u0442\u044C \u043D\u0435 \u043C\u0435\u043D\u044C\u0448\u0435 \u043D\u0438\u0436\u043D\u0435\u0439." : "");
            if (!form.current.reportValidity()) return;
            setFilters((current) => ({...current, ...draft }));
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
        return /* @__PURE__ */ React3.createElement(React3.Fragment, null, /* @__PURE__ */ React3.createElement("aside", { className: "col-lg-3" }, /* @__PURE__ */ React3.createElement(
            "button", {
                ref: filterToggle,
                className: "btn btn-outline-primary w-100 d-lg-none catalog-filter-toggle",
                type: "button",
                "aria-expanded": panelOpen,
                "aria-controls": "filter-panel",
                onClick: () => setPanelOpen((open) => !open)
            },
            /* @__PURE__ */
            React3.createElement("i", { className: "icon icon-sliders", "aria-hidden": "true" }),
            "\u0424\u0438\u043B\u044C\u0442\u0440\u044B"
        ), /* @__PURE__ */ React3.createElement("div", { className: "collapse d-lg-block catalog-sidebar mt-2 mt-lg-0" + (panelOpen ? " show" : ""), id: "filter-panel" }, /* @__PURE__ */ React3.createElement("div", { className: "catalog-filters" }, /* @__PURE__ */ React3.createElement("h2", { className: "h5 d-flex align-items-center gap-2 mb-3" }, /* @__PURE__ */ React3.createElement("i", { className: "icon icon-sliders", "aria-hidden": "true" }), "\u0424\u0438\u043B\u044C\u0442\u0440\u044B"), /* @__PURE__ */ React3.createElement("form", { id: "catalog-filters", ref: form, onSubmit: applyRange, noValidate: true }, /* @__PURE__ */ React3.createElement("div", { className: "row g-3" }, /* @__PURE__ */ React3.createElement("fieldset", { className: "col-sm-6 col-lg-12" }, /* @__PURE__ */ React3.createElement("legend", null, "\u041A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u044F"), categories.map(([value, label]) => /* @__PURE__ */ React3.createElement("div", { className: "form-check", key: value }, /* @__PURE__ */ React3.createElement(
            "input", {
                className: "form-check-input",
                type: "radio",
                name: "category",
                id: "category-" + value,
                value,
                checked: filters.category === value,
                onChange: changeFilter
            }
        ), /* @__PURE__ */ React3.createElement("label", { className: "form-check-label", htmlFor: "category-" + value }, label)))), /* @__PURE__ */ React3.createElement("fieldset", { className: "col-sm-6 col-lg-12" }, /* @__PURE__ */ React3.createElement("legend", null, "\u0426\u0435\u043D\u0430, \u20BD"), /* @__PURE__ */ React3.createElement("div", { className: "row gx-2" }, /* @__PURE__ */ React3.createElement("div", { className: "col-6" }, /* @__PURE__ */ React3.createElement("label", { className: "form-label", htmlFor: "price-from" }, "\u041E\u0442"), /* @__PURE__ */ React3.createElement(
            "input", {
                className: "form-control",
                id: "price-from",
                name: "min",
                type: "number",
                inputMode: "numeric",
                min: "0",
                placeholder: "0",
                value: draft.min,
                onChange: changeRange
            }
        )), /* @__PURE__ */ React3.createElement("div", { className: "col-6" }, /* @__PURE__ */ React3.createElement("label", { className: "form-label", htmlFor: "price-to" }, "\u0414\u043E"), /* @__PURE__ */ React3.createElement(
            "input", {
                ref: maxInput,
                className: "form-control",
                id: "price-to",
                name: "max",
                type: "number",
                inputMode: "numeric",
                min: "0",
                placeholder: "5 000",
                value: draft.max,
                onChange: changeRange
            }
        )))), /* @__PURE__ */ React3.createElement("div", { className: "col-12 d-flex flex-wrap gap-2" }, /* @__PURE__ */ React3.createElement("button", { className: "btn btn-primary flex-grow-1", type: "submit" }, "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C"), /* @__PURE__ */ React3.createElement("button", { className: "btn btn-outline-primary flex-grow-1", type: "button", onClick: () => resetFilters() }, "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C"))))))), /* @__PURE__ */ React3.createElement("div", { className: "col-lg-9" }, /* @__PURE__ */ React3.createElement("h2", { className: "visually-hidden" }, "\u0422\u043E\u0432\u0430\u0440\u044B"), /* @__PURE__ */ React3.createElement("div", { className: "catalog-tools d-flex flex-column flex-sm-row align-items-stretch gap-2" }, /* @__PURE__ */ React3.createElement("div", { className: "input-group flex-grow-1" }, /* @__PURE__ */ React3.createElement("label", { className: "input-group-text", htmlFor: "catalog-search" }, /* @__PURE__ */ React3.createElement("i", { className: "icon icon-search", "aria-hidden": "true" }), /* @__PURE__ */ React3.createElement("span", { className: "visually-hidden" }, "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0443")), /* @__PURE__ */ React3.createElement(
            "input", {
                ref: searchInput,
                className: "form-control",
                id: "catalog-search",
                form: "catalog-filters",
                name: "q",
                type: "search",
                placeholder: "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0443",
                value: filters.q,
                onChange: changeFilter
            }
        )), /* @__PURE__ */ React3.createElement("label", { className: "visually-hidden", htmlFor: "catalog-sort" }, "\u0421\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u043A\u0430"), /* @__PURE__ */ React3.createElement("select", { className: "form-select", id: "catalog-sort", name: "sort", value: filters.sort, onChange: changeFilter }, sorts.map(([value, label]) => /* @__PURE__ */ React3.createElement("option", { value, key: value }, label)))), loadError && /* @__PURE__ */ React3.createElement("p", { className: "mt-3 mb-2", role: "status" }, "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u044C \u043A\u0430\u0442\u0430\u043B\u043E\u0433. \u041F\u043E\u043A\u0430\u0437\u0430\u043D\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438."), /* @__PURE__ */ React3.createElement("p", { className: "catalog-count mt-3 mb-2", id: "catalog-count", role: "status" }, products === null ? "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430\u2026" : `\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u043E ${matches.length} \u0438\u0437 ${products.length}`), /* @__PURE__ */ React3.createElement("div", { className: "row products-grid row-cols-2 row-cols-lg-3 g-3 g-xl-4", id: "catalog-grid", hidden: matches.length === 0 }, matches.map((product) => /* @__PURE__ */ React3.createElement(
            ProductCard, {
                key: product.id,
                product,
                onPreview: openPreview,
                favorite: /* @__PURE__ */ React3.createElement(
                    FavoriteButton, {
                        product,
                        saved: savedIds.has(product.id),
                        compareCount: comparePromptId === product.id ? favorites.length : 0,
                        onToggle: toggleCatalogFavorite,
                        onDismiss: dismissComparePrompt
                    }
                )
            }
        ))), products !== null && matches.length === 0 && /* @__PURE__ */ React3.createElement("div", { className: "catalog-empty", id: "catalog-empty" }, products.length === 0 ? /* @__PURE__ */ React3.createElement("h3", null, "\u0412 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0442\u043E\u0432\u0430\u0440\u043E\u0432") : /* @__PURE__ */ React3.createElement(React3.Fragment, null, /* @__PURE__ */ React3.createElement("h3", null, "\u0422\u043E\u0432\u0430\u0440\u044B \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B"), /* @__PURE__ */ React3.createElement("p", null, "\u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0434\u0440\u0443\u0433\u043E\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0438\u043B\u0438 \u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D \u0446\u0435\u043D."), /* @__PURE__ */ React3.createElement("button", { className: "btn btn-outline-primary", type: "button", onClick: () => resetFilters(true) }, "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440\u044B"))), /* @__PURE__ */ React3.createElement(RecentlyViewed, { products: recent, onOpen: openPreview }), preview && /* @__PURE__ */ React3.createElement(QuickView, { key: preview.id, product: preview, onClose: closePreview })));
    }
    var root = document.getElementById("catalog-root");
    if (root && React3) React3.createRoot(root).render( /* @__PURE__ */ React3.createElement(Catalog, { initialProducts: readInitialProducts(root) }));
})();