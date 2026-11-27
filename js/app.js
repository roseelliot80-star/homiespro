/* =========================================================
   HomisePro — storefront logic (cart, rendering, UI)
   ========================================================= */
(function () {
  "use strict";

  var CFG = window.HP_CONFIG = {
    freeShipping: 75,
    standardShip: 6.95,
    expressShip: 14.95,
    currency: "USD"
  };
  var P = window.HP_PRODUCTS || [];
  var CATS = window.HP_CATEGORIES || {};
  var KEY = "hp_cart_v1";

  /* ---------- helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return "$" + Number(n).toFixed(2); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); };
  var byId = function (id) { for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; };
  var qs = function (k) { return new URLSearchParams(location.search).get(k); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- cart ---------- */
  var Cart = window.HPCart = {
    items: function () {
      return store.get(KEY, []).filter(function (l) { return byId(l.id); });
    },
    save: function (items) { store.set(KEY, items); Cart.render(); },
    add: function (id, qty) {
      qty = Math.max(1, parseInt(qty, 10) || 1);
      var items = Cart.items(), found = false;
      items.forEach(function (l) { if (l.id === id) { l.qty = Math.min(20, l.qty + qty); found = true; } });
      if (!found) items.push({ id: id, qty: qty });
      Cart.save(items);
    },
    setQty: function (id, qty) {
      var items = Cart.items().map(function (l) { if (l.id === id) l.qty = qty; return l; })
        .filter(function (l) { return l.qty > 0; });
      Cart.save(items);
    },
    remove: function (id) { Cart.save(Cart.items().filter(function (l) { return l.id !== id; })); },
    clear: function () { Cart.save([]); },
    count: function () { return Cart.items().reduce(function (a, l) { return a + l.qty; }, 0); },
    subtotal: function () { return Cart.items().reduce(function (a, l) { return a + byId(l.id).price * l.qty; }, 0); },
    shipping: function (method) {
      var sub = Cart.subtotal();
      if (sub === 0) return 0;
      if (method === "express") return CFG.expressShip;
      return sub >= CFG.freeShipping ? 0 : CFG.standardShip;
    },
    render: function () {
      $$(".cart-count").forEach(function (el) { el.textContent = Cart.count(); });
      renderDrawer();
      if (document.body.dataset.page === "cart") renderCartPage();
      document.dispatchEvent(new CustomEvent("cart:change"));
    }
  };

  function lineHTML(l) {
    var p = byId(l.id);
    return '<div class="line-item">' +
      '<a href="product.html?id=' + p.id + '"><img src="' + p.img.replace("w=900", "w=300") + '" alt="' + esc(p.name) + '" loading="lazy"></a>' +
      '<div><h4><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h4>' +
      '<div class="muted">' + money(p.price) + ' each</div>' +
      '<div class="mini-qty"><button data-dec="' + p.id + '" aria-label="Decrease quantity">−</button><span>' + l.qty + '</span><button data-inc="' + p.id + '" aria-label="Increase quantity">+</button></div>' +
      '<button class="rm" data-rm="' + p.id + '">Remove</button></div>' +
      '<div class="price">' + money(p.price * l.qty) + '</div></div>';
  }

  function shipMeterHTML() {
    var sub = Cart.subtotal(), left = CFG.freeShipping - sub;
    var pct = Math.min(100, (sub / CFG.freeShipping) * 100);
    var msg = left > 0 ? "You're <b>" + money(left) + "</b> away from free US shipping." : "Nice — your order ships <b>free</b>.";
    return '<div class="ship-meter">' + msg + '<div class="meter"><i style="width:' + pct + '%"></i></div></div>';
  }

  function renderDrawer() {
    var body = $("#drawerBody"), foot = $("#drawerFoot");
    if (!body) return;
    var items = Cart.items();
    if (!items.length) {
      body.innerHTML = '<div class="drawer-empty"><h4>Your bag is empty</h4><p>Let\'s find something for your space.</p><a class="btn" href="shop.html">Shop the collection</a></div>';
      foot.style.display = "none";
      return;
    }
    foot.style.display = "";
    body.innerHTML = items.map(lineHTML).join("");
    foot.innerHTML = shipMeterHTML() +
      '<div class="sum-row"><span>Subtotal</span><b>' + money(Cart.subtotal()) + '</b></div>' +
      '<p class="muted" style="font-size:.8rem;margin:4px 0 14px;color:var(--ink-soft)">Shipping & any applicable sales tax calculated at checkout.</p>' +
      '<a class="btn clay block" href="checkout.html">Checkout <span class="arrow">→</span></a>' +
      '<a class="btn ghost block" style="margin-top:8px" href="cart.html">View bag</a>';
  }

  // delegated qty controls (drawer + cart page)
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-inc],[data-dec],[data-rm],[data-add]");
    if (!t) return;
    var items = Cart.items(), id;
    if ((id = t.getAttribute("data-inc"))) { items.forEach(function (l) { if (l.id === id) Cart.setQty(id, Math.min(20, l.qty + 1)); }); }
    else if ((id = t.getAttribute("data-dec"))) { items.forEach(function (l) { if (l.id === id) Cart.setQty(id, l.qty - 1); }); }
    else if ((id = t.getAttribute("data-rm"))) { Cart.remove(id); }
    else if ((id = t.getAttribute("data-add"))) {
      e.preventDefault();
      Cart.add(id, 1);
      toast(byId(id).name + " added to your bag");
      openDrawer();
    }
  });

  /* ---------- drawer / nav / toast ---------- */
  function openDrawer() { var d = $("#cartDrawer"); if (!d) return; d.classList.add("open"); $("#scrim").classList.add("show"); d.setAttribute("aria-hidden", "false"); setTimeout(function () { $(".x-btn", d).focus(); }, 50); }
  function closeDrawer() { var d = $("#cartDrawer"); if (!d) return; d.classList.remove("open"); $("#scrim").classList.remove("show"); d.setAttribute("aria-hidden", "true"); }
  window.HPOpenCart = openDrawer;

  var toastTimer;
  function toast(msg) {
    var t = $("#toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  window.HPToast = toast;

  /* ---------- product card ---------- */
  function cardHTML(p) {
    var badge = p.badge ? '<span class="badge' + (p.compareAt ? " sale" : "") + '">' + esc(p.badge) + '</span>' : "";
    return '<article class="card reveal">' +
      '<a class="media" href="product.html?id=' + p.id + '">' + badge +
      '<img src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy" width="900" height="1125"></a>' +
      '<div class="quick"><button class="btn" data-add="' + p.id + '">Add to bag — ' + money(p.price) + '</button></div>' +
      '<div class="info"><div><h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3>' +
      '<div class="cat-l">' + esc((CATS[p.cat] || {}).name || "") + '</div></div>' +
      '<div class="price">' + (p.compareAt ? '<s>' + money(p.compareAt) + '</s>' : "") + money(p.price) + '</div></div>' +
      '</article>';
  }

  /* ---------- pages ---------- */
  function renderHome() {
    var f = $("#featured");
    if (f) f.innerHTML = P.slice(0, 6).map(cardHTML).join("");
    var look = $("#lookItems");
    if (look) {
      look.innerHTML = ["hearth-chunky-knit-throw", "ember-linen-lumbar-pillow", "amber-hour-candle-duo"].map(function (id) {
        var p = byId(id);
        return '<a class="mini" href="product.html?id=' + p.id + '"><img src="' + p.img.replace("w=900", "w=200") + '" alt=""><span><b>' + esc(p.name) + '</b><br><small>' + money(p.price) + '</small></span><span aria-hidden="true">→</span></a>';
      }).join("");
    }
  }

  function renderShop() {
    var grid = $("#shopGrid"); if (!grid) return;
    var state = { cat: qs("cat") || "all", q: qs("q") || "", sort: "featured" };
    var chips = $("#chips"), search = $("#searchIn"), sort = $("#sortIn"), count = $("#resultCount");
    chips.innerHTML = '<button class="chip" data-cat="all">All</button>' +
      Object.keys(CATS).map(function (k) { return '<button class="chip" data-cat="' + k + '">' + CATS[k].name + '</button>'; }).join("");
    search.value = state.q;

    function draw() {
      var list = P.filter(function (p) {
        var okCat = state.cat === "all" || p.cat === state.cat;
        var q = state.q.trim().toLowerCase();
        var okQ = !q || (p.name + " " + p.short + " " + p.cat).toLowerCase().indexOf(q) > -1;
        return okCat && okQ;
      });
      if (state.sort === "low") list.sort(function (a, b) { return a.price - b.price; });
      if (state.sort === "high") list.sort(function (a, b) { return b.price - a.price; });
      if (state.sort === "az") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
      $$(".chip", chips).forEach(function (c) { c.classList.toggle("active", c.dataset.cat === state.cat); });
      count.textContent = list.length + (list.length === 1 ? " piece" : " pieces");
      var title = $("#shopTitle");
      if (title) title.innerHTML = state.cat === "all" ? "The full <em>collection</em>" : esc(CATS[state.cat].name);
      grid.innerHTML = list.length ? list.map(cardHTML).join("") : '<div class="empty" style="grid-column:1/-1"><h3>Nothing matches that yet.</h3><p>Try a different search or browse all pieces.</p></div>';
      observeReveal();
    }
    chips.addEventListener("click", function (e) {
      var c = e.target.closest(".chip"); if (!c) return;
      state.cat = c.dataset.cat;
      var u = new URL(location.href);
      if (state.cat === "all") u.searchParams.delete("cat"); else u.searchParams.set("cat", state.cat);
      history.replaceState(null, "", u);
      draw();
    });
    search.addEventListener("input", function () { state.q = search.value; draw(); });
    sort.addEventListener("change", function () { state.sort = sort.value; draw(); });
    draw();
  }

  function renderProduct() {
    var root = $("#pdp"); if (!root) return;
    var p = byId(qs("id")) || P[0];
    document.title = p.name + " — HomisePro";
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", p.short);
    $("#crumbName").textContent = p.name;
    var save = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
    root.innerHTML =
      '<div class="gallery"><div class="thumbs">' +
      p.gallery.map(function (g, i) { return '<button class="' + (i === 0 ? "active" : "") + '" data-src="' + g + '" aria-label="View image ' + (i + 1) + '"><img src="' + g.replace("w=1100", "w=200") + '" alt=""></button>'; }).join("") +
      '</div><div class="main-img"><img id="mainImg" src="' + p.gallery[0] + '" alt="' + esc(p.name) + '"></div></div>' +
      '<div class="pdp-info"><div class="kicker"><span class="dot"></span>' + esc((CATS[p.cat] || {}).name) + '</div>' +
      '<h1>' + esc(p.name) + '</h1>' +
      '<div class="pdp-price">' + money(p.price) + (p.compareAt ? ' <s>' + money(p.compareAt) + '</s><span class="save">Save ' + save + '%</span>' : "") + '</div>' +
      '<p class="pdp-desc">' + esc(p.desc) + '</p>' +
      '<div class="stock">In stock — ships in 1–2 business days</div>' +
      '<div class="buy-row"><div class="qty"><button type="button" id="qMinus" aria-label="Decrease">−</button><input id="qIn" type="number" min="1" max="20" value="1" aria-label="Quantity"><button type="button" id="qPlus" aria-label="Increase">+</button></div>' +
      '<button class="btn clay" id="addBtn">Add to bag <span class="arrow">→</span></button></div>' +
      '<div class="perks"><div><b>Free shipping</b>On US orders over $' + CFG.freeShipping + '</div><div><b>30-day returns</b>Easy, no-fuss process</div></div>' +
      '<details class="acc" open><summary>Details & dimensions</summary><div class="acc-body"><ul>' + p.details.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + '</ul></div></details>' +
      '<details class="acc"><summary>Care</summary><div class="acc-body">' + esc(p.care) + '</div></details>' +
      '<details class="acc"><summary>Shipping & returns</summary><div class="acc-body">Ships from our US fulfillment partner within 1–2 business days. Standard delivery 3–7 business days. Returns accepted within 30 days of delivery — see our <a href="return-policy.html">Return Policy</a>.</div></details>' +
      '</div>';

    var qIn = $("#qIn");
    $("#qMinus").onclick = function () { qIn.value = Math.max(1, (+qIn.value || 1) - 1); };
    $("#qPlus").onclick = function () { qIn.value = Math.min(20, (+qIn.value || 1) + 1); };
    $("#addBtn").onclick = function () { Cart.add(p.id, qIn.value); toast(p.name + " added to your bag"); openDrawer(); };
    $(".thumbs").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      $$(".thumbs button").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active"); $("#mainImg").src = b.dataset.src;
    });

    var rel = $("#related");
    if (rel) {
      var list = P.filter(function (x) { return x.id !== p.id && x.cat === p.cat; });
      P.forEach(function (x) { if (list.length < 3 && x.id !== p.id && list.indexOf(x) < 0) list.push(x); });
      rel.innerHTML = list.slice(0, 3).map(cardHTML).join("");
    }
  }

  function renderCartPage() {
    var wrap = $("#cartList"), sum = $("#cartSummary"); if (!wrap) return;
    var items = Cart.items();
    if (!items.length) {
      wrap.innerHTML = '<div class="drawer-empty" style="text-align:left;padding:30px 0"><h4>Your bag is empty</h4><p>Nothing here yet — the good stuff is one click away.</p><a class="btn" href="shop.html">Shop the collection</a></div>';
      sum.style.display = "none";
      return;
    }
    sum.style.display = "";
    wrap.innerHTML = items.map(lineHTML).join("");
    var ship = Cart.shipping("standard");
    $("#sumBody").innerHTML = shipMeterHTML() +
      '<div class="sum-row"><span>Subtotal</span><span>' + money(Cart.subtotal()) + '</span></div>' +
      '<div class="sum-row"><span>Standard shipping</span><span>' + (ship ? money(ship) : "Free") + '</span></div>' +
      '<div class="sum-row"><span>Sales tax</span><span>Calculated at checkout</span></div>' +
      '<div class="sum-row total"><span>Estimated total</span><span>' + money(Cart.subtotal() + ship) + '</span></div>';
  }

  /* ---------- forms (front-end only) ---------- */
  function wireForms() {
    $$("form[data-newsletter]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var email = f.querySelector("input[type=email]");
        var msg = f.parentNode.querySelector(".form-msg");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value)) { msg.style.color = "#B3261E"; msg.textContent = "Please enter a valid email address."; return; }
        msg.style.color = ""; msg.textContent = "You're on the list — watch your inbox for 10% off your first order.";
        f.reset();
      });
    });
    var cf = $("#contactForm");
    if (cf) cf.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      $$("[required]", cf).forEach(function (i) {
        var bad = !i.value.trim() || (i.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value));
        i.closest(".f").classList.toggle("err", bad); if (bad) ok = false;
      });
      var m = $("#contactMsg");
      if (!ok) { m.style.color = "#B3261E"; m.textContent = "Please complete the highlighted fields."; return; }
      m.style.color = ""; m.textContent = "Thank you! Your message has been received. Our team replies within 1 business day.";
      cf.reset();
    });
  }

  /* ---------- cookie banner (privacy-first default) ---------- */
  function cookieBanner() {
    var c = $("#cookie"); if (!c) return;
    if (!store.get("hp_cookie", null)) c.classList.add("show");
    $$("[data-cookie]", c).forEach(function (b) {
      b.onclick = function () { store.set("hp_cookie", { choice: b.dataset.cookie, at: Date.now() }); c.classList.remove("show"); };
    });
  }

  /* ---------- reveal ---------- */
  var io;
  function observeReveal() {
    if (!("IntersectionObserver" in window)) { $$(".reveal").forEach(function (el) { el.classList.add("in"); }); return; }
    io = io || new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -60px 0px" });
    $$(".reveal:not(.in)").forEach(function (el) { io.observe(el); });
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    $$("[data-open-cart]").forEach(function (b) { b.addEventListener("click", openDrawer); });
    var x = $("#cartDrawer .x-btn"); if (x) x.addEventListener("click", closeDrawer);
    var s = $("#scrim"); if (s) s.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeDrawer(); var m = $("#mobileNav"); if (m) m.classList.remove("open"); } });
    var mt = $(".menu-toggle"), mn = $("#mobileNav");
    if (mt && mn) { mt.onclick = function () { mn.classList.add("open"); }; $(".close", mn).onclick = function () { mn.classList.remove("open"); }; }
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
    $$("img[data-hp]").forEach(function (img) { var k = img.getAttribute("data-hp"); if (window.HP_IMG[k]) img.src = window.HP_IMG[k]; });

    var page = document.body.dataset.page;
    if (page === "home" || page === "index") renderHome();
    if (page === "shop") renderShop();
    if (page === "product") renderProduct();
    Cart.render();
    wireForms();
    cookieBanner();
    observeReveal();
  });

  window.HP = { money: money, byId: byId, esc: esc };
})();
