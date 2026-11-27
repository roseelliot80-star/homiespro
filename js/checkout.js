/* =========================================================
   HomisePro — checkout with SIMULATED card payment
   ---------------------------------------------------------
   No card data leaves the browser and nothing is stored
   except brand + last 4 digits on the order receipt.
   To go live, replace simulatePayment() with your payment
   provider (Stripe Elements / Square / PayPal) — see README.
   ========================================================= */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];

  function luhn(num) {
    var sum = 0, alt = false;
    for (var i = num.length - 1; i >= 0; i--) {
      var n = parseInt(num.charAt(i), 10);
      if (alt) { n *= 2; if (n > 9) n -= 9; }
      sum += n; alt = !alt;
    }
    return sum % 10 === 0;
  }
  function brandOf(num) {
    if (/^4/.test(num)) return "VISA";
    if (/^(5[1-5]|2[2-7])/.test(num)) return "MASTERCARD";
    if (/^3[47]/.test(num)) return "AMEX";
    if (/^(6011|65|64[4-9])/.test(num)) return "DISCOVER";
    return "";
  }

  document.addEventListener("DOMContentLoaded", function () {
    var form = $("#coForm"); if (!form) return;
    var Cart = window.HPCart, money = window.HP.money, byId = window.HP.byId, esc = window.HP.esc;

    // state dropdown
    var st = $("#state");
    st.innerHTML = '<option value="">Select</option>' + STATES.map(function (s) { return "<option>" + s + "</option>"; }).join("");

    function method() { var r = $("input[name=ship]:checked"); return r ? r.value : "standard"; }

    function drawSummary() {
      var items = Cart.items();
      if (!items.length && !$("#successView").dataset.done) {
        $("#coMain").innerHTML = '<div class="drawer-empty" style="grid-column:1/-1"><h4>Your bag is empty</h4><p>Add a few pieces before checking out.</p><a class="btn" href="shop.html">Shop the collection</a></div>';
        return;
      }
      var ship = Cart.shipping(method());
      var stdLabel = Cart.subtotal() >= window.HP_CONFIG.freeShipping ? "Free" : money(window.HP_CONFIG.standardShip);
      $("#stdPrice").textContent = stdLabel;
      $("#coItems").innerHTML = items.map(function (l) {
        var p = byId(l.id);
        return '<div class="line-item" style="grid-template-columns:64px 1fr auto"><img style="width:64px;height:76px" src="' + p.img.replace("w=900", "w=200") + '" alt=""><div><h4>' + esc(p.name) + '</h4><div class="muted">Qty ' + l.qty + '</div></div><div class="price">' + money(p.price * l.qty) + '</div></div>';
      }).join("");
      $("#coTotals").innerHTML =
        '<div class="sum-row"><span>Subtotal</span><span>' + money(Cart.subtotal()) + '</span></div>' +
        '<div class="sum-row"><span>Shipping</span><span>' + (ship ? money(ship) : "Free") + '</span></div>' +
        '<div class="sum-row"><span>Sales tax</span><span>$0.00 <small style="color:var(--ink-soft)">(demo)</small></span></div>' +
        '<div class="sum-row total"><span>Total</span><span>' + money(Cart.subtotal() + ship) + '</span></div>';
      $("#payBtn").textContent = "Pay " + money(Cart.subtotal() + ship);
    }
    $$("input[name=ship]").forEach(function (r) { r.addEventListener("change", drawSummary); });
    document.addEventListener("cart:change", drawSummary);
    drawSummary();

    // input masks
    var cn = $("#cardNum"), ex = $("#cardExp"), cv = $("#cardCvc"), zip = $("#zip"), tag = $("#brandTag");
    cn.addEventListener("input", function () {
      var d = cn.value.replace(/\D/g, "").slice(0, 16);
      var b = brandOf(d);
      if (b === "AMEX") d = d.slice(0, 15);
      cn.value = b === "AMEX" ? d.replace(/^(\d{0,4})(\d{0,6})(\d{0,5}).*/, function (m, a, c, e) { return [a, c, e].filter(Boolean).join(" "); }) : d.replace(/(\d{4})(?=\d)/g, "$1 ");
      tag.textContent = b; tag.style.display = b ? "" : "none";
      cv.maxLength = b === "AMEX" ? 4 : 3;
    });
    ex.addEventListener("input", function () {
      var d = ex.value.replace(/\D/g, "").slice(0, 4);
      ex.value = d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : d;
    });
    cv.addEventListener("input", function () { cv.value = cv.value.replace(/\D/g, ""); });
    zip.addEventListener("input", function () { zip.value = zip.value.replace(/[^\d-]/g, "").slice(0, 10); });
    $("#phone").addEventListener("input", function (e) {
      var d = e.target.value.replace(/\D/g, "").slice(0, 10);
      e.target.value = d.length > 6 ? "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6) : d.length > 3 ? "(" + d.slice(0, 3) + ") " + d.slice(3) : d;
    });

    function setErr(id, msg) {
      var f = document.getElementById(id).closest(".f");
      f.classList.toggle("err", !!msg);
      var m = f.querySelector(".err-msg"); if (m) m.textContent = msg || "";
      return !msg;
    }

    function validate() {
      var ok = true, v = function (id) { return document.getElementById(id).value.trim(); };
      ok = setErr("email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email")) ? "" : "Enter a valid email") && ok;
      ok = setErr("fname", v("fname") ? "" : "Required") && ok;
      ok = setErr("lname", v("lname") ? "" : "Required") && ok;
      ok = setErr("addr1", v("addr1").length > 3 ? "" : "Enter your street address") && ok;
      ok = setErr("city", v("city") ? "" : "Required") && ok;
      ok = setErr("state", v("state") ? "" : "Select a state") && ok;
      ok = setErr("zip", /^\d{5}(-\d{4})?$/.test(v("zip")) ? "" : "Enter a 5-digit ZIP") && ok;

      var num = v("cardNum").replace(/\s/g, "");
      ok = setErr("cardName", v("cardName").length > 1 ? "" : "Name as shown on card") && ok;
      ok = setErr("cardNum", (num.length >= 15 && luhn(num) && brandOf(num)) ? "" : "Enter a valid card number") && ok;
      var m = v("cardExp").replace(/\D/g, ""), mm = +m.slice(0, 2), yy = +m.slice(2, 4);
      var now = new Date(), cy = now.getFullYear() % 100, cm = now.getMonth() + 1;
      var expOk = m.length === 4 && mm >= 1 && mm <= 12 && (yy > cy || (yy === cy && mm >= cm));
      ok = setErr("cardExp", expOk ? "" : "Invalid or expired") && ok;
      var need = brandOf(num) === "AMEX" ? 4 : 3;
      ok = setErr("cardCvc", v("cardCvc").length === need ? "" : need + " digits") && ok;
      return ok;
    }

    // ---- SIMULATED processor ----
    function simulatePayment(cardNumber) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          if (cardNumber === "4000000000000002") resolve({ ok: false, message: "Your card was declined. Please try a different card." });
          else if (cardNumber === "4000000000009995") resolve({ ok: false, message: "Insufficient funds. Please use another payment method." });
          else resolve({ ok: true, id: "sim_" + Math.random().toString(36).slice(2, 12) });
        }, 1800);
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errBox = $("#coError"); errBox.classList.remove("show");
      if (!validate()) {
        errBox.textContent = "Please check the highlighted fields."; errBox.classList.add("show");
        var first = $(".f.err input, .f.err select"); if (first) first.focus();
        return;
      }
      var num = $("#cardNum").value.replace(/\s/g, "");
      $("#processing").classList.add("show");
      $("#payBtn").disabled = true;
      simulatePayment(num).then(function (res) {
        $("#processing").classList.remove("show");
        $("#payBtn").disabled = false;
        if (!res.ok) { errBox.textContent = res.message; errBox.classList.add("show"); errBox.scrollIntoView({ behavior: "smooth", block: "center" }); return; }

        var ship = Cart.shipping(method());
        var order = {
          number: "HP-" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10),
          date: new Date().toISOString(),
          email: $("#email").value.trim(),
          name: $("#fname").value.trim() + " " + $("#lname").value.trim(),
          address: $("#addr1").value.trim() + ($("#addr2").value.trim() ? ", " + $("#addr2").value.trim() : "") + ", " + $("#city").value.trim() + ", " + $("#state").value + " " + $("#zip").value.trim(),
          items: Cart.items().map(function (l) { var p = byId(l.id); return { name: p.name, qty: l.qty, price: p.price }; }),
          subtotal: Cart.subtotal(), shipping: ship, total: Cart.subtotal() + ship,
          method: method(), card: brandOf(num) + " •••• " + num.slice(-4), txn: res.id
        };
        try { var hist = JSON.parse(localStorage.getItem("hp_orders") || "[]"); hist.unshift(order); localStorage.setItem("hp_orders", JSON.stringify(hist.slice(0, 10))); } catch (x) {}
        showSuccess(order);
        Cart.clear();
      });
    });

    function showSuccess(o) {
      var sv = $("#successView"); sv.dataset.done = "1";
      var days = o.method === "express" ? [2, 3] : [3, 7];
      var add = function (d) { var t = new Date(); t.setDate(t.getDate() + d); return t.toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
      $("#coMain").style.display = "none";
      $(".test-banner").style.display = "none";
      sv.style.display = "block";
      sv.innerHTML = '<div class="success"><div class="tick">✓</div><div class="kicker">Order confirmed</div>' +
        '<h1 style="font-size:clamp(2.4rem,5vw,3.6rem);margin:14px 0">Thank you, ' + esc(o.name.split(" ")[0]) + '.</h1>' +
        '<p class="lede" style="margin:0 auto">Your order <b>' + o.number + '</b> is in. A confirmation will be sent to ' + esc(o.email) + '.</p>' +
        '<div class="order-card">' + o.items.map(function (i) { return '<div class="sum-row"><span>' + esc(i.name) + ' × ' + i.qty + '</span><span>' + money(i.price * i.qty) + '</span></div>'; }).join("") +
        '<div class="sum-row"><span>Shipping</span><span>' + (o.shipping ? money(o.shipping) : "Free") + '</span></div>' +
        '<div class="sum-row total"><span>Paid</span><span>' + money(o.total) + '</span></div>' +
        '<p style="font-size:.88rem;color:var(--ink-soft);margin:16px 0 0">Paid with ' + o.card + '<br>Ships to ' + esc(o.address) + '<br>Estimated delivery: <b>' + add(days[0]) + ' – ' + add(days[1]) + '</b></p></div>' +
        '<p style="font-size:.8rem;color:var(--ink-soft)">Demo mode: this was a simulated payment. No real charge was made.</p>' +
        '<a class="btn" href="shop.html">Continue shopping <span class="arrow">→</span></a></div>';
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
})();
