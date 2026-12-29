/* ============================================================
   Kesar & Crumb — Interactive Storefront, Custom Cake Studio,
   Owner Photo Upload Manager & Indian Checkout (Vanilla JS)
   ============================================================ */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    catalog: "kc_catalog_v1",
    gallery: "kc_gallery_v1",
    hero: "kc_hero_v1",
    cart: "kc_cart_v1",
    city: "kc_city_v1",
  };

  /* ---------- Demo Data (Indian Patisserie) ---------- */
  const DEFAULT_HERO = "assets/hero-cake.jpg";

  const DEFAULT_CAKES = [
    {
      id: "shahi-rasmalai",
      name: "Shahi Rasmalai Kesar Cake",
      category: "Indian Fusion",
      basePrice: 999,
      mrp: 1199,
      rating: 4.9,
      reviews: 412,
      eggless: true,
      badge: "Bestseller",
      image: "assets/rasmalai-cake.jpg",
      occasions: ["Birthday", "Anniversary", "Festive", "Gifting", "Midnight"],
      description:
        "Pillow-soft cardamom sponge soaked in Kashmiri saffron milk, finished with mini rasmalai discs, crushed Iranian pistachios & dried rose petals.",
      uploaded: false,
    },
    {
      id: "alphonso-mango",
      name: "Ratnagiri Alphonso Mango",
      category: "Fruit & Fresh Cream",
      basePrice: 899,
      mrp: 1049,
      rating: 4.9,
      reviews: 286,
      eggless: true,
      badge: "Seasonal Hit",
      image: "assets/mango-cake.jpg",
      occasions: ["Birthday", "Gifting", "Festive", "Midnight"],
      description:
        "Hand-whisked fresh cream layered with genuine Ratnagiri Alphonso pulp, golden mango glaze, delicate mango rose slices & mint.",
      uploaded: false,
    },
    {
      id: "gulab-jamun-rabri",
      name: "Warm Gulab Jamun Rabri Cake",
      category: "Indian Fusion",
      basePrice: 949,
      mrp: 1149,
      rating: 4.8,
      reviews: 339,
      eggless: true,
      badge: "Festive Pick",
      image: "assets/gulab-jamun-cake.jpg",
      occasions: ["Festive", "Birthday", "Anniversary", "Gifting"],
      description:
        "Fluffy rose-cardamom sponge frosted with silky rabri cream and crowned with syrup-glazed gulab jamuns, slivered almonds & saffron strands.",
      uploaded: false,
    },
    {
      id: "crimson-red-velvet",
      name: "Crimson Red Velvet Cream Cheese",
      category: "Chocolate & Truffle",
      basePrice: 849,
      mrp: 999,
      rating: 4.8,
      reviews: 518,
      eggless: true,
      badge: "Romantic",
      image: "assets/red-velvet-cake.jpg",
      occasions: ["Anniversary", "Birthday", "Midnight", "Wedding"],
      description:
        "Velvety cocoa-tinted sponge paired with tangy whipped cream cheese frosting, fine ruby crumb border & icing-sugar dusted strawberries.",
      uploaded: false,
    },
    {
      id: "butterscotch-praline",
      name: "Roasted Praline Butterscotch",
      category: "Fruit & Fresh Cream",
      basePrice: 699,
      mrp: 829,
      rating: 4.7,
      reviews: 624,
      eggless: true,
      badge: "Classic Fav",
      image: "assets/butterscotch-cake.jpg",
      occasions: ["Birthday", "Gifting", "Midnight", "Festive"],
      description:
        "Golden caramel drip over silky buttercream rosettes, filled with handcrafted crunchy cashew-almond praline shards & vanilla bean sponge.",
      uploaded: false,
    },
    {
      id: "royal-two-tier",
      name: "Royal Shaadi Two-Tier Cake",
      category: "Celebration Tiers",
      basePrice: 3499,
      mrp: 3999,
      rating: 5.0,
      reviews: 94,
      eggless: true,
      badge: "Luxury Tier",
      image: "assets/tier-celebration-cake.jpg",
      occasions: ["Wedding", "Anniversary", "Festive"],
      description:
        "Showstopping textured ivory buttercream two-tier centerpiece adorned with delicate 24K gold leaf touches, fresh white roses & peach ranunculus.",
      uploaded: false,
    },
  ];

  const DEFAULT_GALLERY = [
    { id: "g1", title: "Saffron Pistachio Rose Hero", tag: "Signature Finish", image: "assets/hero-cake.jpg", uploaded: false },
    { id: "g2", title: "Shahi Rasmalai Celebration", tag: "Indian Fusion", image: "assets/rasmalai-cake.jpg", uploaded: false },
    { id: "g3", title: "Two-Tier Engagement Floral", tag: "Shaadi & Engagement", image: "assets/tier-celebration-cake.jpg", uploaded: false },
    { id: "g4", title: "Golden Alphonso Mango", tag: "Seasonal Fresh", image: "assets/mango-cake.jpg", uploaded: false },
    { id: "g5", title: "Royal Gulab Jamun Rabri", tag: "Festive Special", image: "assets/gulab-jamun-cake.jpg", uploaded: false },
    { id: "g6", title: "Crimson Velvet Strawberries", tag: "Anniversary", image: "assets/red-velvet-cake.jpg", uploaded: false },
    { id: "g7", title: "Cashew Praline Butterscotch", tag: "Birthday Surprise", image: "assets/butterscotch-cake.jpg", uploaded: false },
  ];

  const PINCODE_PREFIX_MAP = {
    "400": "Mumbai",
    "401": "Mumbai / Thane",
    "110": "Delhi NCR",
    "122": "Gurugram (Delhi NCR)",
    "201": "Noida (Delhi NCR)",
    "560": "Bengaluru",
    "500": "Hyderabad",
    "411": "Pune",
    "600": "Chennai",
    "700": "Kolkata",
    "380": "Ahmedabad",
    "302": "Jaipur",
  };

  const PROMO_CODES = {
    MITHAS10: { type: "percent", value: 10, label: "10% Festive Discount applied!" },
    FIRSTCAKE: { type: "flat", value: 150, label: "₹150 off your first cake!" },
    MIDNIGHT: { type: "free_delivery", value: 0, label: "Free delivery unlocked!" },
  };

  /* ---------- Persistent State Helpers ---------- */
  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      showToast("Browser storage is almost full. Try smaller or fewer photos.");
      return false;
    }
  }

  const formatINR = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

  function escapeHTML(str = "") {
    return String(str).replace(/[&<>"']/g, (m) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]
    ));
  }

  /* Resize/compress uploaded images via canvas so localStorage stays fast */
  function compressImageFile(file, maxSize = 900, quality = 0.82) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("Please select a valid image file (JPG, PNG, or WEBP)."));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image data."));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxSize || height > maxSize) {
            const ratio = Math.min(maxSize / width, maxSize / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------- App State ---------- */
  let cakes = readStorage(STORAGE_KEYS.catalog, DEFAULT_CAKES);
  let gallery = readStorage(STORAGE_KEYS.gallery, DEFAULT_GALLERY);
  let heroImageSrc = readStorage(STORAGE_KEYS.hero, DEFAULT_HERO);
  let cart = readStorage(STORAGE_KEYS.cart, []);
  let selectedCity = readStorage(STORAGE_KEYS.city, "Mumbai");

  let filters = {
    category: "All",
    occasion: "all",
    egglessOnly: false,
    search: "",
    sort: "featured",
  };

  let appliedPromo = null;
  let ownerEditMode = false;
  let pendingSwapCakeId = null;
  let newCakeUploadedDataUrl = null;

  /* Custom Studio State */
  const studio = {
    diet: "Eggless",
    dietExtra: 0,
    weight: 1,
    tiers: 1,
    shape: "round",
    flavor: "Kesar Elaichi & Pistachio",
    ratePerKg: 1399,
    filling: "Saffron Rabri Cream",
    fillingExtra: 120,
    color: "#F7EFE2",
    colorName: "Ivory Cream",
    drip: "none",
    dripLabel: "Clean Matte",
    dripExtra: 0,
    sweetness: "Regular",
    toppings: new Map([["Pistachio & Rose", 90]]),
    message: "Happy Birthday!",
    slot: "Standard (10 AM - 6 PM)",
    slotExtra: 0,
    addons: new Map(),
    refImage: null,
    refName: "",
  };

  /* Quick-Customize Modal State */
  let activeModalCake = null;
  let pmState = {
    diet: "Eggless",
    weight: 0.5,
    mult: 1,
    shape: "Round",
    shapeExtra: 0,
    sweetness: "Regular",
    message: "",
    date: "",
    slot: "Standard (10 AM - 6 PM)",
    slotExtra: 0,
    addons: new Map(),
    refImage: null,
    refName: "",
  };

  /* ---------- DOM References ---------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  /* ---------- Toast Notifications ---------- */
  function showToast(msg) {
    const wrap = $("#toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  /* ---------- Header & Navigation ---------- */
  function syncCityUI() {
    $("#selectedCityLabel").textContent = selectedCity;
    const coCity = $("#coCity");
    if (coCity) coCity.value = selectedCity;
    $$("#cityPills .city-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.city === selectedCity);
    });
    writeStorage(STORAGE_KEYS.city, selectedCity);
  }

  function setOwnerEditMode(active) {
    ownerEditMode = active;
    document.body.classList.toggle("owner-edit-mode", active);
    const btn = $("#ownerModeBtn");
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
    $("#ownerBanner").hidden = !active;
    if (active) {
      showToast("Photo Edit Mode ON — click any cake photo badge to upload");
    }
  }

  /* ---------- Render Menu Catalog ---------- */
  function getFilteredCakes() {
    return cakes
      .filter((c) => {
        if (filters.category === "Uploaded") return Boolean(c.uploaded);
        if (filters.category !== "All" && c.category !== filters.category) return false;
        if (filters.occasion !== "all" && !(c.occasions || []).includes(filters.occasion) && !c.uploaded) return false;
        if (filters.egglessOnly && !c.eggless) return false;
        if (filters.search) {
          const q = filters.search.toLowerCase();
          const hay = `${c.name} ${c.category} ${c.description} ${c.badge || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (filters.sort === "price-asc") return a.basePrice - b.basePrice;
        if (filters.sort === "price-desc") return b.basePrice - a.basePrice;
        if (filters.sort === "rating") return (b.rating || 4.8) - (a.rating || 4.8);
        return (b.uploaded ? 1 : 0) - (a.uploaded ? 1 : 0);
      });
  }

  function renderCatalog() {
    const grid = $("#cakeGrid");
    const empty = $("#menuEmptyState");
    const list = getFilteredCakes();

    $("#catalogCountLabel").textContent = `Showing ${list.length} cake${list.length === 1 ? "" : "s"}`;

    if (list.length === 0) {
      grid.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    grid.innerHTML = list
      .map((c) => {
        const dietIcon = c.eggless
          ? `<span class="veg-dot-icon" title="Eggless"></span>`
          : `<span class="nonveg-dot-icon" title="Contains Egg"></span>`;
        const mrpHtml = c.mrp && c.mrp > c.basePrice ? `<span class="mrp-strike">${formatINR(c.mrp)}</span>` : "";
        return `
          <article class="cake-card" data-id="${escapeHTML(c.id)}">
            <div class="cake-media" data-open-modal="${escapeHTML(c.id)}">
              <img src="${escapeHTML(c.image)}" alt="${escapeHTML(c.name)}" loading="lazy" />
              <div class="card-badges">
                <span class="diet-chip">${dietIcon}</span>
                ${c.badge ? `<span class="tag-chip ${c.uploaded ? "uploaded" : ""}">${escapeHTML(c.badge)}</span>` : ""}
              </div>
              <button type="button" class="photo-swap-overlay card-swap-btn" data-swap-photo="${escapeHTML(c.id)}" title="Upload replacement image for ${escapeHTML(c.name)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <path d="M4 8h3l2-2h6l2 2h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"/>
                  <circle cx="12" cy="13" r="3.5"/>
                </svg>
                <span>Change Photo</span>
              </button>
            </div>
            <div class="cake-body">
              <div class="cake-meta-row">
                <span>${escapeHTML(c.category)}</span>
                <span class="cake-rating"><span>★</span> ${(c.rating || 4.9).toFixed(1)} (${c.reviews || 12})</span>
              </div>
              <h3 class="cake-title" data-open-modal="${escapeHTML(c.id)}">${escapeHTML(c.name)}</h3>
              <p class="cake-desc">${escapeHTML(c.description)}</p>
              <div class="cake-footer">
                <div class="cake-price">
                  <strong>${formatINR(c.basePrice)}${mrpHtml}</strong>
                  <small>for 0.5 kg · Customisable</small>
                </div>
                <div class="card-btns">
                  <button type="button" class="btn btn-outline btn-sm" data-quick-add="${escapeHTML(c.id)}">+ Add</button>
                  <button type="button" class="btn btn-primary btn-sm" data-open-modal="${escapeHTML(c.id)}">Customise</button>
                </div>
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  /* ---------- Render Gallery ---------- */
  function renderGallery() {
    const grid = $("#galleryGrid");
    grid.innerHTML = gallery
      .map(
        (g) => `
        <figure class="gallery-item" data-gallery-id="${escapeHTML(g.id)}">
          <img src="${escapeHTML(g.image)}" alt="${escapeHTML(g.title)}" loading="lazy" />
          ${g.uploaded ? `<button type="button" class="gallery-delete" data-delete-gallery="${escapeHTML(g.id)}" title="Remove uploaded photo">×</button>` : ""}
          <figcaption class="gallery-overlay">
            <small>${escapeHTML(g.tag || "Studio")}</small>
            <strong>${escapeHTML(g.title)}</strong>
          </figcaption>
        </figure>`
      )
      .join("");
  }

  /* ---------- Render Manage Existing Photos Tab ---------- */
  function renderManagePhotos() {
    const grid = $("#managePhotosGrid");
    const heroCard = `
      <div class="manage-item">
        <img src="${escapeHTML(heroImageSrc)}" alt="Hero banner cake" />
        <div class="manage-item-body">
          <strong>Homepage Hero Banner</strong>
          <small>Main editorial banner image</small>
          <div class="manage-actions">
            <label class="btn btn-primary btn-sm" for="heroPhotoInput">Upload Photo</label>
          </div>
        </div>
      </div>`;

    const items = cakes
      .map(
        (c) => `
        <div class="manage-item">
          <img src="${escapeHTML(c.image)}" alt="${escapeHTML(c.name)}" />
          <div class="manage-item-body">
            <strong>${escapeHTML(c.name)}</strong>
            <small>${formatINR(c.basePrice)} · ${c.uploaded ? "Your Upload" : "Demo Cake"}</small>
            <div class="manage-actions">
              <button type="button" class="btn btn-outline btn-sm" data-swap-photo="${escapeHTML(c.id)}">Upload Photo</button>
              ${c.uploaded ? `<button type="button" class="btn btn-sm" style="color:#a62b21;border:1px solid #e6c6c2" data-delete-cake="${escapeHTML(c.id)}">Delete</button>` : ""}
            </div>
          </div>
        </div>`
      )
      .join("");

    grid.innerHTML = heroCard + items;
  }

  /* ---------- Custom Cake Studio Live Visualizer & Pricing ---------- */
  function computeStudioPrice() {
    const base = Math.round(studio.ratePerKg * studio.weight);
    const tierExtra = studio.tiers === 2 ? 450 : studio.tiers === 3 ? 950 : 0;
    const shapeExtra = studio.shape === "heart" ? 150 : studio.shape === "square" ? 100 : 0;
    let toppingsTotal = 0;
    studio.toppings.forEach((v) => { toppingsTotal += v; });
    let addonsTotal = 0;
    studio.addons.forEach((v) => { addonsTotal += v; });
    const extras = studio.dietExtra + studio.fillingExtra + studio.dripExtra + tierExtra + shapeExtra + toppingsTotal + addonsTotal;
    const subtotal = base + extras;
    const gst = Math.round(subtotal * 0.05);
    const total = subtotal + gst + studio.slotExtra;
    return { base, extras, gst, delivery: studio.slotExtra, total, subtotal };
  }

  function renderStudioPreview() {
    const model = $("#cakeModel");
    model.className = `cake-stand-wrap shape-${studio.shape}`;

    const tiersWrap = $("#cakeTiers");
    const tierConfigs =
      studio.tiers === 1
        ? [{ w: 196, h: 92 }]
        : studio.tiers === 2
        ? [{ w: 132, h: 66 }, { w: 198, h: 78 }]
        : [{ w: 100, h: 52 }, { w: 148, h: 60 }, { w: 204, h: 66 }];

    const toppingClasses = {
      "Pistachio & Rose": ["gem-pistachio", "gem-rose", "gem-pistachio", "gem-rose"],
      "Edible Gold Leaf": ["gem-gold", "gem-gold"],
      "Mini Rasmalai": ["gem-rasmalai", "gem-rasmalai"],
      "Fresh Berries": ["gem-berry", "gem-berry", "gem-berry"],
      "Chocolate Curls": ["gem-choco", "gem-choco"],
      "Marigold & Floral": ["gem-floral", "gem-floral"],
    };

    const gems = [];
    studio.toppings.forEach((_, name) => {
      (toppingClasses[name] || []).forEach((cls) => gems.push(`<span class="topping-gem ${cls}"></span>`));
    });
    const toppingsHtml = gems.slice(0, 9).join("");

    tiersWrap.innerHTML = tierConfigs
      .map((t, idx) => {
        const isTop = idx === 0;
        const dripHtml = studio.drip !== "none" ? `<div class="tier-drip" style="--drip-color:${studio.drip}"></div>` : "";
        return `
          <div class="cake-tier ${isTop ? "top-tier" : ""}" style="width:${t.w}px;height:${t.h}px;--tier-color:${studio.color}">
            ${isTop ? `<div class="tier-toppings">${toppingsHtml}</div>` : ""}
            ${dripHtml}
            <div class="tier-band"></div>
          </div>`;
      })
      .join("");

    const plaqueText = studio.message.trim() || "Your Celebration Message";
    $("#cakePlaque").textContent = plaqueText;

    const dietIcon = studio.diet === "With Egg"
      ? `<span class="nonveg-dot-icon"></span>`
      : `<span class="veg-dot-icon"></span>`;
    $("#previewDietBadge").innerHTML = `${dietIcon} ${escapeHTML(studio.diet)}`;
    $("#previewWeightBadge").textContent = `${studio.weight} kg · ${studio.tiers} Tier${studio.tiers > 1 ? "s" : ""}`;

    const specs = [
      studio.flavor,
      studio.filling,
      studio.colorName,
      studio.drip === "none" ? "Clean Finish" : studio.dripLabel,
      studio.shape.charAt(0).toUpperCase() + studio.shape.slice(1),
      studio.sweetness,
    ];
    $("#studioSummarySpecs").innerHTML = specs.map((s) => `<span class="spec-tag">${escapeHTML(s)}</span>`).join("");

    const p = computeStudioPrice();
    $("#pbWeight").textContent = `${studio.weight} kg`;
    $("#pbBase").textContent = formatINR(p.base);
    $("#pbExtras").textContent = formatINR(p.extras);
    $("#pbDelivery").textContent = p.delivery === 0 ? "Free" : formatINR(p.delivery);
    $("#pbTotal").textContent = formatINR(p.total);
    $("#addCustomCakePrice").textContent = formatINR(p.total);
  }

  /* ---------- Product Quick-Customize Modal ---------- */
  function openProductModal(cakeId) {
    const cake = cakes.find((c) => c.id === cakeId);
    if (!cake) return;
    activeModalCake = cake;

    const today = new Date();
    const iso = today.toISOString().split("T")[0];

    pmState = {
      diet: cake.eggless ? "Eggless" : "With Egg",
      weight: 0.5,
      mult: 1,
      shape: "Round",
      shapeExtra: 0,
      sweetness: "Regular",
      message: "",
      date: iso,
      slot: "Standard (10 AM - 6 PM)",
      slotExtra: 0,
      addons: new Map(),
      refImage: null,
      refName: "",
    };

    $("#pmImg").src = cake.image;
    $("#pmImg").alt = cake.name;
    $("#pmTitle").textContent = cake.name;
    $("#pmDesc").textContent = cake.description;
    $("#pmRating").textContent = `★ ${(cake.rating || 4.9).toFixed(1)} (${cake.reviews || 12} reviews)`;
    $("#pmDietTag").innerHTML = cake.eggless
      ? `<span class="veg-dot-icon"></span> Eggless Available`
      : `<span class="nonveg-dot-icon"></span> Contains Egg`;

    $("#pmMessage").value = "";
    $("#pmDate").value = iso;
    $("#pmDate").min = iso;
    $("#pmSlot").selectedIndex = 0;
    $("#pmPlaquePreview").hidden = true;
    $("#pmRefLabel").textContent = "📷 Optional: Upload photo print / reference";

    // Reset chip active states
    $$("#pmDietChoices .choice-chip").forEach((b) => b.classList.toggle("active", b.dataset.diet === pmState.diet));
    $$("#pmWeightChoices .choice-chip").forEach((b) => b.classList.toggle("active", b.dataset.weight === "0.5"));
    $$("#pmShapeChoices .choice-chip").forEach((b) => b.classList.toggle("active", b.dataset.shape === "Round"));
    $$("#pmSweetChoices .choice-chip").forEach((b) => b.classList.toggle("active", b.dataset.sweet === "Regular"));
    $$("#pmAddonsChoices .choice-chip").forEach((b) => b.classList.remove("active"));

    updateProductModalPrice();
    $("#productModalBackdrop").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeProductModal() {
    $("#productModalBackdrop").hidden = true;
    document.body.style.overflow = "";
    activeModalCake = null;
  }

  function computeProductModalPrice() {
    if (!activeModalCake) return 0;
    const base = Math.round(activeModalCake.basePrice * pmState.mult);
    let addons = 0;
    pmState.addons.forEach((v) => { addons += v; });
    const sweetExtra = pmState.sweetness === "Sugar-Free" ? 150 : 0;
    const subtotal = base + pmState.shapeExtra + addons + sweetExtra;
    const gst = Math.round(subtotal * 0.05);
    return subtotal + gst + pmState.slotExtra;
  }

  function updateProductModalPrice() {
    $("#pmTotalPrice").textContent = formatINR(computeProductModalPrice());
  }

  /* ---------- Cart Logic ---------- */
  function saveCart() {
    writeStorage(STORAGE_KEYS.cart, cart);
  }

  function addToCart(item) {
    cart.unshift({
      uid: "ci_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      qty: 1,
      ...item,
    });
    saveCart();
    renderCart();
    openCart();
    showToast(`Added "${item.name}" to your bag`);
  }

  function computeCartTotals() {
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const maxDeliveryFee = cart.reduce((m, item) => Math.max(m, item.deliveryFee || 0), 0);
    let discount = 0;
    let deliveryFee = maxDeliveryFee;

    if (appliedPromo && subtotal > 0) {
      if (appliedPromo.type === "percent") {
        discount = Math.round((subtotal * appliedPromo.value) / 100);
      } else if (appliedPromo.type === "flat") {
        discount = Math.min(appliedPromo.value, subtotal);
      } else if (appliedPromo.type === "free_delivery") {
        deliveryFee = 0;
      }
    }

    const taxable = Math.max(0, subtotal - discount);
    const gst = Math.round(taxable * 0.05);
    const total = taxable + gst + deliveryFee;
    return { subtotal, discount, gst, deliveryFee, total };
  }

  function renderCart() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    $("#cartCount").textContent = String(count);
    $("#cartSubLabel").textContent = `${count} item${count === 1 ? "" : "s"}`;

    const container = $("#cartItemsContainer");
    const foot = $("#cartFooter");

    if (cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <strong>Your celebration bag is empty</strong>
          <p>Explore our handcrafted Indian fusion cakes or design a bespoke cake in the studio.</p>
          <a href="#menu" class="btn btn-primary btn-sm" id="cartExploreLink">Browse Cakes</a>
        </div>`;
      foot.hidden = true;
      const link = $("#cartExploreLink");
      if (link) link.addEventListener("click", closeCart);
      return;
    }

    foot.hidden = false;
    container.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <img class="cart-item-img" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" />
          <div>
            <div class="cart-item-head">
              <strong>${escapeHTML(item.name)}</strong>
              <button type="button" class="cart-remove" data-remove-cart="${escapeHTML(item.uid)}" aria-label="Remove item">Remove</button>
            </div>
            <div class="cart-item-opts">${escapeHTML(item.summary)}</div>
            ${
              item.refImage
                ? `<div class="cart-ref-tag"><img src="${escapeHTML(item.refImage)}" alt="Reference" /> Ref photo attached</div>`
                : ""
            }
            <div class="cart-item-bottom">
              <div class="qty-control">
                <button type="button" data-qty-dec="${escapeHTML(item.uid)}">−</button>
                <span>${item.qty}</span>
                <button type="button" data-qty-inc="${escapeHTML(item.uid)}">+</button>
              </div>
              <strong>${formatINR(item.unitPrice * item.qty)}</strong>
            </div>
          </div>
        </div>`
      )
      .join("");

    const t = computeCartTotals();
    $("#cartSubtotal").textContent = formatINR(t.subtotal);
    $("#cartDiscountRow").hidden = t.discount <= 0;
    $("#cartDiscount").textContent = `-${formatINR(t.discount)}`;
    $("#cartDelivery").textContent = t.deliveryFee === 0 ? "Free" : formatINR(t.deliveryFee);
    $("#cartGst").textContent = formatINR(t.gst);
    $("#cartTotal").textContent = formatINR(t.total);
  }

  function openCart() {
    $("#cartBackdrop").hidden = false;
    $("#cartDrawer").classList.add("open");
    $("#cartDrawer").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    $("#cartBackdrop").hidden = true;
    $("#cartDrawer").classList.remove("open");
    $("#cartDrawer").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* ---------- Checkout Modal ---------- */
  function openCheckout() {
    if (cart.length === 0) return;
    closeCart();
    $("#checkoutFormView").hidden = false;
    $("#checkoutSuccessView").hidden = true;
    $("#coCity").value = selectedCity;
    updateCheckoutPayAmount();
    $("#checkoutBackdrop").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeCheckout() {
    $("#checkoutBackdrop").hidden = true;
    document.body.style.overflow = "";
  }

  function updateCheckoutPayAmount() {
    const t = computeCartTotals();
    const payMethod = document.querySelector('input[name="payMethod"]:checked')?.value || "";
    const codFee = payMethod.includes("Cash on Delivery") ? 40 : 0;
    $("#coPayAmount").textContent = formatINR(t.total + codFee);
  }

  /* ---------- Dropzone Helper ---------- */
  function wireDropzone(el, inputEl, onFiles) {
    el.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      inputEl.click();
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        inputEl.click();
      }
    });
    ["dragenter", "dragover"].forEach((evt) => {
      el.addEventListener(evt, (e) => {
        e.preventDefault();
        el.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      el.addEventListener(evt, (e) => {
        e.preventDefault();
        el.classList.remove("dragover");
      });
    });
    el.addEventListener("drop", (e) => {
      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length) onFiles(files);
    });
    inputEl.addEventListener("change", () => {
      const files = Array.from(inputEl.files || []);
      if (files.length) onFiles(files);
      inputEl.value = "";
    });
  }

  /* ---------- Pincode Check ---------- */
  function checkPincode(pin) {
    const box = $("#pincodeResult");
    box.hidden = false;
    const clean = String(pin).replace(/\D/g, "");
    if (clean.length !== 6) {
      box.className = "pincode-result warn";
      box.textContent = "Please enter a valid 6-digit Indian pincode.";
      return;
    }
    const prefix = clean.slice(0, 3);
    const cityMatch = PINCODE_PREFIX_MAP[prefix];
    if (cityMatch) {
      box.className = "pincode-result ok";
      box.innerHTML = `✅ Delivering to <strong>${escapeHTML(cityMatch)} (${clean})</strong> — Same-day, 2-Hour Express &amp; Midnight slots available!`;
      const baseCity = cityMatch.split(" (")[0].split(" /")[0];
      if (["Mumbai", "Delhi NCR", "Bengaluru", "Hyderabad", "Pune", "Chennai", "Kolkata", "Ahmedabad", "Jaipur"].includes(baseCity)) {
        selectedCity = baseCity;
        syncCityUI();
      }
    } else {
      box.className = "pincode-result ok";
      box.innerHTML = `✅ Next-day &amp; Scheduled chilled delivery available for pincode <strong>${clean}</strong>. (Express slots in 9 metro hubs.)`;
    }
  }

  /* ---------- Event Wiring ---------- */
  function initEvents() {
    // Apply saved hero photo
    $("#heroImage").src = heroImageSrc;
    syncCityUI();

    // Mobile nav toggle
    $("#mobileMenuBtn").addEventListener("click", () => {
      const nav = $("#mobileNav");
      nav.hidden = !nav.hidden;
    });
    $$("#mobileNav a").forEach((a) => {
      a.addEventListener("click", () => { $("#mobileNav").hidden = true; });
    });

    // Location pill jumps to delivery section
    $("#locationPill").addEventListener("click", () => {
      $("#delivery").scrollIntoView({ behavior: "smooth" });
    });

    // Owner Photo Edit Mode
    $("#ownerModeBtn").addEventListener("click", () => setOwnerEditMode(!ownerEditMode));
    $("#exitOwnerModeBtn").addEventListener("click", () => setOwnerEditMode(false));

    // Hero Bestseller floating card
    $("#heroBestsellerBtn").addEventListener("click", () => {
      const target = cakes.find((c) => c.id === "shahi-rasmalai") || cakes[0];
      if (target) openProductModal(target.id);
    });

    // Hero photo replacement upload
    $("#heroPhotoInput").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await compressImageFile(file, 1280, 0.84);
        heroImageSrc = dataUrl;
        $("#heroImage").src = dataUrl;
        writeStorage(STORAGE_KEYS.hero, heroImageSrc);
        renderManagePhotos();
        showToast("Hero banner photo updated & saved!");
      } catch (err) {
        showToast(err.message);
      }
      e.target.value = "";
    });

    // Occasion chips
    $("#occasionChips").addEventListener("click", (e) => {
      const btn = e.target.closest(".occasion-chip");
      if (!btn) return;
      $$("#occasionChips .occasion-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      filters.occasion = btn.dataset.occasion;
      renderCatalog();
      if (filters.occasion !== "all") {
        $("#menu").scrollIntoView({ behavior: "smooth" });
      }
    });

    // Category tabs
    $("#categoryTabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-tab");
      if (!btn) return;
      $$("#categoryTabs .cat-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      filters.category = btn.dataset.category;
      renderCatalog();
    });

    // Search, Eggless filter, Sort, Reset
    $("#menuSearch").addEventListener("input", (e) => {
      filters.search = e.target.value.trim();
      renderCatalog();
    });
    $("#egglessOnlyBtn").addEventListener("click", (e) => {
      filters.egglessOnly = !filters.egglessOnly;
      e.currentTarget.classList.toggle("active", filters.egglessOnly);
      e.currentTarget.setAttribute("aria-pressed", String(filters.egglessOnly));
      renderCatalog();
    });
    $("#sortSelect").addEventListener("change", (e) => {
      filters.sort = e.target.value;
      renderCatalog();
    });
    $("#resetFiltersBtn").addEventListener("click", () => {
      filters = { category: "All", occasion: "all", egglessOnly: false, search: "", sort: "featured" };
      $("#menuSearch").value = "";
      $("#sortSelect").value = "featured";
      $("#egglessOnlyBtn").classList.remove("active");
      $$("#categoryTabs .cat-tab").forEach((b) => b.classList.toggle("active", b.dataset.category === "All"));
      $$("#occasionChips .occasion-chip").forEach((b) => b.classList.toggle("active", b.dataset.occasion === "all"));
      renderCatalog();
    });

    // Delegated clicks on Cake Grid
    $("#cakeGrid").addEventListener("click", (e) => {
      const swapBtn = e.target.closest("[data-swap-photo]");
      if (swapBtn) {
        e.stopPropagation();
        pendingSwapCakeId = swapBtn.dataset.swapPhoto;
        $("#swapCakeFileInput").click();
        return;
      }
      const quickAddBtn = e.target.closest("[data-quick-add]");
      if (quickAddBtn) {
        const cake = cakes.find((c) => c.id === quickAddBtn.dataset.quickAdd);
        if (!cake) return;
        addToCart({
          name: cake.name,
          image: cake.image,
          unitPrice: cake.basePrice,
          deliveryFee: 0,
          summary: `${cake.eggless ? "Eggless" : "With Egg"} · 0.5 kg · Round · Standard Delivery`,
        });
        return;
      }
      const openBtn = e.target.closest("[data-open-modal]");
      if (openBtn) {
        openProductModal(openBtn.dataset.openModal);
      }
    });

    // Reusable swap photo file input (used by card buttons & manage tab)
    $("#swapCakeFileInput").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file || !pendingSwapCakeId) return;
      try {
        const dataUrl = await compressImageFile(file, 900, 0.82);
        const cake = cakes.find((c) => c.id === pendingSwapCakeId);
        if (cake) {
          cake.image = dataUrl;
          writeStorage(STORAGE_KEYS.catalog, cakes);
          renderCatalog();
          renderManagePhotos();
          showToast(`Updated photo for "${cake.name}"`);
        }
      } catch (err) {
        showToast(err.message);
      }
      pendingSwapCakeId = null;
      e.target.value = "";
    });

    /* ----- Custom Cake Studio Events ----- */
    $("#csDietGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-pill");
      if (!btn) return;
      $$("#csDietGroup .choice-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      studio.diet = btn.dataset.diet;
      studio.dietExtra = studio.diet === "Jain Special" ? 120 : studio.diet === "Sugar-Free" ? 180 : 0;
      renderStudioPreview();
    });

    $("#csWeightGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      $$("#csWeightGroup .choice-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      studio.weight = Number(btn.dataset.weight);
      renderStudioPreview();
    });

    $("#csTierGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      $$("#csTierGroup .choice-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      studio.tiers = Number(btn.dataset.tiers);
      renderStudioPreview();
    });

    $("#csShapeGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      $$("#csShapeGroup .choice-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      studio.shape = btn.dataset.shape;
      renderStudioPreview();
    });

    $("#csFlavor").addEventListener("change", (e) => {
      const opt = e.target.selectedOptions[0];
      studio.flavor = opt.value;
      studio.ratePerKg = Number(opt.dataset.rate);
      renderStudioPreview();
    });

    $("#csFilling").addEventListener("change", (e) => {
      const opt = e.target.selectedOptions[0];
      studio.filling = opt.value;
      studio.fillingExtra = Number(opt.dataset.price);
      renderStudioPreview();
    });

    $("#csColorGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".swatch");
      if (!btn) return;
      $$("#csColorGroup .swatch").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      studio.color = btn.dataset.color;
      studio.colorName = btn.dataset.name;
      renderStudioPreview();
    });

    $("#csDripGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      $$("#csDripGroup .choice-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      studio.drip = btn.dataset.drip;
      studio.dripLabel = btn.dataset.label || "Clean Matte";
      studio.dripExtra = Number(btn.dataset.price || 0);
      renderStudioPreview();
    });

    $("#csSweetGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      $$("#csSweetGroup .choice-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      studio.sweetness = btn.dataset.sweet;
      renderStudioPreview();
    });

    $("#csToppingsGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      const key = btn.dataset.topping;
      const price = Number(btn.dataset.price);
      if (studio.toppings.has(key)) {
        studio.toppings.delete(key);
        btn.classList.remove("active");
      } else {
        studio.toppings.set(key, price);
        btn.classList.add("active");
      }
      renderStudioPreview();
    });

    $("#csAddonsGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      const key = btn.dataset.addon;
      const price = Number(btn.dataset.price);
      if (studio.addons.has(key)) {
        studio.addons.delete(key);
        btn.classList.remove("active");
      } else {
        studio.addons.set(key, price);
        btn.classList.add("active");
      }
      renderStudioPreview();
    });

    $("#csMessage").addEventListener("input", (e) => {
      studio.message = e.target.value;
      $("#csMsgCount").textContent = `${studio.message.length}/35`;
      renderStudioPreview();
    });

    $("#csSlot").addEventListener("change", (e) => {
      const opt = e.target.selectedOptions[0];
      studio.slot = opt.value;
      studio.slotExtra = Number(opt.dataset.price);
      renderStudioPreview();
    });

    wireDropzone($("#studioDropzone"), $("#studioRefInput"), async (files) => {
      try {
        const dataUrl = await compressImageFile(files[0], 720, 0.78);
        studio.refImage = dataUrl;
        studio.refName = files[0].name;
        $("#studioRefThumb").src = dataUrl;
        $("#studioRefName").textContent = files[0].name;
        $("#studioRefPreviewStrip").hidden = false;
        showToast("Inspiration photo attached to your custom cake!");
      } catch (err) {
        showToast(err.message);
      }
    });

    $("#removeStudioRefBtn").addEventListener("click", () => {
      studio.refImage = null;
      studio.refName = "";
      $("#studioRefPreviewStrip").hidden = true;
    });

    $("#addCustomCakeBtn").addEventListener("click", () => {
      const p = computeStudioPrice();
      const toppingsList = Array.from(studio.toppings.keys());
      const addonsList = Array.from(studio.addons.keys());
      const details = [
        studio.diet,
        `${studio.weight} kg`,
        `${studio.tiers} Tier`,
        studio.shape,
        `${studio.filling} filling`,
        studio.colorName,
        toppingsList.length ? `Toppings: ${toppingsList.join(", ")}` : "",
        addonsList.length ? `Add-ons: ${addonsList.join(", ")}` : "",
        studio.message.trim() ? `Msg: "${studio.message.trim()}"` : "",
        studio.slot,
      ]
        .filter(Boolean)
        .join(" · ");

      addToCart({
        name: `Custom ${studio.flavor} Cake`,
        image: studio.refImage || "assets/hero-cake.jpg",
        unitPrice: p.subtotal,
        deliveryFee: p.delivery,
        summary: details,
        refImage: studio.refImage || null,
      });
    });

    /* ----- Owner Cake Upload Studio ----- */
    $$(".upload-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        $$(".upload-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const target = tab.dataset.utab;
        $$(".upload-panel").forEach((p) => {
          p.hidden = p.id !== `panel-${target}`;
        });
        if (target === "manage-photos") renderManagePhotos();
      });
    });

    wireDropzone($("#newCakeDropzone"), $("#newCakeFileInput"), async (files) => {
      try {
        const dataUrl = await compressImageFile(files[0], 900, 0.82);
        newCakeUploadedDataUrl = dataUrl;
        $("#newCakePreviewImg").src = dataUrl;
        $("#newCakeDropEmpty").hidden = true;
        $("#newCakePreviewWrap").hidden = false;
        showToast("Cake photo ready! Fill details and click Publish.");
      } catch (err) {
        showToast(err.message);
      }
    });

    $("#clearNewCakePhotoBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      $("#newCakeFileInput").click();
    });

    $("#addCakeForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!newCakeUploadedDataUrl) {
        showToast("Please upload a photo of your cake first.");
        return;
      }
      const name = $("#ucName").value.trim();
      const price = Math.max(199, Number($("#ucPrice").value) || 799);
      const category = $("#ucCategory").value;
      const badge = $("#ucBadge").value;
      const desc = $("#ucDesc").value.trim() || "Freshly handcrafted in our artisan kitchen. Customisable weight, sweetness & celebration message.";
      const eggless = (document.querySelector('input[name="ucDiet"]:checked')?.value || "eggless") === "eggless";
      const alsoGallery = $("#ucAlsoGallery").checked;

      const newCake = {
        id: "up_" + Date.now(),
        name,
        category,
        basePrice: price,
        mrp: Math.round(price * 1.15),
        rating: 5.0,
        reviews: 1,
        eggless,
        badge,
        image: newCakeUploadedDataUrl,
        occasions: ["Birthday", "Anniversary", "Festive", "Gifting"],
        description: desc,
        uploaded: true,
      };

      cakes.unshift(newCake);
      writeStorage(STORAGE_KEYS.catalog, cakes);

      if (alsoGallery) {
        gallery.unshift({
          id: "ug_" + Date.now(),
          title: name,
          tag: category,
          image: newCakeUploadedDataUrl,
          uploaded: true,
        });
        writeStorage(STORAGE_KEYS.gallery, gallery);
      }

      renderCatalog();
      renderGallery();
      renderManagePhotos();

      // Reset form
      e.target.reset();
      newCakeUploadedDataUrl = null;
      $("#newCakeDropEmpty").hidden = false;
      $("#newCakePreviewWrap").hidden = true;
      showToast(`"${name}" published live to your store!`);
      $("#menu").scrollIntoView({ behavior: "smooth" });
    });

    // Bulk Gallery Upload
    wireDropzone($("#bulkGalleryDropzone"), $("#bulkGalleryInput"), async (files) => {
      const slice = files.slice(0, 8);
      const tag = $("#bulkCategorySelect").value;
      let added = 0;
      for (const file of slice) {
        try {
          const dataUrl = await compressImageFile(file, 850, 0.8);
          const cleanTitle = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "Studio Cake";
          gallery.unshift({
            id: "bg_" + Date.now() + "_" + added,
            title: cleanTitle.slice(0, 38),
            tag,
            image: dataUrl,
            uploaded: true,
          });
          added++;
        } catch {
          /* skip invalid */
        }
      }
      if (added > 0) {
        writeStorage(STORAGE_KEYS.gallery, gallery);
        renderGallery();
        showToast(`Uploaded ${added} cake photo${added > 1 ? "s" : ""} to the Gallery!`);
        $("#gallery").scrollIntoView({ behavior: "smooth" });
      }
    });

    // Manage existing photos actions
    $("#managePhotosGrid").addEventListener("click", (e) => {
      const swap = e.target.closest("[data-swap-photo]");
      if (swap) {
        pendingSwapCakeId = swap.dataset.swapPhoto;
        $("#swapCakeFileInput").click();
        return;
      }
      const del = e.target.closest("[data-delete-cake]");
      if (del) {
        const id = del.dataset.deleteCake;
        cakes = cakes.filter((c) => c.id !== id);
        writeStorage(STORAGE_KEYS.catalog, cakes);
        renderCatalog();
        renderManagePhotos();
        showToast("Uploaded cake removed.");
      }
    });

    // Reset Demo Data
    $("#resetDemoBtn").addEventListener("click", () => {
      cakes = JSON.parse(JSON.stringify(DEFAULT_CAKES));
      gallery = JSON.parse(JSON.stringify(DEFAULT_GALLERY));
      heroImageSrc = DEFAULT_HERO;
      $("#heroImage").src = heroImageSrc;
      writeStorage(STORAGE_KEYS.catalog, cakes);
      writeStorage(STORAGE_KEYS.gallery, gallery);
      writeStorage(STORAGE_KEYS.hero, heroImageSrc);
      renderCatalog();
      renderGallery();
      renderManagePhotos();
      showToast("Restored default demo cakes & gallery.");
    });

    /* ----- Gallery Lightbox ----- */
    $("#galleryGrid").addEventListener("click", (e) => {
      const del = e.target.closest("[data-delete-gallery]");
      if (del) {
        e.stopPropagation();
        gallery = gallery.filter((g) => g.id !== del.dataset.deleteGallery);
        writeStorage(STORAGE_KEYS.gallery, gallery);
        renderGallery();
        showToast("Photo removed from gallery.");
        return;
      }
      const item = e.target.closest(".gallery-item");
      if (!item) return;
      const g = gallery.find((x) => x.id === item.dataset.galleryId);
      if (!g) return;
      $("#lightboxImg").src = g.image;
      $("#lightboxImg").alt = g.title;
      $("#lightboxTag").textContent = g.tag;
      $("#lightboxTitle").textContent = g.title;
      $("#lightboxBackdrop").hidden = false;
      document.body.style.overflow = "hidden";
    });

    $("#closeLightboxBtn").addEventListener("click", () => {
      $("#lightboxBackdrop").hidden = true;
      document.body.style.overflow = "";
    });
    $("#lightboxOrderBtn").addEventListener("click", () => {
      $("#lightboxBackdrop").hidden = true;
      document.body.style.overflow = "";
    });
    $("#lightboxBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "lightboxBackdrop") {
        $("#lightboxBackdrop").hidden = true;
        document.body.style.overflow = "";
      }
    });

    /* ----- Product Quick-Customize Modal Events ----- */
    $("#closeProductModalBtn").addEventListener("click", closeProductModal);
    $("#productModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "productModalBackdrop") closeProductModal();
    });

    $("#pmDietChoices").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      $$("#pmDietChoices .choice-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      pmState.diet = btn.dataset.diet;
    });

    $("#pmWeightChoices").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      $$("#pmWeightChoices .choice-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      pmState.weight = Number(btn.dataset.weight);
      pmState.mult = Number(btn.dataset.mult);
      updateProductModalPrice();
    });

    $("#pmShapeChoices").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      $$("#pmShapeChoices .choice-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      pmState.shape = btn.dataset.shape;
      pmState.shapeExtra = pmState.shape === "Heart" ? 120 : pmState.shape === "Square" ? 80 : 0;
      updateProductModalPrice();
    });

    $("#pmSweetChoices").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      $$("#pmSweetChoices .choice-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      pmState.sweetness = btn.dataset.sweet;
      updateProductModalPrice();
    });

    $("#pmMessage").addEventListener("input", (e) => {
      pmState.message = e.target.value;
      const pv = $("#pmPlaquePreview");
      if (pmState.message.trim()) {
        pv.hidden = false;
        pv.textContent = pmState.message.trim();
      } else {
        pv.hidden = true;
      }
    });

    $("#pmDate").addEventListener("change", (e) => { pmState.date = e.target.value; });
    $("#pmSlot").addEventListener("change", (e) => {
      const opt = e.target.selectedOptions[0];
      pmState.slot = opt.value;
      pmState.slotExtra = Number(opt.dataset.price);
      updateProductModalPrice();
    });

    $("#pmAddonsChoices").addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-chip");
      if (!btn) return;
      const key = btn.dataset.addon;
      const price = Number(btn.dataset.price);
      if (pmState.addons.has(key)) {
        pmState.addons.delete(key);
        btn.classList.remove("active");
      } else {
        pmState.addons.set(key, price);
        btn.classList.add("active");
      }
      updateProductModalPrice();
    });

    $("#pmRefUpload").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        pmState.refImage = await compressImageFile(file, 720, 0.78);
        pmState.refName = file.name;
        $("#pmRefLabel").textContent = `✅ Photo attached: ${file.name.slice(0, 26)}`;
        showToast("Reference photo attached!");
      } catch (err) {
        showToast(err.message);
      }
      e.target.value = "";
    });

    $("#pmAddToCartBtn").addEventListener("click", () => {
      if (!activeModalCake) return;
      const base = Math.round(activeModalCake.basePrice * pmState.mult);
      let addons = 0;
      pmState.addons.forEach((v) => { addons += v; });
      const sweetExtra = pmState.sweetness === "Sugar-Free" ? 150 : 0;
      const unitSubtotal = base + pmState.shapeExtra + addons + sweetExtra;

      const addonsList = Array.from(pmState.addons.keys());
      const summary = [
        pmState.diet,
        `${pmState.weight} kg`,
        pmState.shape,
        pmState.sweetness,
        addonsList.length ? `Add-ons: ${addonsList.join(", ")}` : "",
        pmState.message.trim() ? `Msg: "${pmState.message.trim()}"` : "",
        pmState.date ? `Date: ${pmState.date}` : "",
        pmState.slot,
      ]
        .filter(Boolean)
        .join(" · ");

      addToCart({
        name: activeModalCake.name,
        image: activeModalCake.image,
        unitPrice: unitSubtotal,
        deliveryFee: pmState.slotExtra,
        summary,
        refImage: pmState.refImage,
      });
      closeProductModal();
    });

    /* ----- Cart Drawer Events ----- */
    $("#openCartBtn").addEventListener("click", openCart);
    $("#closeCartBtn").addEventListener("click", closeCart);
    $("#cartBackdrop").addEventListener("click", closeCart);

    $("#cartItemsContainer").addEventListener("click", (e) => {
      const rem = e.target.closest("[data-remove-cart]");
      if (rem) {
        cart = cart.filter((i) => i.uid !== rem.dataset.removeCart);
        saveCart();
        renderCart();
        return;
      }
      const inc = e.target.closest("[data-qty-inc]");
      if (inc) {
        const it = cart.find((i) => i.uid === inc.dataset.qtyInc);
        if (it) it.qty += 1;
        saveCart();
        renderCart();
        return;
      }
      const dec = e.target.closest("[data-qty-dec]");
      if (dec) {
        const it = cart.find((i) => i.uid === dec.dataset.qtyDec);
        if (it) {
          it.qty -= 1;
          if (it.qty <= 0) cart = cart.filter((i) => i.uid !== it.uid);
        }
        saveCart();
        renderCart();
      }
    });

    $("#applyPromoBtn").addEventListener("click", () => {
      const code = $("#promoInput").value.trim().toUpperCase();
      const msg = $("#promoMsg");
      msg.hidden = false;
      if (PROMO_CODES[code]) {
        appliedPromo = PROMO_CODES[code];
        msg.className = "promo-msg ok";
        msg.textContent = `${code}: ${appliedPromo.label}`;
      } else {
        appliedPromo = null;
        msg.className = "promo-msg err";
        msg.textContent = "Invalid code. Try MITHAS10, FIRSTCAKE, or MIDNIGHT.";
      }
      renderCart();
    });

    $("#proceedCheckoutBtn").addEventListener("click", openCheckout);

    /* ----- Checkout Events ----- */
    $("#closeCheckoutBtn").addEventListener("click", closeCheckout);
    $("#checkoutBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "checkoutBackdrop") closeCheckout();
    });
    $$('input[name="payMethod"]').forEach((r) => {
      r.addEventListener("change", updateCheckoutPayAmount);
    });

    $("#checkoutForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const orderId = "#KC-" + Math.floor(100000 + Math.random() * 900000);
      const name = $("#coName").value.trim();
      const city = $("#coCity").value;
      const pin = $("#coPin").value.trim();
      const payMethod = document.querySelector('input[name="payMethod"]:checked')?.value || "UPI";
      const totalStr = $("#coPayAmount").textContent;

      $("#successOrderId").textContent = orderId;
      $("#successDetailsText").textContent =
        `Thank you, ${name}! Your demo order totaling ${totalStr} (${payMethod}) is scheduled for delivery to ${city} – ${pin}.`;

      $("#checkoutFormView").hidden = true;
      $("#checkoutSuccessView").hidden = false;

      cart = [];
      appliedPromo = null;
      $("#promoInput").value = "";
      $("#promoMsg").hidden = true;
      saveCart();
      renderCart();
    });

    $("#successDoneBtn").addEventListener("click", closeCheckout);

    /* ----- Pincode & City Pills ----- */
    $("#pincodeForm").addEventListener("submit", (e) => {
      e.preventDefault();
      checkPincode($("#pincodeInput").value);
    });

    $("#cityPills").addEventListener("click", (e) => {
      const btn = e.target.closest(".city-pill");
      if (!btn) return;
      selectedCity = btn.dataset.city;
      $("#pincodeInput").value = btn.dataset.pin;
      syncCityUI();
      checkPincode(btn.dataset.pin);
    });

    // Escape closes active overlays
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!$("#productModalBackdrop").hidden) closeProductModal();
      if (!$("#checkoutBackdrop").hidden) closeCheckout();
      if (!$("#lightboxBackdrop").hidden) {
        $("#lightboxBackdrop").hidden = true;
        document.body.style.overflow = "";
      }
      if ($("#cartDrawer").classList.contains("open")) closeCart();
    });
  }

  // Check if promo message should reflect already-applied promo after checkout reset
  function checkImageConsistency() {
    cakes.forEach((c) => {
      if (!c.image) c.image = DEFAULT_HERO;
    });
  }

  /* ---------- Boot ---------- */
  checkImageConsistency();
  initEvents();
  renderCatalog();
  renderGallery();
  renderManagePhotos();
  renderStudioPreview();
  renderCart();
})();
