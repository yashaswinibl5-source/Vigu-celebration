(async () => {
  let siteData = JSON.parse(JSON.stringify(window.BM_DEFAULT_DATA));

  try {
    const res = await fetch("/api/config", { cache: "no-store" });
    if (res.ok) {
      const payload = await res.json();
      if (payload && payload.config) {
        siteData = {
          ...siteData,
          ...payload.config,
          brand: { ...siteData.brand, ...(payload.config.brand || {}) }
        };
      }
    }
  } catch {
    // Fallback gracefully to BM_DEFAULT_DATA when served statically
  }

  const { brand, theatreSuites = [], offers = [], occasions, categories, signaturePackages, portfolio } = siteData;
  const phoneRaw = (brand.phoneRaw || "916360411377").replace(/\D/g, "");
  const phoneDisplay = brand.phoneDisplay || "+91 63604 11377";
  const brandTitle = brand.name || "Vigu Celebration";

  const formatINR = (value) => `₹${Number(value).toLocaleString("en-IN")}`;
  const discountPct = (price, mrp) => (price && mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const openWhatsAppWithText = (text) => {
    const url = `https://api.whatsapp.com/send?phone=${phoneRaw}&text=${encodeURIComponent(text)}`;
    const popup = window.open(url, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.href = url;
    }
  };

  const logInquiry = (payload) => {
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      const sent = navigator.sendBeacon("/api/inquiries", new Blob([body], { type: "application/json" }));
      if (sent) return;
    }
    fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true
    }).catch(() => {});
  };

  /* -------------------- Apply Dynamic Brand, Logo, Phone, Location, Email, Socials -------------------- */
  document.title = `${brandTitle} | ${brand.tagline || "Private Theatre & Event Atelier"}`;
  document.querySelectorAll("[data-brand-name]").forEach((el) => {
    el.textContent = brandTitle.toUpperCase();
  });
  document.querySelectorAll("[data-brand-title]").forEach((el) => {
    el.textContent = brandTitle;
  });
  document.querySelectorAll("[data-brand-tagline]").forEach((el) => {
    el.textContent = brand.tagline || "Private Theatre & Event Atelier";
  });

  const siteLogoImg = document.getElementById("siteLogoImg");
  const siteLogoMono = document.getElementById("siteLogoMonogram");
  if (siteLogoMono) siteLogoMono.textContent = (brand.logoMonogram || "VC").toUpperCase();
  if (siteLogoImg && siteLogoMono) {
    if (brand.logoUrl) {
      siteLogoImg.src = brand.logoUrl;
      siteLogoImg.alt = `${brandTitle} Logo`;
      siteLogoImg.hidden = false;
      siteLogoMono.hidden = true;
    } else {
      siteLogoImg.hidden = true;
      siteLogoMono.hidden = false;
    }
  }

  document.querySelectorAll("[data-phone-text]").forEach((el) => {
    el.textContent = phoneDisplay;
  });
  document.querySelectorAll("[data-phone-link]").forEach((el) => {
    el.href = `tel:+${phoneRaw}`;
  });
  document.querySelectorAll("[data-wa-link]").forEach((el) => {
    el.href = `https://wa.me/${phoneRaw}?text=${encodeURIComponent(`Hi ${brandTitle}! I would like to inquire about a private theatre slot or event decoration.`)}`;
  });

  const heroHeading = document.getElementById("heroMainHeading");
  if (heroHeading && brand.heroTitle) heroHeading.textContent = brand.heroTitle;

  const heroSub = document.getElementById("heroMainSubtitle");
  if (heroSub && brand.heroSubtitle) heroSub.textContent = brand.heroSubtitle;

  const footerDesc = document.getElementById("footerBrandDesc");
  if (footerDesc && brand.footerDescription) footerDesc.textContent = brand.footerDescription;

  const footerLoc = document.getElementById("footerLocationText");
  if (footerLoc && brand.location) footerLoc.textContent = brand.location;

  const footerEmailRow = document.getElementById("footerEmailRow");
  const footerEmailLink = document.getElementById("footerEmailLink");
  if (brand.email && footerEmailRow && footerEmailLink) {
    footerEmailRow.hidden = false;
    footerEmailLink.href = `mailto:${brand.email}`;
    footerEmailLink.textContent = brand.email;
  }

  document.querySelectorAll("[data-insta-link]").forEach((el) => {
    if (brand.instagramUrl) el.href = brand.instagramUrl;
    if (brand.instagramHandle) el.title = brand.instagramHandle;
  });
  const footerInstaLink = document.getElementById("footerInstaLink");
  if (footerInstaLink) {
    if (brand.instagramUrl) footerInstaLink.href = brand.instagramUrl;
    if (brand.instagramHandle) footerInstaLink.textContent = brand.instagramHandle;
  }

  /* -------------------- Dynamic Marquee -------------------- */
  const marqueeTrack = document.getElementById("marqueeTrack");
  const marqueeItems = brand.marqueeItems && brand.marqueeItems.length ? brand.marqueeItems : ["Customized Balloon Decorations"];
  const marqueeSegment = marqueeItems
    .map((item) => `<span class="homepage__marquee-item">${item}</span><span class="homepage__marquee-separator">&#10022;</span>`)
    .join("");
  marqueeTrack.innerHTML = marqueeSegment + marqueeSegment;

  /* -------------------- Render Private Theatre Suites -------------------- */
  const theatreGrid = document.getElementById("theatreSuitesGrid");
  if (theatreGrid && theatreSuites.length) {
    theatreGrid.classList.toggle("theatre-grid--single", theatreSuites.length === 1);
    theatreGrid.innerHTML = theatreSuites
      .map(
        (suite) => `
      <article class="theatre-card">
        <div class="theatre-card__media">
          <img src="${esc(suite.img)}" alt="${esc(suite.title)}" loading="lazy" />
          <span class="theatre-card__badge">${esc(suite.badge || "PRIVATE SUITE")}</span>
        </div>
        <div class="theatre-card__body">
          <div class="theatre-card__meta">
            ${suite.capacity ? `<span class="theatre-pill">${esc(suite.capacity)}</span>` : ""}
            ${suite.duration ? `<span class="theatre-pill">${esc(suite.duration)}</span>` : ""}
          </div>
          <h3>${esc(suite.title)}</h3>
          <p class="theatre-card__desc">${esc(suite.description || "")}</p>
          <ul class="theatre-card__inclusions">
            ${(suite.inclusions || []).map((inc) => `<li>${esc(inc)}</li>`).join("")}
          </ul>
          <div class="theatre-card__footer">
            <div class="theatre-card__price">
              <strong>${suite.price ? formatINR(suite.price) : "Custom Quote"}</strong>
              ${suite.mrp ? `<del>${formatINR(suite.mrp)}</del>` : ""}
            </div>
            <button
              type="button"
              class="btn-theatre-gold"
              data-book-title="${esc(suite.title)} (${esc(suite.duration || "Private Slot")})"
              data-book-price="${suite.price ? formatINR(suite.price) : "Custom Quote"}"
              data-book-img="${esc(suite.img)}"
              data-book-cat="Private Theatre Suite"
            >
              Reserve Slot
            </button>
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  /* -------------------- Dynamic Offers Section -------------------- */
  const offersSection = document.getElementById("offersSection");
  const offersGrid = document.getElementById("offersGrid");
  const activeOffers = (offers || []).filter((o) => o.active !== false);

  if (activeOffers.length > 0 && offersSection && offersGrid) {
    offersSection.hidden = false;
    offersGrid.innerHTML = activeOffers
      .map(
        (offer) => `
      <article class="offer-card">
        <div class="offer-card__media">
          <img src="${offer.img}" alt="${offer.title}" loading="lazy" />
        </div>
        <div class="offer-card__body">
          <span class="tag">${offer.badge || "SPECIAL OFFER"}</span>
          <h3>${offer.title}</h3>
          <p>${offer.description || ""}</p>
          <div class="offer-card__footer">
            ${offer.promoCode ? `<span class="offer-code">Code: ${offer.promoCode}</span>` : "<span></span>"}
            <button
              type="button"
              class="btn-primary btn-sm"
              data-book-title="${offer.title}${offer.promoCode ? ` (Code: ${offer.promoCode})` : ""}"
              data-book-price="Special Offer"
              data-book-img="${offer.img}"
              data-book-cat="${offer.badge || "Seasonal Offer"}"
            >
              ${offer.ctaText || "Claim Offer"}
            </button>
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  /* -------------------- Navbar Scroll & Quick Drawer -------------------- */
  const navbar = document.getElementById("navbar");
  const backToTopBtn = document.getElementById("backToTopBtn");
  const menuToggleBtn = document.getElementById("menuToggleBtn");
  const closeDrawerBtn = document.getElementById("closeDrawerBtn");
  const quickDrawer = document.getElementById("quickMenuDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");

  const setDrawerOpen = (open) => {
    quickDrawer.classList.toggle("is-open", open);
    quickDrawer.setAttribute("aria-hidden", String(!open));
    menuToggleBtn.setAttribute("aria-expanded", String(open));
    drawerBackdrop.hidden = !open;
  };

  menuToggleBtn.addEventListener("click", () => setDrawerOpen(true));
  closeDrawerBtn.addEventListener("click", () => setDrawerOpen(false));
  drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));
  quickDrawer.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", () => setDrawerOpen(false));
  });

  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      navbar.classList.toggle("navbar--scrolled", y > 24);
      backToTopBtn.hidden = y < 480;
    },
    { passive: true }
  );

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* -------------------- Hero Carousel -------------------- */
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const heroDotsWrap = document.getElementById("heroDots");
  let heroIndex = 0;
  let heroTimer = null;

  const renderHeroDots = () => {
    heroDotsWrap.innerHTML = slides
      .map(
        (_, idx) =>
          `<button type="button" class="hero-dot ${idx === 0 ? "is-active" : ""}" data-slide="${idx}" aria-label="Go to slide ${idx + 1}"></button>`
      )
      .join("");
  };

  const setHeroSlide = (nextIdx) => {
    heroIndex = (nextIdx + slides.length) % slides.length;
    slides.forEach((slide, idx) => slide.classList.toggle("is-active", idx === heroIndex));
    heroDotsWrap.querySelectorAll(".hero-dot").forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === heroIndex);
    });
  };

  const startHeroAutoplay = () => {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => setHeroSlide(heroIndex + 1), 6500);
  };

  renderHeroDots();
  startHeroAutoplay();

  document.getElementById("heroPrev").addEventListener("click", () => {
    setHeroSlide(heroIndex - 1);
    startHeroAutoplay();
  });
  document.getElementById("heroNext").addEventListener("click", () => {
    setHeroSlide(heroIndex + 1);
    startHeroAutoplay();
  });
  heroDotsWrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".hero-dot");
    if (!btn) return;
    setHeroSlide(Number(btn.dataset.slide));
    startHeroAutoplay();
  });

  const heroCarousel = document.getElementById("heroCarousel");
  heroCarousel.addEventListener("mouseenter", () => clearInterval(heroTimer));
  heroCarousel.addEventListener("mouseleave", startHeroAutoplay);

  /* -------------------- Render Occasions Strip -------------------- */
  const occasionsTrack = document.getElementById("occasionsTrack");
  occasionsTrack.innerHTML = occasions
    .map(
      (occ) => `
      <a href="${occ.target}" class="occasion-tile">
        <div class="occasion-tile__img">
          <img src="${occ.img}" alt="${occ.title}" loading="lazy" />
        </div>
        <div class="occasion-tile__title">${occ.title}</div>
      </a>`
    )
    .join("");

  /* -------------------- Render Category Strips -------------------- */
  const stripsContainer = document.getElementById("categoryStripsContainer");

  const renderProductCard = (item, categoryTitle) => {
    const pct = discountPct(item.price, item.mrp);
    const priceHtml = item.price
      ? `<div class="product-card__price">
           <strong>${formatINR(item.price)}</strong>
           ${item.mrp ? `<del>${formatINR(item.mrp)}</del>` : ""}
         </div>`
      : `<span class="product-card__quote">Custom Quote</span>`;

    return `
      <article class="product-card">
        <div class="product-card__media">
          <img src="${item.img}" alt="${item.title}" loading="lazy" />
          ${pct > 0 ? `<span class="product-card__badge">${pct}% OFF</span>` : ""}
        </div>
        <div class="product-card__body">
          <h3 class="product-card__title">${item.title}</h3>
          <div class="product-card__footer">
            ${priceHtml}
            <button
              type="button"
              class="btn-book-pill"
              data-book-title="${item.title}"
              data-book-price="${item.price ? formatINR(item.price) : "Custom Quote"}"
              data-book-img="${item.img}"
              data-book-cat="${categoryTitle}"
            >
              Book
            </button>
          </div>
        </div>
      </article>`;
  };

  stripsContainer.innerHTML = categories
    .map(
      (cat) => `
      <section class="category-strip" id="${cat.id}">
        <div class="container">
          <div class="category-strip__header">
            <div>
              <span class="tag">${cat.eyebrow}</span>
              <h2>${cat.title}</h2>
            </div>
            <div class="category-strip__controls">
              <button type="button" class="strip-arrow" data-scroll-target="${cat.id}" data-dir="-1" aria-label="Scroll ${cat.title} left">&#8249;</button>
              <button type="button" class="strip-arrow" data-scroll-target="${cat.id}" data-dir="1" aria-label="Scroll ${cat.title} right">&#8250;</button>
            </div>
          </div>
          <div class="category-strip__track" data-track-id="${cat.id}">
            ${cat.items.map((item) => renderProductCard(item, cat.title)).join("")}
          </div>
        </div>
      </section>`
    )
    .join("");

  stripsContainer.addEventListener("click", (e) => {
    const arrow = e.target.closest(".strip-arrow");
    if (arrow) {
      const track = stripsContainer.querySelector(`[data-track-id="${arrow.dataset.scrollTarget}"]`);
      if (track) {
        track.scrollBy({ left: Number(arrow.dataset.dir) * 560, behavior: "smooth" });
      }
    }
  });

  /* -------------------- Render Signature Packages -------------------- */
  const sigGrid = document.getElementById("signaturePackagesGrid");
  sigGrid.innerHTML = signaturePackages
    .map(
      (pkg) => `
      <article class="pkg-card">
        <div class="pkg-card__media">
          <img src="${pkg.img}" alt="${pkg.title}" loading="lazy" />
          <span class="pkg-card__tag">${pkg.badge}</span>
        </div>
        <div class="pkg-card__body">
          <h3>${pkg.title}</h3>
          <p class="pkg-card__desc">${pkg.description}</p>
          <ul class="pkg-card__inclusions">
            ${pkg.inclusions.map((inc) => `<li>${inc}</li>`).join("")}
          </ul>
          <div class="pkg-card__footer">
            <div class="pkg-card__price-wrap">
              <span>From</span>
              <strong>${formatINR(pkg.price)}</strong>
            </div>
            <button
              type="button"
              class="btn-primary"
              data-book-title="${pkg.title}"
              data-book-price="From ${formatINR(pkg.price)}"
              data-book-img="${pkg.img}"
              data-book-cat="Signature Collection"
            >
              Book Now
            </button>
          </div>
        </div>
      </article>`
    )
    .join("");

  /* -------------------- Live Search -------------------- */
  const allCatalogItems = [
    ...theatreSuites.map((suite) => ({
      title: suite.title,
      price: suite.price,
      img: suite.img,
      categoryTitle: "Private Theatre Suites",
      categoryId: "private-theatre"
    })),
    ...categories.flatMap((cat) =>
      cat.items.map((item) => ({ ...item, categoryTitle: cat.title, categoryId: cat.id }))
    )
  ];

  const searchInput = document.getElementById("globalSearchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const searchPopover = document.getElementById("searchResultsPopover");

  const closeSearch = () => {
    searchPopover.hidden = true;
  };

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    clearSearchBtn.hidden = q.length === 0;
    if (q.length < 2) {
      closeSearch();
      return;
    }

    const matches = allCatalogItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) || item.categoryTitle.toLowerCase().includes(q)
      )
      .slice(0, 8);

    searchPopover.innerHTML = matches.length
      ? matches
          .map(
            (m) => `
          <div
            class="search-result-item"
            data-book-title="${m.title}"
            data-book-price="${m.price ? formatINR(m.price) : "Custom Quote"}"
            data-book-img="${m.img}"
            data-book-cat="${m.categoryTitle}"
          >
            <img src="${m.img}" alt="${m.title}" />
            <div class="search-result-item__meta">
              <div class="search-result-item__title">${m.title}</div>
              <div class="search-result-item__cat">${m.categoryTitle}</div>
            </div>
            <div class="search-result-item__price">${m.price ? formatINR(m.price) : "Quote"}</div>
          </div>`
          )
          .join("")
      : `<div class="search-empty">No packages matching "${searchInput.value.trim()}". Try "Butterfly", "Haldi", or "Anniversary".</div>`;

    searchPopover.hidden = false;
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    clearSearchBtn.hidden = true;
    closeSearch();
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".navbar__search")) closeSearch();
  });

  /* -------------------- Interactive Budget Planner -------------------- */
  const plannerForm = document.getElementById("budgetPlannerForm");
  const plannerOccasion = document.getElementById("plannerOccasion");
  const plannerEstimateDisplay = document.getElementById("plannerEstimateDisplay");

  const BASE_PRICES = {
    theatre: 2499,
    kids: 1399,
    theme: 5499,
    anniversary: 2299,
    baby: 2199,
    haldi: 5999,
    housewarming: 4500,
    corporate: 7500
  };

  const SCALE_MULTIPLIER = {
    intimate: 1,
    signature: 1.75,
    luxury: 3.1
  };

  const calculateEstimate = () => {
    const base = BASE_PRICES[plannerOccasion.value] || 2999;
    const scale = plannerForm.querySelector('input[name="plannerScale"]:checked')?.value || "intimate";
    const multiplier = SCALE_MULTIPLIER[scale] || 1;
    const addonTotal = Array.from(plannerForm.querySelectorAll('input[type="checkbox"]:checked')).reduce(
      (sum, cb) => sum + Number(cb.dataset.cost || 0),
      0
    );
    const minEst = Math.round((base * multiplier + addonTotal) / 100) * 100;
    const maxEst = Math.round((minEst * 1.28) / 100) * 100;
    plannerEstimateDisplay.textContent = `${formatINR(minEst)} – ${formatINR(maxEst)}`;
    return { scale, addonTotal, range: `${formatINR(minEst)} – ${formatINR(maxEst)}` };
  };

  plannerForm.addEventListener("change", calculateEstimate);
  calculateEstimate();

  plannerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const { scale, range } = calculateEstimate();
    const occasionLabel = plannerOccasion.options[plannerOccasion.selectedIndex].text;
    const addons = Array.from(plannerForm.querySelectorAll('input[type="checkbox"]:checked')).map(
      (cb) => cb.value
    );

    logInquiry({
      source: "Budget Planner",
      packageTitle: `${occasionLabel} (${scale})`,
      notes: `Add-ons: ${addons.join(", ") || "None"} | Estimate: ${range}`
    });

    const msg = [
      `Hi ${brandTitle}! I used your Budget Planner and would like a custom quote:`,
      `• Celebration: ${occasionLabel}`,
      `• Scale: ${scale.toUpperCase()}`,
      `• Add-ons: ${addons.length ? addons.join(", ") : "Decor setup only"}`,
      `• Estimated Range: ${range}`
    ].join("\n");

    openWhatsAppWithText(msg);
  });

  /* -------------------- Portfolio Gallery & Lightbox -------------------- */
  const portfolioGrid = document.getElementById("portfolioGrid");
  const portfolioTabs = document.getElementById("portfolioTabs");
  const loadMoreBtn = document.getElementById("loadMoreGalleryBtn");

  let activeFilter = "all";
  let visibleCount = 12;

  const getFilteredPortfolio = () =>
    activeFilter === "all" ? portfolio : portfolio.filter((p) => p.category === activeFilter);

  const renderPortfolio = () => {
    const list = getFilteredPortfolio();
    const slice = list.slice(0, visibleCount);

    portfolioGrid.innerHTML = slice
      .map(
        (item, idx) => `
        <div class="portfolio-item" data-portfolio-idx="${idx}" tabindex="0" role="button" aria-label="View ${item.title}">
          <img src="${item.img}" alt="${item.title}" loading="lazy" />
          <div class="portfolio-item__overlay">
            <span>${item.label}</span>
            <strong>${item.title}</strong>
          </div>
        </div>`
      )
      .join("");

    loadMoreBtn.hidden = slice.length >= list.length;
  };

  renderPortfolio();

  portfolioTabs.addEventListener("click", (e) => {
    const tab = e.target.closest(".portfolio-tab");
    if (!tab) return;
    activeFilter = tab.dataset.filter;
    visibleCount = 12;
    portfolioTabs.querySelectorAll(".portfolio-tab").forEach((btn) => {
      const active = btn === tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    renderPortfolio();
  });

  loadMoreBtn.addEventListener("click", () => {
    visibleCount += 12;
    renderPortfolio();
  });

  /* Lightbox */
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCategoryTag = document.getElementById("lightboxCategoryTag");
  const lightboxInquireBtn = document.getElementById("lightboxInquireBtn");
  let lightboxIdx = 0;

  const showLightboxAt = (idx) => {
    const list = getFilteredPortfolio();
    lightboxIdx = (idx + list.length) % list.length;
    const item = list[lightboxIdx];
    lightboxImg.src = item.img;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = item.title;
    lightboxCategoryTag.textContent = item.label;
    lightboxInquireBtn.dataset.bookTitle = item.title;
    lightboxInquireBtn.dataset.bookCat = item.label;
    lightboxInquireBtn.dataset.bookImg = item.img;
    lightboxInquireBtn.dataset.bookPrice = "Inspired by Portfolio Look";
    lightboxModal.hidden = false;
  };

  portfolioGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".portfolio-item");
    if (card) showLightboxAt(Number(card.dataset.portfolioIdx));
  });

  portfolioGrid.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const card = e.target.closest(".portfolio-item");
      if (card) {
        e.preventDefault();
        showLightboxAt(Number(card.dataset.portfolioIdx));
      }
    }
  });

  document.getElementById("closeLightboxBtn").addEventListener("click", () => {
    lightboxModal.hidden = true;
  });
  document.getElementById("lightboxPrevBtn").addEventListener("click", () => showLightboxAt(lightboxIdx - 1));
  document.getElementById("lightboxNextBtn").addEventListener("click", () => showLightboxAt(lightboxIdx + 1));

  /* -------------------- Booking Modal -------------------- */
  const bookingModal = document.getElementById("bookingModal");
  const bookingModalTitle = document.getElementById("bookingModalTitle");
  const modalPreview = document.getElementById("modalPackagePreview");
  const modalPkgImg = document.getElementById("modalPackageImg");
  const modalPkgName = document.getElementById("modalPackageName");
  const modalPkgPrice = document.getElementById("modalPackagePrice");
  const bookingModalForm = document.getElementById("bookingModalForm");

  let selectedPackageTitle = "Custom Event Consultation";
  let selectedPackagePrice = "";
  let selectedPackageCat = "";

  const openBookingModal = ({ title, price, img, cat }) => {
    selectedPackageTitle = title || "Custom Event Consultation";
    selectedPackagePrice = price || "";
    selectedPackageCat = cat || "";
    bookingModalTitle.textContent = title ? `Reserve: ${title}` : "Book Celebration Setup";

    if (img) {
      modalPreview.hidden = false;
      modalPkgImg.src = img;
      modalPkgImg.alt = selectedPackageTitle;
      modalPkgName.textContent = selectedPackageTitle;
      modalPkgPrice.textContent = `${cat || "Package"} • ${price || "Custom Quote"}`;
    } else {
      modalPreview.hidden = true;
    }

    bookingModal.hidden = false;
    lightboxModal.hidden = true;
    closeSearch();
  };

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-book-title], [data-open-booking]");
    if (!trigger) return;

    if (trigger.hasAttribute("data-open-booking")) {
      openBookingModal({ title: trigger.dataset.openBooking });
    } else {
      openBookingModal({
        title: trigger.dataset.bookTitle,
        price: trigger.dataset.bookPrice,
        img: trigger.dataset.bookImg,
        cat: trigger.dataset.bookCat
      });
    }
  });

  document.getElementById("closeBookingModal").addEventListener("click", () => {
    bookingModal.hidden = true;
  });

  bookingModal.addEventListener("click", (e) => {
    if (e.target === bookingModal) bookingModal.hidden = true;
  });
  lightboxModal.addEventListener("click", (e) => {
    if (e.target === lightboxModal) lightboxModal.hidden = true;
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      bookingModal.hidden = true;
      lightboxModal.hidden = true;
      setDrawerOpen(false);
      closeSearch();
    } else if (!lightboxModal.hidden) {
      if (e.key === "ArrowLeft") showLightboxAt(lightboxIdx - 1);
      if (e.key === "ArrowRight") showLightboxAt(lightboxIdx + 1);
    }
  });

  bookingModalForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("bookName").value.trim();
    const phone = document.getElementById("bookPhone").value.trim();
    const date = document.getElementById("bookDate").value;
    const venue = document.getElementById("bookVenue").value;
    const notes = document.getElementById("bookCity").value.trim();

    logInquiry({
      source: "Booking Modal",
      packageTitle: selectedPackageTitle + (selectedPackagePrice ? ` (${selectedPackagePrice})` : ""),
      name,
      phone,
      eventDate: date,
      venue,
      notes
    });

    const msg = [
      `Hi ${brandTitle}! I'd like to book:`,
      `• Package: *${selectedPackageTitle}*`,
      selectedPackageCat ? `• Category: ${selectedPackageCat}` : "",
      selectedPackagePrice ? `• Price: ${selectedPackagePrice}` : "",
      `• Name: ${name}`,
      `• Contact: ${phone}`,
      `• Event Date: ${date}`,
      `• Venue Setting: ${venue}`,
      notes ? `• Locality / Notes: ${notes}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    openWhatsAppWithText(msg);
    bookingModalForm.reset();
    bookingModal.hidden = true;
  });

  /* -------------------- Footer Quick Callback Form -------------------- */
  document.getElementById("quickCallbackForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const contact = document.getElementById("callbackContactInput").value.trim();
    if (!contact) return;
    logInquiry({
      source: "Footer Callback",
      packageTitle: "Callback Request",
      phone: contact
    });
    openWhatsAppWithText(`Hi ${brandTitle}! Please call/message me back at ${contact} regarding an upcoming event or private theatre booking.`);
    document.getElementById("callbackContactInput").value = "";
  });
})();
