/* ==========================================================================
   MIRAMOGLU MOTORS — Ana Script Dosyası
   ==========================================================================
   ÖNEMLİ: WhatsApp numaranızı ve iletişim bilgilerinizi aşağıdaki
   SITE_CONFIG bölümünden TEK YERDEN değiştirebilirsiniz. Değiştirdiğinizde
   sitedeki tüm WhatsApp butonları ve linkleri otomatik güncellenir.
   ========================================================================== */

/* --------------------------------------------------------------------------
   ⚙️  SİTE AYARLARI  — burayı düzenleyin
   -------------------------------------------------------------------------- */
const SITE_CONFIG = {
  // WhatsApp numarası: ülke kodu + numara, sadece rakam. Örn: Türkiye 0532 111 22 33  ->  "905321112233"
  whatsappNumber: "905389158538",

  // WhatsApp butonlarına tıklanınca gidecek varsayılan mesaj:
  whatsappDefaultText: "Merhaba, bilgi almak istiyorum.",

  // İletişim formu gönderilince mesajın iletileceği yer: "whatsapp" veya "email"
  formTarget: "whatsapp",

  // formTarget "email" ise mesajların gideceği e-posta:
  email: "info@miramoglumotors.com"
};

/* --------------------------------------------------------------------------
   Yardımcı: WhatsApp linki üret
   -------------------------------------------------------------------------- */
function waLink(text) {
  const msg = encodeURIComponent(text || SITE_CONFIG.whatsappDefaultText);
  return "https://wa.me/" + SITE_CONFIG.whatsappNumber + "?text=" + msg;
}

