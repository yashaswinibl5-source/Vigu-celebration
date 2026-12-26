(() => {
  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  let state = clone(window.BM_DEFAULT_DATA);
  let activeCategoryIdx = 0;
  let dirty = false;
  let csrfToken = "";

  const loginScreen = document.getElementById("loginScreen");
  const adminShell = document.getElementById("adminShell");
  const loginForm = document.getElementById("loginForm");
  const loginError = document.getElementById("loginError");
  const adminStatusText = document.getElementById("adminStatusText");
  const adminToast = document.getElementById("adminToast");

  const showToast = (msg) => {
    adminToast.textContent = msg;
    adminToast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      adminToast.hidden = true;
    }, 3200);
  };

  const markDirty = (msg = "Unsaved changes — click Save & Publish Live") => {
    dirty = true;
    adminStatusText.textContent = msg;
  };

  const markSaved = (msg = "Published & live on storefront") => {
    dirty = false;
    adminStatusText.textContent = msg;
  };

  const apiFetch = async (url, options = {}) => {
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (csrfToken) headers["X-CSRF-Token"] = csrfToken;
    const res = await fetch(url, {
      credentials: "same-origin",
      ...options,
      headers
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  };

  const uploadImageFile = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const dataUrl = reader.result;
          const res = await apiFetch("/api/admin/upload", {
            method: "POST",
            body: JSON.stringify({ filename: file.name, dataUrl })
          });
          resolve(res.url);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error("Could not read image file"));
      reader.readAsDataURL(file);
    });

  /* -------------------- Auth Boot -------------------- */
  const bootSession = async () => {
    try {
      const session = await apiFetch("/api/admin/session");
      if (session.authenticated) {
        csrfToken = session.csrfToken || "";
        await enterPortal();
      } else {
        loginScreen.hidden = false;
        adminShell.hidden = true;
      }
    } catch {
      loginError.textContent = "Start the Node server (node server.js) to sign in to the Admin Portal.";
      loginError.hidden = false;
    }
  };

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    try {
      const res = await apiFetch("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({
          username: document.getElementById("loginUsername").value.trim(),
          password: document.getElementById("loginPassword").value
        })
      });
      csrfToken = res.csrfToken || "";
      await enterPortal();
    } catch (err) {
      loginError.textContent = err.message;
      loginError.hidden = false;
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    await apiFetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    location.reload();
  });

  const enterPortal = async () => {
    const res = await apiFetch("/api/config").catch(() => ({ config: null }));
    if (res.config) {
      state = { ...clone(window.BM_DEFAULT_DATA), ...res.config };
    }
    loginScreen.hidden = true;
    adminShell.hidden = false;
    renderBrandTab();
    renderTheatreTab();
    renderOffersTab();
    renderCatalogTab();
    renderPortfolioTab();
    await loadInquiries();
    markSaved("Loaded live configuration");
  };

  /* -------------------- Tabs -------------------- */
  document.querySelector(".admin-tabs").addEventListener("click", (e) => {
    const tab = e.target.closest(".admin-tab");
    if (!tab) return;
    const key = tab.dataset.tab;
    document.querySelectorAll(".admin-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
    document.querySelectorAll(".admin-panel").forEach((p) => {
      p.hidden = p.dataset.panel !== key;
    });
  });

  /* -------------------- TAB 1: Website Identity, Logo, Phone & Location -------------------- */
  const brandFields = [
    ["brandNameInput", "name"],
    ["brandTaglineInput", "tagline"],
    ["brandMonogramInput", "logoMonogram"],
    ["brandLogoUrlInput", "logoUrl"],
    ["brandPhoneDisplayInput", "phoneDisplay"],
    ["brandPhoneRawInput", "phoneRaw"],
    ["brandEmailInput", "email"],
    ["brandLocationInput", "location"],
    ["brandInstaHandleInput", "instagramHandle"],
    ["brandInstaUrlInput", "instagramUrl"],
    ["brandHeroTitleInput", "heroTitle"],
    ["brandHeroSubInput", "heroSubtitle"],
    ["brandFooterDescInput", "footerDescription"]
  ];

  const syncLogoPreview = () => {
    const logoImg = document.getElementById("adminLogoImg");
    const monoEl = document.getElementById("adminLogoMonogram");
    const url = (state.brand.logoUrl || "").trim();
    monoEl.textContent = (state.brand.logoMonogram || "VC").toUpperCase();
    if (url) {
      logoImg.src = url;
      logoImg.hidden = false;
      monoEl.hidden = true;
    } else {
      logoImg.hidden = true;
      monoEl.hidden = false;
    }
  };

  const renderBrandTab = () => {
    brandFields.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) el.value = state.brand[key] || "";
    });
    document.getElementById("brandMarqueeInput").value = (state.brand.marqueeItems || []).join("\n");
    syncLogoPreview();
  };

  brandFields.forEach(([id, key]) => {
    document.getElementById(id).addEventListener("input", (e) => {
      state.brand[key] = e.target.value;
      if (key === "logoUrl" || key === "logoMonogram") syncLogoPreview();
      markDirty();
    });
  });

  document.getElementById("uploadLogoFileInput").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      showToast("Uploading logo...");
      const url = await uploadImageFile(file);
      state.brand.logoUrl = url;
      document.getElementById("brandLogoUrlInput").value = url;
      syncLogoPreview();
      markDirty();
      showToast("Logo uploaded! Click Save & Publish Live.");
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("clearLogoBtn").addEventListener("click", () => {
    state.brand.logoUrl = "";
    document.getElementById("brandLogoUrlInput").value = "";
    syncLogoPreview();
    markDirty();
  });

  document.getElementById("brandMarqueeInput").addEventListener("input", (e) => {
    state.brand.marqueeItems = e.target.value
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    markDirty();
  });

  /* -------------------- TAB 2: Private Theatre Suites -------------------- */
  const theatreList = document.getElementById("theatreEditorList");

  const renderTheatreTab = () => {
    const suites = state.theatreSuites || [];
    if (!suites.length) {
      theatreList.innerHTML = `<div class="panel-card">No theatre suites yet. Click "+ Add Theatre Suite" to add one.</div>`;
      return;
    }

    theatreList.innerHTML = suites
      .map(
        (suite, idx) => `
      <div class="editor-row" data-theatre-idx="${idx}">
        <div class="editor-row__thumb">
          <img src="${suite.img}" alt="${suite.title}" />
          <label class="upload-label">
            Upload Real Photo
            <input type="file" accept="image/*" data-upload-theatre="${idx}" />
          </label>
        </div>
        <div class="editor-row__fields">
          <div class="field">
            <label>Suite Title</label>
            <input type="text" data-theatre-field="title" value="${suite.title || ""}" />
          </div>
          <div class="field">
            <label>Badge</label>
            <input type="text" data-theatre-field="badge" value="${suite.badge || ""}" />
          </div>
          <div class="field">
            <label>Capacity (e.g. 2 - 4 Guests)</label>
            <input type="text" data-theatre-field="capacity" value="${suite.capacity || ""}" />
          </div>
          <div class="field">
            <label>Slot Duration</label>
            <input type="text" data-theatre-field="duration" value="${suite.duration || ""}" />
          </div>
          <div class="field">
            <label>Offer Price (&#8377;)</label>
            <input type="number" data-theatre-field="price" value="${suite.price ?? ""}" />
          </div>
          <div class="field">
            <label>Original MRP (&#8377;)</label>
            <input type="number" data-theatre-field="mrp" value="${suite.mrp ?? ""}" />
          </div>
          <div class="field full-span">
            <label>Photo URL or Upload Path</label>
            <input type="text" data-theatre-field="img" value="${suite.img || ""}" />
          </div>
          <div class="field full-span">
            <label>Description</label>
            <textarea rows="2" data-theatre-field="description">${suite.description || ""}</textarea>
          </div>
          <div class="editor-row__actions">
            <span>Displayed in <strong>Vigu Private Theatre Suites</strong></span>
            <button type="button" class="btn-danger-sm" data-delete-theatre="${idx}">Delete Suite</button>
          </div>
        </div>
      </div>`
      )
      .join("");
  };

  document.getElementById("addTheatreBtn").addEventListener("click", () => {
    state.theatreSuites = state.theatreSuites || [];
    state.theatreSuites.push({
      id: `suite-${Date.now()}`,
      badge: "NEW SUITE",
      title: "New Private Celebration Suite",
      capacity: "Up to 10 Guests",
      duration: "3 Hours Private Slot",
      description: "Private 4K screening suite with custom balloon and cake table styling.",
      inclusions: [
        "4K Dolby projection & custom welcome screen",
        "Balloon arch & table decor",
        "Private celebration lounge access"
      ],
      price: 3499,
      mrp: 4999,
      img: "./assets/theatre-celebration.jpg"
    });
    renderTheatreTab();
    markDirty();
  });

  theatreList.addEventListener("input", (e) => {
    const row = e.target.closest("[data-theatre-idx]");
    if (!row) return;
    const suite = state.theatreSuites[Number(row.dataset.theatreIdx)];
    const field = e.target.dataset.theatreField;
    if (!field) return;
    if (field === "price" || field === "mrp") {
      suite[field] = e.target.value === "" ? null : Number(e.target.value);
    } else {
      suite[field] = e.target.value;
      if (field === "img") row.querySelector("img").src = e.target.value;
    }
    markDirty();
  });

  theatreList.addEventListener("change", async (e) => {
    const fileInput = e.target.closest("[data-upload-theatre]");
    if (fileInput && fileInput.files[0]) {
      const idx = Number(fileInput.dataset.uploadTheatre);
      try {
        showToast("Uploading theatre photo...");
        const url = await uploadImageFile(fileInput.files[0]);
        state.theatreSuites[idx].img = url;
        renderTheatreTab();
        markDirty();
        showToast("Theatre photo uploaded! Remember to Save & Publish.");
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  theatreList.addEventListener("click", (e) => {
    const del = e.target.closest("[data-delete-theatre]");
    if (!del) return;
    state.theatreSuites.splice(Number(del.dataset.deleteTheatre), 1);
    renderTheatreTab();
    markDirty();
  });

  /* -------------------- TAB 3: Offers Manager -------------------- */
  const offersList = document.getElementById("offersEditorList");

  const renderOffersTab = () => {
    const list = state.offers || [];
    if (!list.length) {
      offersList.innerHTML = `<div class="panel-card">No offer sections yet. Click "+ Add Offer Section" to create one.</div>`;
      return;
    }

    offersList.innerHTML = list
      .map(
        (offer, idx) => `
      <div class="editor-row" data-offer-idx="${idx}">
        <div class="editor-row__thumb">
          <img src="${offer.img}" alt="${offer.title}" />
          <label class="upload-label">
            Upload Photo
            <input type="file" accept="image/*" data-upload-offer="${idx}" />
          </label>
        </div>
        <div class="editor-row__fields">
          <div class="field">
            <label>Badge</label>
            <input type="text" data-offer-field="badge" value="${offer.badge || ""}" />
          </div>
          <div class="field">
            <label>Offer Title</label>
            <input type="text" data-offer-field="title" value="${offer.title || ""}" />
          </div>
          <div class="field">
            <label>Promo Code (optional)</label>
            <input type="text" data-offer-field="promoCode" value="${offer.promoCode || ""}" />
          </div>
          <div class="field">
            <label>CTA Button Label</label>
            <input type="text" data-offer-field="ctaText" value="${offer.ctaText || "Claim Offer"}" />
          </div>
          <div class="field full-span">
            <label>Image URL</label>
            <input type="text" data-offer-field="img" value="${offer.img || ""}" />
          </div>
          <div class="field full-span">
            <label>Description</label>
            <textarea rows="2" data-offer-field="description">${offer.description || ""}</textarea>
          </div>
          <div class="editor-row__actions">
            <label class="toggle-inline">
              <input type="checkbox" data-offer-active ${offer.active ? "checked" : ""} />
              Show on Live Website
            </label>
            <button type="button" class="btn-danger-sm" data-delete-offer="${idx}">Delete Offer</button>
          </div>
        </div>
      </div>`
      )
      .join("");
  };

  document.getElementById("addOfferBtn").addEventListener("click", () => {
    state.offers = state.offers || [];
    state.offers.unshift({
      id: `offer-${Date.now()}`,
      active: true,
      badge: "SPECIAL OFFER",
      title: "New Seasonal Celebration Offer",
      description: "Describe your limited-time discount or complimentary add-on.",
      promoCode: "",
      ctaText: "Book Offer",
      img: "https://balloonmasters.github.io/balloonmasters/firstpage/card1_2.jpg"
    });
    renderOffersTab();
    markDirty();
  });

  offersList.addEventListener("input", (e) => {
    const row = e.target.closest("[data-offer-idx]");
    if (!row) return;
    const offer = state.offers[Number(row.dataset.offerIdx)];
    if (e.target.hasAttribute("data-offer-active")) {
      offer.active = e.target.checked;
      markDirty();
      return;
    }
    const field = e.target.dataset.offerField;
    if (field) {
      offer[field] = e.target.value;
      if (field === "img") row.querySelector("img").src = e.target.value;
      markDirty();
    }
  });

  offersList.addEventListener("change", async (e) => {
    const fileInput = e.target.closest("[data-upload-offer]");
    if (fileInput && fileInput.files[0]) {
      const idx = Number(fileInput.dataset.uploadOffer);
      try {
        showToast("Uploading photo...");
        const url = await uploadImageFile(fileInput.files[0]);
        state.offers[idx].img = url;
        renderOffersTab();
        markDirty();
        showToast("Photo uploaded! Remember to Save & Publish.");
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  offersList.addEventListener("click", (e) => {
    const del = e.target.closest("[data-delete-offer]");
    if (!del) return;
    state.offers.splice(Number(del.dataset.deleteOffer), 1);
    renderOffersTab();
    markDirty();
  });

  /* -------------------- TAB 3: Packages & Pricing -------------------- */
  const categorySelect = document.getElementById("adminCategorySelect");
  const packagesList = document.getElementById("packagesEditorList");

  const renderCatalogTab = () => {
    categorySelect.innerHTML = state.categories
      .map((cat, idx) => `<option value="${idx}" ${idx === activeCategoryIdx ? "selected" : ""}>${cat.title} (${cat.items.length})</option>`)
      .join("");

    const cat = state.categories[activeCategoryIdx];
    if (!cat) {
      packagesList.innerHTML = "";
      return;
    }

    packagesList.innerHTML = cat.items
      .map(
        (item, idx) => `
      <div class="editor-row" data-pkg-idx="${idx}">
        <div class="editor-row__thumb">
          <img src="${item.img}" alt="${item.title}" />
          <label class="upload-label">
            Upload Photo
            <input type="file" accept="image/*" data-upload-pkg="${idx}" />
          </label>
        </div>
        <div class="editor-row__fields">
          <div class="field full-span">
            <label>Package Title</label>
            <input type="text" data-pkg-field="title" value="${item.title}" />
          </div>
          <div class="field">
            <label>Offer Price (&#8377; — blank for Custom Quote)</label>
            <input type="number" data-pkg-field="price" value="${item.price ?? ""}" />
          </div>
          <div class="field">
            <label>Original MRP (&#8377;)</label>
            <input type="number" data-pkg-field="mrp" value="${item.mrp ?? ""}" />
          </div>
          <div class="field">
            <label>Image URL</label>
            <input type="text" data-pkg-field="img" value="${item.img}" />
          </div>
          <div class="editor-row__actions">
            <span>Category: <strong>${cat.title}</strong></span>
            <button type="button" class="btn-danger-sm" data-delete-pkg="${idx}">Delete Package</button>
          </div>
        </div>
      </div>`
      )
      .join("");
  };

  categorySelect.addEventListener("change", (e) => {
    activeCategoryIdx = Number(e.target.value);
    renderCatalogTab();
  });

  document.getElementById("addCategoryBtn").addEventListener("click", () => {
    const title = prompt("New Category Name (e.g. 'Festive Diwali Decor'):");
    if (!title || !title.trim()) return;
    const slug = "cat-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    state.categories.push({
      id: slug,
      title: title.trim(),
      eyebrow: "CUSTOM COLLECTION",
      items: []
    });
    activeCategoryIdx = state.categories.length - 1;
    renderCatalogTab();
    markDirty();
  });

  document.getElementById("addPackageBtn").addEventListener("click", () => {
    const cat = state.categories[activeCategoryIdx];
    cat.items.unshift({
      title: "New Custom Decoration Package",
      price: 3999,
      mrp: 5500,
      img: "https://balloonmasters.github.io/balloonmasters/group/kids.jpeg"
    });
    renderCatalogTab();
    markDirty();
  });

  packagesList.addEventListener("input", (e) => {
    const row = e.target.closest("[data-pkg-idx]");
    if (!row) return;
    const item = state.categories[activeCategoryIdx].items[Number(row.dataset.pkgIdx)];
    const field = e.target.dataset.pkgField;
    if (!field) return;

    if (field === "price" || field === "mrp") {
      item[field] = e.target.value === "" ? null : Number(e.target.value);
    } else {
      item[field] = e.target.value;
      if (field === "img") row.querySelector("img").src = e.target.value;
    }
    markDirty();
  });

  packagesList.addEventListener("change", async (e) => {
    const fileInput = e.target.closest("[data-upload-pkg]");
    if (fileInput && fileInput.files[0]) {
      const idx = Number(fileInput.dataset.uploadPkg);
      try {
        showToast("Uploading package photo...");
        const url = await uploadImageFile(fileInput.files[0]);
        state.categories[activeCategoryIdx].items[idx].img = url;
        renderCatalogTab();
        markDirty();
        showToast("Photo uploaded! Click Save & Publish Live.");
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  packagesList.addEventListener("click", (e) => {
    const del = e.target.closest("[data-delete-pkg]");
    if (!del) return;
    state.categories[activeCategoryIdx].items.splice(Number(del.dataset.deletePkg), 1);
    renderCatalogTab();
    markDirty();
  });

  /* -------------------- TAB 4: Portfolio Gallery -------------------- */
  const portfolioGrid = document.getElementById("portfolioEditorGrid");

  const CATEGORY_LABELS = {
    theatre: "Private Theatre",
    birthday: "Birthday Decorations",
    entertainment: "Entertainments",
    flowers: "Flower Decorations",
    corporate: "Corporate / Private"
  };

  const renderPortfolioTab = () => {
    portfolioGrid.innerHTML = state.portfolio
      .map(
        (item, idx) => `
      <div class="portfolio-admin-card" data-port-idx="${idx}">
        <img src="${item.img}" alt="${item.title}" />
        <div class="portfolio-admin-card__body">
          <label class="upload-label">
            Replace Photo
            <input type="file" accept="image/*" data-upload-port="${idx}" />
          </label>
          <input type="text" data-port-field="title" value="${item.title}" placeholder="Caption / Title" />
          <select data-port-field="category">
            ${Object.entries(CATEGORY_LABELS)
              .map(([k, lbl]) => `<option value="${k}" ${item.category === k ? "selected" : ""}>${lbl}</option>`)
              .join("")}
          </select>
          <input type="text" data-port-field="img" value="${item.img}" placeholder="Image URL" />
          <button type="button" class="btn-danger-sm" data-delete-port="${idx}">Remove Photo</button>
        </div>
      </div>`
      )
      .join("");
  };

  document.getElementById("addPortfolioBtn").addEventListener("click", () => {
    state.portfolio.unshift({
      img: "https://balloonmasters.github.io/balloonmasters/final/1.jpg",
      category: "birthday",
      label: CATEGORY_LABELS.birthday,
      title: "New Custom Setup"
    });
    renderPortfolioTab();
    markDirty();
  });

  portfolioGrid.addEventListener("input", (e) => {
    const card = e.target.closest("[data-port-idx]");
    if (!card) return;
    const item = state.portfolio[Number(card.dataset.portIdx)];
    const field = e.target.dataset.portField;
    if (!field) return;
    item[field] = e.target.value;
    if (field === "category") item.label = CATEGORY_LABELS[e.target.value];
    if (field === "img") card.querySelector("img").src = e.target.value;
    markDirty();
  });

  portfolioGrid.addEventListener("change", async (e) => {
    const fileInput = e.target.closest("[data-upload-port]");
    if (fileInput && fileInput.files[0]) {
      const idx = Number(fileInput.dataset.uploadPort);
      try {
        showToast("Uploading gallery photo...");
        const url = await uploadImageFile(fileInput.files[0]);
        state.portfolio[idx].img = url;
        renderPortfolioTab();
        markDirty();
        showToast("Gallery photo uploaded!");
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  portfolioGrid.addEventListener("click", (e) => {
    const del = e.target.closest("[data-delete-port]");
    if (!del) return;
    state.portfolio.splice(Number(del.dataset.deletePort), 1);
    renderPortfolioTab();
    markDirty();
  });

  /* -------------------- TAB 5: Inquiries & Credentials -------------------- */
  const inquiriesList = document.getElementById("inquiriesList");

  const loadInquiries = async () => {
    try {
      const res = await apiFetch("/api/admin/inquiries");
      const rows = res.inquiries || [];
      if (!rows.length) {
        inquiriesList.innerHTML = `<div class="panel-card">No booking inquiries recorded yet. Customer submissions from the site will appear here.</div>`;
        return;
      }
      inquiriesList.innerHTML = rows
        .map(
          (row) => `
        <div class="inquiry-card" data-inq-id="${row.id}">
          <div>
            <strong>${row.packageTitle}</strong> &mdash; ${row.name || "Callback Request"}
            <div class="inquiry-meta">
              Phone: <strong>${row.phone || "—"}</strong> &bull; Date: ${row.eventDate || "TBD"} &bull; Venue: ${row.venue || "—"}
            </div>
            ${row.notes ? `<div class="inquiry-meta">Notes: ${row.notes}</div>` : ""}
            <div class="inquiry-meta">Received: ${new Date(row.createdAt).toLocaleString()}</div>
          </div>
          <div class="inquiry-controls">
            <select data-inq-status>
              ${["New", "Contacted", "Confirmed", "Archived"]
                .map((s) => `<option value="${s}" ${row.status === s ? "selected" : ""}>${s}</option>`)
                .join("")}
            </select>
          </div>
        </div>`
        )
        .join("");
    } catch {
      inquiriesList.innerHTML = `<div class="panel-card">Unable to load inquiries.</div>`;
    }
  };

  document.getElementById("refreshInquiriesBtn").addEventListener("click", loadInquiries);

  inquiriesList.addEventListener("change", async (e) => {
    const sel = e.target.closest("[data-inq-status]");
    if (!sel) return;
    const card = e.target.closest("[data-inq-id]");
    try {
      await apiFetch("/api/admin/inquiries", {
        method: "PATCH",
        body: JSON.stringify({ id: card.dataset.inqId, status: sel.value })
      });
      showToast(`Inquiry marked as ${sel.value}`);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("credentialsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch("/api/admin/credentials", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: document.getElementById("credCurrentPass").value,
          newUsername: document.getElementById("credNewUser").value.trim(),
          newPassword: document.getElementById("credNewPass").value
        })
      });
      if (res.csrfToken) csrfToken = res.csrfToken;
      document.getElementById("credentialsForm").reset();
      showToast("Admin credentials updated securely!");
    } catch (err) {
      showToast(err.message);
    }
  });

  /* -------------------- Publish & Export -------------------- */
  document.getElementById("publishAllBtn").addEventListener("click", async () => {
    try {
      await apiFetch("/api/admin/config", {
        method: "POST",
        body: JSON.stringify({ config: state })
      });
      markSaved("Saved & published live!");
      showToast("All changes are now live on the website!");
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("exportDataJsBtn").addEventListener("click", () => {
    const content = `window.BM_DEFAULT_DATA = ${JSON.stringify(state, null, 2)};\nwindow.BM_DATA = window.BM_DEFAULT_DATA;\n`;
    const blob = new Blob([content], { type: "application/javascript" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "data.js";
    a.click();
    URL.revokeObjectURL(a.href);
    showToast("Downloaded updated data.js!");
  });

  window.addEventListener("beforeunload", (e) => {
    if (dirty) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  bootSession();
})();
