(function () {
  "use strict";

  const STORAGE_KEY = "sidhardh_cart_v1";
  const LEGACY_COUNT_KEY = "sidhardh_bag_count";

  const CATALOG = {
    "bordeaux-calfskin": {
      id: "bordeaux-calfskin", title: "Bordeaux Calfskin Case", short: "Bordeaux Calfskin",
      price: 2999, image: "/images/bordeaux-calfskin.jpg", color: "Deep Maroon", model: "iPhone 16 Pro"
    },
    "obsidian-aramid": {
      id: "obsidian-aramid", title: "Obsidian Aramid Case", short: "Obsidian Aramid",
      price: 3499, image: "/images/obsidian-aramid.jpg", color: "Matte Carbon", model: "iPhone 16 Pro Max"
    },
    "alabaster-ceramic": {
      id: "alabaster-ceramic", title: "Alabaster Ceramic Case", short: "Alabaster Ceramic",
      price: 2799, image: "/images/alabaster-ceramic.jpg", color: "Alabaster White", model: "iPhone 16 Pro"
    },
    "crimson-stitch": {
      id: "crimson-stitch", title: "Crimson Stitch Case", short: "Crimson Stitch",
      price: 3199, image: "/images/crimson-stitch.jpg", color: "Crimson", model: "iPhone 16 Pro"
    },
    "noir-suede": {
      id: "noir-suede", title: "Noir Suede Case", short: "Noir Suede",
      price: 2499, image: "/images/noir-suede.jpg", color: "Obsidian Black", model: "iPhone 16 Pro"
    },
    "oxblood-folio": {
      id: "oxblood-folio", title: "Oxblood Folio Case", short: "Oxblood Folio",
      price: 3999, image: "/images/oxblood-folio.jpg", color: "Oxblood", model: "iPhone 16 Pro Max"
    }
  };

  const NAME_TO_ID = {
    "bordeaux calfskin": "bordeaux-calfskin",
    "obsidian aramid": "obsidian-aramid",
    "alabaster ceramic": "alabaster-ceramic",
    "crimson stitch": "crimson-stitch",
    "noir suede": "noir-suede",
    "oxblood folio": "oxblood-folio"
  };

  function makeItem(id, opts) {
    opts = opts || {};
    const product = CATALOG[id] || CATALOG["bordeaux-calfskin"];
    const color = opts.color || product.color;
    const model = opts.model || product.model;
    return {
      key: product.id + "|" + color + "|" + model,
      id: product.id,
      color: color,
      model: model,
      qty: Math.max(1, Number(opts.qty) || 1)
    };
  }

  function normalize(items) {
    if (!Array.isArray(items)) return null;
    const merged = [];
    items.forEach(function (item) {
      if (!item || !CATALOG[item.id]) return;
      const next = makeItem(item.id, item);
      const existing = merged.find(function (m) { return m.key === next.key; });
      if (existing) existing.qty += next.qty;
      else merged.push(next);
    });
    return merged;
  }

  function sumQty(items) {
    return items.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function save(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      localStorage.setItem(LEGACY_COUNT_KEY, String(sumQty(items)));
    } catch (e) {}
    return items;
  }

  function read() {
    let stored = null;
    try { stored = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (stored !== null) {
      try {
        const parsed = JSON.parse(stored);
        const normalized = normalize(parsed);
        if (normalized !== null) return normalized;
      } catch (e) {}
    }
    const seeded = [
      makeItem("bordeaux-calfskin", { color: "Deep Maroon", model: "iPhone 16 Pro", qty: 1 }),
      makeItem("obsidian-aramid", { color: "Matte Carbon", model: "iPhone 16 Pro Max", qty: 1 })
    ];
    return save(seeded);
  }

  function entries() {
    return read().map(function (item) {
      const product = CATALOG[item.id];
      return {
        key: item.key, id: item.id, color: item.color, model: item.model, qty: item.qty,
        product: product, lineTotal: product.price * item.qty
      };
    });
  }

  function formatINR(n) {
    return "₹" + Number(n || 0).toLocaleString("en-IN");
  }

  function count() {
    return sumQty(read());
  }

  function subtotal() {
    return entries().reduce(function (sum, item) { return sum + item.lineTotal; }, 0);
  }

  function syncBadge() {
    const badge = document.getElementById("nav-bag-count");
    if (badge) badge.textContent = String(count());
  }

  function add(id, opts) {
    const items = read();
    const next = makeItem(id, opts);
    const existing = items.find(function (item) { return item.key === next.key; });
    if (existing) existing.qty += next.qty;
    else items.push(next);
    save(items);
    syncBadge();
    return next;
  }

  function addByName(name, opts) {
    const id = NAME_TO_ID[String(name || "").trim().toLowerCase()];
    return id ? add(id, opts) : null;
  }

  function remove(key) {
    save(read().filter(function (item) { return item.key !== key; }));
    syncBadge();
  }

  function setQty(key, qty) {
    const items = read();
    const item = items.find(function (entry) { return entry.key === key; });
    if (!item) return;
    const next = Number(qty);
    if (!isFinite(next) || next <= 0) {
      remove(key);
      return;
    }
    item.qty = Math.floor(next);
    save(items);
    syncBadge();
  }

  function updateTotals() {
    const total = formatINR(subtotal());
    ["cart-subtotal", "cart-total", "checkout-total"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.textContent = total;
    });
  }

  function cartRow(item) {
    return (
      '<div class="cart-row py-gutter-lg flex flex-col sm:flex-row items-start sm:items-center gap-gutter-lg" data-key="' + item.key + '" data-price="' + item.product.price + '">' +
        '<a class="w-24 aspect-[3/4] bg-light-surface border border-light-outline-variant rounded-sm overflow-hidden shrink-0" href="/product-details?id=' + item.id + '" target="_parent">' +
          '<img alt="' + item.product.title + '" class="w-full h-full object-cover" src="' + item.product.image + '"/>' +
        '</a>' +
        '<div class="flex-1 flex flex-col gap-gutter-xs">' +
          '<h2 class="font-headline text-title-md text-obsidian" data-design-text-token="title-md">' + item.product.title + '</h2>' +
          '<p class="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">' + item.color + ' · ' + item.model + '</p>' +
          '<p class="font-body text-body-md text-maroon font-bold tabular-nums" data-design-text-token="body-md">' + formatINR(item.product.price) + '</p>' +
        '</div>' +
        '<div class="flex items-center gap-gutter-md">' +
          '<div class="inline-flex items-center border border-light-outline-variant rounded-sm">' +
            '<button aria-label="Decrease quantity" class="w-9 h-9 flex items-center justify-center text-obsidian hover:bg-light-surface-container-low transition-colors" data-act="dec" type="button">−</button>' +
            '<span class="qty-val w-10 text-center font-body text-body-md font-bold tabular-nums">' + item.qty + '</span>' +
            '<button aria-label="Increase quantity" class="w-9 h-9 flex items-center justify-center text-obsidian hover:bg-light-surface-container-low transition-colors" data-act="inc" type="button">+</button>' +
          '</div>' +
          '<p class="row-total w-24 text-right font-body text-title-md text-obsidian tabular-nums" data-design-text-token="title-md">' + formatINR(item.lineTotal) + '</p>' +
          '<button aria-label="Remove item" class="text-light-on-surface-variant hover:text-maroon transition-colors" data-act="remove" type="button">' +
            '<span class="material-symbols-outlined">delete_outline</span>' +
          '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function checkoutRow(item) {
    return (
      '<div class="flex items-center gap-gutter-md">' +
        '<img alt="' + item.product.short + '" class="w-14 h-16 object-cover rounded-sm border border-light-outline-variant" src="' + item.product.image + '"/>' +
        '<div class="flex-1">' +
          '<p class="font-headline text-title-md text-obsidian" data-design-text-token="title-md">' + item.product.short + '</p>' +
          '<p class="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">' + item.color + ' · ' + item.model + ' · Qty ' + item.qty + '</p>' +
        '</div>' +
        '<p class="font-body text-body-md text-obsidian font-bold tabular-nums">' + formatINR(item.lineTotal) + '</p>' +
      '</div>'
    );
  }

  function renderCart() {
    const container = document.getElementById("cart-items");
    if (!container) return;
    const items = entries();
    container.innerHTML = items.map(cartRow).join("");
    container.hidden = items.length === 0;
    container.style.display = items.length === 0 ? "none" : "";
    const empty = document.getElementById("cart-empty");
    if (empty) {
      empty.hidden = items.length > 0;
      empty.style.display = items.length > 0 ? "none" : "flex";
    }
    updateTotals();
    syncBadge();
    if (!container.dataset.wired) {
      container.dataset.wired = "1";
      container.addEventListener("click", function (e) {
        const btn = e.target.closest("button[data-act]");
        if (!btn) return;
        const row = btn.closest(".cart-row");
        if (!row) return;
        const key = row.dataset.key;
        const item = read().find(function (entry) { return entry.key === key; });
        if (!item) return;
        if (btn.dataset.act === "remove") remove(key);
        else if (btn.dataset.act === "dec") setQty(key, item.qty - 1);
        else if (btn.dataset.act === "inc") setQty(key, item.qty + 1);
        renderCart();
      });
    }
  }

  function renderCheckout() {
    const container = document.getElementById("checkout-items");
    if (!container) return;
    const items = entries();
    container.innerHTML = items.map(checkoutRow).join("");
    container.hidden = items.length === 0;
    container.style.display = items.length === 0 ? "none" : "";
    const empty = document.getElementById("checkout-empty");
    if (empty) {
      empty.hidden = items.length > 0;
      empty.style.display = items.length > 0 ? "none" : "block";
    }
    const btn = document.getElementById("wa-order-btn");
    if (btn) {
      btn.disabled = items.length === 0;
      btn.style.opacity = items.length === 0 ? "0.5" : "1";
      btn.style.cursor = items.length === 0 ? "not-allowed" : "pointer";
    }
    updateTotals();
    syncBadge();
  }

  function orderLines() {
    return entries().map(function (item, index) {
      return (index + 1) + ". " + item.product.short + " (" + item.color + ") · " + item.model +
        " x" + item.qty + " - " + formatINR(item.lineTotal);
    });
  }

  window.SidCart = {
    catalog: CATALOG,
    get: read,
    entries: entries,
    add: add,
    addByName: addByName,
    remove: remove,
    setQty: setQty,
    count: count,
    subtotal: subtotal,
    formatINR: formatINR,
    orderLines: orderLines,
    syncBadge: syncBadge,
    renderCart: renderCart,
    renderCheckout: renderCheckout
  };
})();