document.addEventListener("DOMContentLoaded", function () {

  /* ----------------------------------------------------------------------
     1) Tüm WhatsApp linklerini tek numaradan doldur
     Kullanım: <a class="js-wa" data-wa-text="Özel mesaj">...</a>
     ---------------------------------------------------------------------- */
  // TÜM WhatsApp butonları aynı linke gider (SITE_CONFIG'deki numara + varsayılan mesaj)
  document.querySelectorAll(".js-wa, .js-wa-order").forEach(function (el) {
    el.setAttribute("href", waLink());
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  // WhatsApp yüzen butonuna yanıp sönen LED halkasını ekle
  document.querySelectorAll(".wa-float__btn").forEach(function (btn) {
    if (btn.querySelector(".wa-float__leds")) return;
    var ring = document.createElement("span");
    ring.className = "wa-float__leds";
    ring.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 12; i++) {
      var led = document.createElement("i");
      led.style.setProperty("--i", i);
      ring.appendChild(led);
    }
    btn.insertBefore(ring, btn.firstChild);
  });

  /* ----------------------------------------------------------------------
     2) Header: kaydırınca gölge
     ---------------------------------------------------------------------- */
  const header = document.querySelector(".header");
  const onScroll = function () {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
    const toTop = document.querySelector(".to-top");
    if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 500);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ----------------------------------------------------------------------
     3) Mobil menü
     ---------------------------------------------------------------------- */
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  const backdrop = document.querySelector(".nav-backdrop");
  function closeNav() {
    if (nav) nav.classList.remove("is-open");
    if (backdrop) backdrop.classList.remove("is-open");
    document.body.style.overflow = "";
  }
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      if (backdrop) backdrop.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
  }
  if (backdrop) backdrop.addEventListener("click", closeNav);
  document.querySelectorAll(".nav__link").forEach(function (l) {
    l.addEventListener("click", closeNav);
  });

  /* ----------------------------------------------------------------------
     4) Yukarı çık butonu
     ---------------------------------------------------------------------- */
  const toTop = document.querySelector(".to-top");
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ----------------------------------------------------------------------
     5) Kaydırma ile belirme animasyonu
     ---------------------------------------------------------------------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (r) { io.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add("is-in"); });
  }

  /* ----------------------------------------------------------------------
     6) Hero slider (varsa)
     ---------------------------------------------------------------------- */
  const slides = document.querySelectorAll(".hero__slide");
  const dots = document.querySelectorAll(".hero__dot");
  if (slides.length > 1) {
    let idx = 0, timer;
    const go = function (n) {
      slides[idx].classList.remove("is-active");
      if (dots[idx]) dots[idx].classList.remove("is-active");
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add("is-active");
      if (dots[idx]) dots[idx].classList.add("is-active");
    };
    const start = function () { timer = setInterval(function () { go(idx + 1); }, 6000); };
    const reset = function () { clearInterval(timer); start(); };
    dots.forEach(function (d, i) { d.addEventListener("click", function () { go(i); reset(); }); });
    start();
  }

  /* ----------------------------------------------------------------------
     7) Ürünler sayfası: arama + model/tip filtresi + sıralama
     ---------------------------------------------------------------------- */
  const productList = document.querySelector("[data-product-list]");
  if (productList) {
    const cards = Array.prototype.slice.call(productList.querySelectorAll(".product-card"));
    const searchInput = document.querySelector("[data-search]");
    const modelLinks = document.querySelectorAll("[data-model]");
    const typeLinks = document.querySelectorAll("[data-type]");
    const sortSelect = document.querySelector("[data-sort]");
    const countEl = document.querySelector("[data-count]");
    let activeModel = "all", activeType = "all", term = "";

    function priceOf(card) {
      return parseFloat(card.getAttribute("data-price-value") || "0");
    }
    function setActive(list, attr, val) {
      list.forEach(function (l) { l.classList.toggle("is-active", l.getAttribute(attr) === val); });
    }
    function closeFilters() {
      const fp = document.querySelector(".filters");
      if (fp) fp.classList.remove("is-open");
    }
    function apply() {
      let visible = 0;
      cards.forEach(function (card) {
        const model = card.getAttribute("data-model") || "";
        const type = card.getAttribute("data-type") || "";
        const name = (card.getAttribute("data-name") || "").toLowerCase();
        const okModel = activeModel === "all" || model === activeModel;
        const okType = activeType === "all" || type === activeType;
        const okTerm = !term || name.indexOf(term) !== -1;
        const show = okModel && okType && okTerm;
        card.classList.toggle("hidden", !show);
        if (show) visible++;
      });
      if (countEl) countEl.textContent = visible;
      const empty = document.querySelector("[data-empty]");
      if (empty) empty.classList.toggle("hidden", visible !== 0);
    }
    function sort(mode) {
      const sorted = cards.slice().sort(function (a, b) {
        if (mode === "price-asc") return priceOf(a) - priceOf(b);
        if (mode === "price-desc") return priceOf(b) - priceOf(a);
        if (mode === "name") return (a.getAttribute("data-name") || "").localeCompare(b.getAttribute("data-name") || "", "tr");
        return 0;
      });
      sorted.forEach(function (c) { productList.appendChild(c); });
    }

    if (searchInput) searchInput.addEventListener("input", function () { term = this.value.trim().toLowerCase(); apply(); });

    modelLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        activeModel = this.getAttribute("data-model");
        setActive(modelLinks, "data-model", activeModel);
        apply(); closeFilters();
      });
    });
    typeLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        activeType = this.getAttribute("data-type");
        setActive(typeLinks, "data-type", activeType);
        apply(); closeFilters();
      });
    });
    if (sortSelect) sortSelect.addEventListener("change", function () { sort(this.value); });

    // URL parametreleri: ?model=sultan & ?tip=motor
    const params = new URLSearchParams(window.location.search);
    const pModel = params.get("model");
    const pType = params.get("tip");
    if (pModel) { activeModel = pModel; setActive(modelLinks, "data-model", pModel); }
    if (pType) { activeType = pType; setActive(typeLinks, "data-type", pType); }
    apply();

    // Mobil filtre aç/kapat
    const filterToggle = document.querySelector(".filter-toggle");
    const filtersPanel = document.querySelector(".filters");
    if (filterToggle && filtersPanel) {
      filterToggle.addEventListener("click", function () { filtersPanel.classList.toggle("is-open"); });
    }
  }

  /* ----------------------------------------------------------------------
     8) Ürün detay: galeri küçük resimleri
     ---------------------------------------------------------------------- */
  const mainImg = document.querySelector("[data-gallery-main]");
  if (mainImg) {
    document.querySelectorAll("[data-thumb]").forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        document.querySelectorAll("[data-thumb]").forEach(function (t) { t.classList.remove("is-active"); });
        this.classList.add("is-active");
        const thumbImg = this.querySelector("img");
        mainImg.setAttribute("src", thumbImg.getAttribute("src"));
        mainImg.classList.toggle("img--cutout", thumbImg.classList.contains("img--cutout"));
      });
    });
  }

  /* ----------------------------------------------------------------------
     9) Ürün detay: sekmeler
     ---------------------------------------------------------------------- */
  const tabBtns = document.querySelectorAll(".tab-btn");
  if (tabBtns.length) {
    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = this.getAttribute("data-tab");
        tabBtns.forEach(function (b) { b.classList.remove("is-active"); });
        this.classList.add("is-active");
        document.querySelectorAll(".tab-panel").forEach(function (p) {
          p.classList.toggle("is-active", p.getAttribute("data-panel") === target);
        });
      });
    });
  }

  /* ----------------------------------------------------------------------
     10) İletişim formu — WhatsApp veya e-posta ile gönder
     ---------------------------------------------------------------------- */
  const form = document.querySelector("[data-contact-form]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const data = new FormData(form);
      const ad = data.get("ad") || "";
      const tel = data.get("telefon") || "";
      const eposta = data.get("eposta") || "";
      const konu = data.get("konu") || "";
      const mesaj = data.get("mesaj") || "";
      const body =
        "Yeni İletişim Talebi%0A%0A" +
        "Ad Soyad: " + ad + "%0A" +
        "Telefon: " + tel + "%0A" +
        "E-posta: " + eposta + "%0A" +
        "Konu: " + konu + "%0A%0A" +
        "Mesaj: " + mesaj;

      if (SITE_CONFIG.formTarget === "email") {
        window.location.href = "mailto:" + SITE_CONFIG.email +
          "?subject=" + encodeURIComponent("İletişim: " + konu) +
          "&body=" + body;
      } else {
        const plain = decodeURIComponent(body).replace(/%0A/g, "\n");
        window.open(waLink(plain), "_blank", "noopener");
      }
      const ok = document.querySelector("[data-form-success]");
      if (ok) { ok.classList.remove("hidden"); form.reset(); }
    });
  }

  /* ----------------------------------------------------------------------
     11) Yıl bilgisini otomatik güncelle (footer)
     ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ----------------------------------------------------------------------
     12) İletişim haritası (Leaflet) — konum #map üzerindeki data-lat/lng
     ---------------------------------------------------------------------- */
  const mapEl = document.getElementById("map");
  if (mapEl && window.L) {
    const lat = parseFloat(mapEl.dataset.lat);
    const lng = parseFloat(mapEl.dataset.lng);
    const zoom = parseInt(mapEl.dataset.zoom, 10) || 16;

    const map = L.map(mapEl, { scrollWheelZoom: false }).setView([lat, lng], zoom);
    // Sayfa kaydırılırken harita takılmasın; tıklayınca tekerlek yakınlaştırma açılır
    map.on("click", function () { map.scrollWheelZoom.enable(); });
    map.on("mouseout", function () { map.scrollWheelZoom.disable(); });

    // OpenStreetMap karoları (anahtar gerekmez); koyu görünüm CSS filtresiyle verilir
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    const pinTpl = document.getElementById("map-pin");
    const icon = L.divIcon({
      className: "map-pin",
      html: '<div class="map-pin__box">' + (pinTpl ? pinTpl.innerHTML : "") + '</div><div class="map-pin__tail"></div>',
      iconSize: [58, 68],
      iconAnchor: [29, 68],
      popupAnchor: [0, -66]
    });

    const directions = "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng;
    L.marker([lat, lng], { icon: icon, title: "Miramoğlu Motorlu Araçlar", alt: "Miramoğlu Motorlu Araçlar" })
      .addTo(map)
      .bindPopup(
        "<b>Miramoğlu Motorlu Araçlar</b>" +
        "Koşukavak Mahallesi, 4244/4 Sokak, A Blok, No:2/1610 Bornova / İzmir<br>" +
        '<a href="' + directions + '" target="_blank" rel="noopener">Yol tarifi al ↗</a>'
      );
  }
});
