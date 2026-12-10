function setupDisclosures() {
  for (const button of document.querySelectorAll("[data-disclosure]")) {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) continue;
    button.addEventListener("click", () => {
      const expanded = panel.classList.toggle("show");
      button.setAttribute("aria-expanded", String(expanded));
      if (button.classList.contains("navbar-toggler")) {
        button.setAttribute("aria-label", expanded ? "Скрыть меню" : "Показать меню");
      }
    });
  }
}

function setupGuideTabs() {
  const tabs = [...document.querySelectorAll(".home-guide__tabs [role='tab']")];
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener("click", () => {
      for (const button of tabs) {
        const selected = button === tab;
        button.classList.toggle("active", selected);
        button.setAttribute("aria-selected", String(selected));
        button.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(button.getAttribute("aria-controls"));
        panel.hidden = !selected;
      }
    });
    tab.addEventListener("keydown", (event) => {
      const destinations = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      const next = tabs[destinations[event.key]];
      next.click();
      next.focus();
    });
  }
}

function setupOrderForm() {
  const dialog = document.getElementById("order-dialog");
  if (!dialog) return;
  const form = document.getElementById("order-form");
  const name = document.getElementById("order-name");
  const product = document.getElementById("selected-product");
  const summary = document.getElementById("selected-product-summary");
  const topic = document.getElementById("order-topic");
  const phone = document.getElementById("order-phone");
  const notice = document.getElementById("success-message");
  let noticeTimer;

  function hideNotice() {
    clearTimeout(noticeTimer);
    notice.hidden = true;
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-order]");
    if (!button || button.disabled) return;
    form.reset();
    form.classList.remove("was-validated");
    name.setCustomValidity("");
    phone.setCustomValidity("");
    hideNotice();
    product.value = button.dataset.product || "";
    topic.value = product.value ? "product" : "consultation";
    summary.hidden = product.value === "";
    summary.textContent = product.value ? "Товар: " + product.value : "";
    dialog.showModal();
    name.focus();
  });
  for (const button of dialog.querySelectorAll("[data-close-dialog]")) {
    button.addEventListener("click", () => dialog.close());
  }
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  notice.querySelector("[data-close-notice]").addEventListener("click", hideNotice);
  name.addEventListener("input", () => name.setCustomValidity(""));
  phone.addEventListener("input", () => phone.setCustomValidity(""));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    name.value = name.value.trim();
    name.setCustomValidity(name.value.length < 2 ? "Введите имя из двух или более символов." : "");
    const phoneDigits = phone.value.replace(/\D/g, "");
    const validPhoneDigits = /^(?:7|8)?\d{10}$/.test(phoneDigits);
    const validPhone = validPhoneDigits && /^[+\d\s().-]+$/.test(phone.value);
    phone.setCustomValidity(phone.value && !validPhone ? "Укажите телефон в формате +7 (900) 000-00-00." : "");

    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    dialog.close();
    notice.hidden = false;
    noticeTimer = setTimeout(hideNotice, 8000);
  });
  form.querySelector("[type='submit']").disabled = false;
}

function setupSiteHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const announcement = header.querySelector(".shop-announcement");
  const styles = document.documentElement.style;

  function updateHeaderSize() {
    const headerHeight = header.getBoundingClientRect().height;
    const announcementHeight = announcement ? announcement.getBoundingClientRect().height : 0;
    styles.setProperty("--screen-header-height", headerHeight + "px");
    styles.setProperty("--site-announcement-height", announcementHeight + "px");
    styles.setProperty("--site-nav-height", (headerHeight - announcementHeight) + "px");
  }

  updateHeaderSize();
  if ("ResizeObserver" in window) {
    new ResizeObserver(updateHeaderSize).observe(header);
  } else {
    window.addEventListener("resize", updateHeaderSize);
  }
}

function setupHomeStats() {
  const stats = document.getElementById("home-stats");
  if (!stats || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const numbers = Array.from(stats.querySelectorAll("[data-count-up]"), (element) => ({
    element,
    total: Number(element.textContent),
  }));

  const counter = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    counter.disconnect();
    const start = performance.now();

    function animate(time) {
      const progress = Math.min(1, Math.max(0, (time - start) / 750));
      const eased = 1 - (1 - progress) ** 2;
      for (const { element, total } of numbers) {
        element.textContent = Math.round(total * eased);
      }
      if (progress < 1) requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }, { threshold: 0.25 });

  counter.observe(stats);
}

function setupPhraseRotation() {
  const rotators = document.querySelectorAll("[data-phrase-rotator]");
  if (!rotators.length || !("IntersectionObserver" in window)) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  for (const rotator of rotators) {
    const phrases = [...rotator.children];
    if (phrases.length < 2) continue;

    let active = 0;
    let inView = false;
    let timer;

    function syncTimer() {
      clearInterval(timer);
      if (!inView || document.hidden || reducedMotion.matches) return;
      timer = setInterval(() => {
        phrases[active].removeAttribute("data-current-phrase");
        active = (active + 1) % phrases.length;
        phrases[active].setAttribute("data-current-phrase", "");
        rotator.classList.add("is-rotating");
      }, 4500);
    }

    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncTimer();
    }).observe(rotator);
    reducedMotion.addEventListener("change", syncTimer);
    document.addEventListener("visibilitychange", syncTimer);
  }
}

function setupScrollReveal() {
  if (!("IntersectionObserver" in window)) return;

  const selector =
    ".screen-layout > .screen-section > :not(nav, .products-grid), " +
    "main > .page-intro, main .product-card, main .saved-products, main .cart-summary, #profile-form";
  const offscreen = new WeakSet();
  const reveal = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && offscreen.delete(target)) {
        target.classList.add("scroll-reveal");
      }
    }
  });

  // Leave room for the 20px lift so it cannot reset a reveal at the viewport edge.
  const reset = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (isIntersecting) continue;
      target.classList.remove("scroll-reveal");
      if (boundingClientRect.height > 0) offscreen.add(target);
      else offscreen.delete(target);
    }
  }, { rootMargin: "24px 0px" });

  const observed = new Set();

  function watchBlocks() {
    for (const block of observed) {
      if (block.isConnected) continue;
      reset.unobserve(block);
      reveal.unobserve(block);
      observed.delete(block);
    }
    for (const block of document.querySelectorAll(selector)) {
      if (observed.has(block)) continue;
      reset.observe(block);
      reveal.observe(block);
      observed.add(block);
    }
  }

  watchBlocks();
  document.addEventListener("catalog:updated", watchBlocks);
  document.addEventListener("favorites:rendered", watchBlocks);
  document.addEventListener("cart:rendered", watchBlocks);
}

setupSiteHeader();
setupDisclosures();
setupGuideTabs();
setupOrderForm();
setupHomeStats();
setupPhraseRotation();
setupScrollReveal();
