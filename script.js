// =====================================
// API CONFIGURATION
// =====================================

const API_URL =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1") &&
    window.location.port !== "5000")
    ? "http://localhost:5000/api"
    : "/api";

// =====================================
// GLOBAL STATE
// =====================================

let allProducts = [];
let activeCategory = "all";
let searchQuery = "";
let sortOption = "default";

// =====================================
// TOAST NOTIFICATION HELPER
// =====================================

function showToast(message, type = "info") {
  let container = document.getElementById("toastContainer");

  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    container.setAttribute("aria-live", "polite");
    container.setAttribute("aria-atomic", "true");
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", type === "error" ? "alert" : "status");
  toast.textContent = message;

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 250);
  }, 2800);
}

window.showToast = showToast;

// =====================================
// MOBILE NAVIGATION
// =====================================

const menuToggle = document.getElementById("menuToggle");
const navPanel = document.getElementById("navPanel");
const menuIconOpen = document.getElementById("menuIconOpen");
const menuIconClose = document.getElementById("menuIconClose");

function setMenuOpen(isOpen) {
  if (!menuToggle || !navPanel) return;

  navPanel.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu"
  );

  if (menuIconOpen && menuIconClose) {
    menuIconOpen.style.display = isOpen ? "none" : "block";
    menuIconClose.style.display = isOpen ? "block" : "none";
  }
}

if (menuToggle && navPanel) {
  menuToggle.addEventListener("click", () => {
    setMenuOpen(!navPanel.classList.contains("open"));
  });

  navPanel.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navPanel.classList.contains("open")) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      navPanel.classList.contains("open") &&
      !navPanel.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });
}

// =====================================
// CATEGORY HELPERS
// =====================================

function normalizeCategoryGroup(categoryText) {
  const value = String(categoryText || "").toLowerCase();

  if (value.includes("phone") || value.includes("mobile")) return "smartphones";
  if (value.includes("laptop") || value.includes("computer") || value.includes("pc")) return "laptops";
  if (
    value.includes("audio") ||
    value.includes("headphone") ||
    value.includes("earbud") ||
    value.includes("speaker") ||
    value.includes("accessor")
  ) {
    return "audio";
  }
  if (value.includes("watch") || value.includes("wearable") || value.includes("gadget")) {
    return "watches";
  }

  return value.trim() || "other";
}

function getVisualClass(categoryText) {
  const group = normalizeCategoryGroup(categoryText);

  if (group === "laptops") return "visual-laptop";
  if (group === "audio") return "visual-audio";
  if (group === "watches") return "visual-watch";
  return "visual-phone";
}

function formatCategoryLabel(category) {
  if (category === "all") return "All";
  if (category === "smartphones") return "Smartphones";
  if (category === "laptops") return "Laptops";
  if (category === "audio") return "Headphones & Audio";
  if (category === "watches") return "Smart Watches";

  return String(category)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function createFallbackVisual(label) {
  const wrapper = document.createElement("div");
  wrapper.className = "product-fallback";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.6");
  svg.setAttribute("aria-hidden", "true");

  const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  rect.setAttribute("x", "3");
  rect.setAttribute("y", "3");
  rect.setAttribute("width", "18");
  rect.setAttribute("height", "18");
  rect.setAttribute("rx", "2");

  const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  circle.setAttribute("cx", "8.5");
  circle.setAttribute("cy", "8.5");
  circle.setAttribute("r", "1.5");

  const poly = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
  poly.setAttribute("points", "21 15 16 10 5 21");

  svg.append(rect, circle, poly);

  const caption = document.createElement("span");
  caption.textContent = label || "Image unavailable";

  wrapper.append(svg, caption);
  return wrapper;
}

// =====================================
// RENDER FILTER PILLS
// =====================================

function renderCategoryPills(products) {
  const filterContainer = document.getElementById("categoryFilters");
  if (!filterContainer) return;

  const seenGroups = new Map();

  products.forEach((product) => {
    const raw = String(product.category || "").trim();
    if (!raw) return;
    const key = raw.toLowerCase();
    if (!seenGroups.has(key)) {
      seenGroups.set(key, raw);
    }
  });

  filterContainer.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "filter-pill" + (activeCategory === "all" ? " active" : "");
  allBtn.dataset.filter = "all";
  allBtn.textContent = "All";
  allBtn.setAttribute("aria-pressed", String(activeCategory === "all"));
  allBtn.addEventListener("click", () => setActiveCategory("all"));
  filterContainer.appendChild(allBtn);

  seenGroups.forEach((label, key) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const isActive = activeCategory === key;
    btn.className = "filter-pill" + (isActive ? " active" : "");
    btn.dataset.filter = key;
    btn.textContent = label;
    btn.setAttribute("aria-pressed", String(isActive));
    btn.addEventListener("click", () => setActiveCategory(key));
    filterContainer.appendChild(btn);
  });
}

function syncCategoryCards() {
  document.querySelectorAll(".category-card[data-category]").forEach((card) => {
    const cardGroup = card.dataset.category;
    const isMatch =
      activeCategory !== "all" &&
      (activeCategory === cardGroup ||
        normalizeCategoryGroup(activeCategory) === cardGroup);
    card.classList.toggle("active", isMatch);
    card.setAttribute("aria-pressed", String(isMatch));
  });
}

function setActiveCategory(categoryKey, shouldScroll = false) {
  activeCategory = String(categoryKey || "all").toLowerCase();

  document.querySelectorAll(".filter-pill").forEach((pill) => {
    const pillKey = String(pill.dataset.filter || "").toLowerCase();
    const isActive =
      pillKey === activeCategory ||
      (activeCategory !== "all" &&
        pillKey !== "all" &&
        normalizeCategoryGroup(pillKey) === activeCategory);
    pill.classList.toggle("active", isActive);
    pill.setAttribute("aria-pressed", String(isActive));
  });

  syncCategoryCards();
  renderProducts();

  if (shouldScroll) {
    const productsSection = document.getElementById("products");
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: "smooth" });
    }
  }
}

// =====================================
// FILTER, SORT & RENDER PRODUCTS
// =====================================

function getFilteredProducts() {
  const query = searchQuery.trim().toLowerCase();

  const filtered = allProducts.filter((product) => {
    const catRaw = String(product.category || "").toLowerCase();
    const catGroup = normalizeCategoryGroup(catRaw);

    const matchesCategory =
      activeCategory === "all" ||
      catRaw === activeCategory ||
      catGroup === activeCategory;

    const matchesSearch =
      !query ||
      String(product.name || "").toLowerCase().includes(query) ||
      catRaw.includes(query) ||
      String(product.description || "").toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  if (sortOption === "price-asc") {
    return [...filtered].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
  }
  if (sortOption === "price-desc") {
    return [...filtered].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
  }
  if (sortOption === "name-asc") {
    return [...filtered].sort((a, b) =>
      String(a.name || "").localeCompare(String(b.name || ""))
    );
  }

  return filtered;
}

function resetFilters() {
  searchQuery = "";
  sortOption = "default";
  activeCategory = "all";

  const searchInput = document.getElementById("productSearch");
  const clearBtn = document.getElementById("clearSearch");
  const sortSelect = document.getElementById("productSort");

  if (searchInput) searchInput.value = "";
  if (clearBtn) clearBtn.classList.remove("visible");
  if (sortSelect) sortSelect.value = "default";

  setActiveCategory("all");
}

function renderProducts() {
  const productGrid = document.getElementById("productGrid");
  const productCount = document.getElementById("productCount");

  if (!productGrid) return;

  const products = getFilteredProducts();
  productGrid.innerHTML = "";

  if (productCount) {
    const total = allProducts.length;
    if (total === 0) {
      productCount.textContent = "";
    } else if (products.length === total) {
      productCount.textContent = `Showing ${total} ${total === 1 ? "product" : "products"}`;
    } else {
      productCount.textContent = `Showing ${products.length} of ${total} products`;
    }
  }

  if (products.length === 0) {
    const empty = document.createElement("div");
    empty.className = "state-card";

    const heading = document.createElement("h3");
    heading.textContent = "No matching products found";

    const copy = document.createElement("p");
    copy.textContent =
      "Try a different keyword or clear your selected category filter to view all electronics.";

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn btn-primary";
    resetBtn.textContent = "Reset Filters";
    resetBtn.addEventListener("click", resetFilters);

    empty.append(heading, copy, resetBtn);
    productGrid.appendChild(empty);
    return;
  }

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const visual = document.createElement("div");
    visual.className = `product-visual ${getVisualClass(product.category)}`;

    const badge = document.createElement("span");
    badge.className = "product-badge";
    badge.textContent = product.category || "Electronics";
    visual.appendChild(badge);

    if (product.image) {
      const image = document.createElement("img");
      image.src = product.image;
      image.alt = product.name
        ? `${product.name} - ${product.category || "TechCart electronics"}`
        : "TechCart electronic product";
      image.loading = "lazy";
      image.decoding = "async";

      image.onerror = () => {
        image.remove();
        visual.appendChild(createFallbackVisual(product.name));
      };

      visual.appendChild(image);
    } else {
      visual.appendChild(createFallbackVisual(product.name));
    }

    const info = document.createElement("div");
    info.className = "product-info";

    const type = document.createElement("p");
    type.className = "product-type";
    type.textContent = product.category || "Electronics";

    const name = document.createElement("h3");
    name.textContent = product.name || "Unnamed Product";

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description || "";

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("strong");
    price.textContent = "₹" + Number(product.price || 0).toLocaleString("en-IN");

    const button = document.createElement("button");
    button.type = "button";
    button.className = "add-btn";
    button.textContent = "Add to Cart +";
    button.setAttribute(
      "aria-label",
      `Add ${product.name || "product"} to shopping cart`
    );

    button.addEventListener("click", () => {
      if (typeof addToCart === "function") {
        addToCart(product);
      }

      button.classList.add("added");
      button.textContent = "Added ✓";

      setTimeout(() => {
        button.classList.remove("added");
        button.textContent = "Add to Cart +";
      }, 1100);
    });

    bottom.append(price, button);
    info.append(type, name, description, bottom);
    card.append(visual, info);
    productGrid.appendChild(card);
  });
}

// =====================================
// LOAD PRODUCTS FROM MYSQL DATABASE
// =====================================

async function loadProducts() {
  const productGrid = document.getElementById("productGrid");
  const productMessage = document.getElementById("productMessage");

  if (!productGrid) return;

  try {
    const response = await fetch(`${API_URL}/products`);

    if (!response.ok) {
      throw new Error("Unable to load products from database");
    }

    const products = await response.json();

    if (!Array.isArray(products) || products.length === 0) {
      allProducts = [];
      productGrid.innerHTML = "";
      const empty = document.createElement("div");
      empty.className = "state-card";
      const h = document.createElement("h3");
      h.textContent = "No products available yet";
      const p = document.createElement("p");
      p.textContent = "Add products to your MySQL database to display them here.";
      empty.append(h, p);
      productGrid.appendChild(empty);

      if (productMessage) {
        productMessage.textContent = "Connected to database — no products found.";
      }
      return;
    }

    allProducts = products;
    renderCategoryPills(allProducts);
    renderProducts();

    if (productMessage) {
      productMessage.textContent =
        "Products loaded live from the TechCart MySQL database.";
    }
  } catch (error) {
    console.error("Product loading error:", error);

    productGrid.innerHTML = "";
    const errCard = document.createElement("div");
    errCard.className = "state-card";

    const h = document.createElement("h3");
    h.textContent = "Unable to load products";

    const p = document.createElement("p");
    p.textContent =
      "Please make sure the TechCart backend server (port 5000) and MySQL database are running, then try again.";

    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "btn btn-primary";
    retry.textContent = "Try Again";
    retry.addEventListener("click", () => {
      if (productMessage) {
        productMessage.textContent = "Retrying connection...";
      }
      loadProducts();
    });

    errCard.append(h, p, retry);
    productGrid.appendChild(errCard);

    if (productMessage) {
      productMessage.textContent = "Backend or database connection error.";
    }
  }
}

// =====================================
// SEARCH, SORT & CATEGORY EVENTS
// =====================================

const searchInput = document.getElementById("productSearch");
const clearSearchBtn = document.getElementById("clearSearch");
const productSort = document.getElementById("productSort");

if (searchInput) {
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    if (clearSearchBtn) {
      clearSearchBtn.classList.toggle("visible", searchQuery.length > 0);
    }
    renderProducts();
  });
}

if (clearSearchBtn && searchInput) {
  clearSearchBtn.addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    clearSearchBtn.classList.remove("visible");
    searchInput.focus();
    renderProducts();
  });
}

if (productSort) {
  productSort.addEventListener("change", () => {
    sortOption = productSort.value;
    renderProducts();
  });
}

document.querySelectorAll(".category-card[data-category]").forEach((card) => {
  card.addEventListener("click", () => {
    const selected = card.dataset.category;
    setActiveCategory(selected, true);
  });
});

document.querySelectorAll("[data-footer-category]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setActiveCategory(link.dataset.footerCategory, true);
  });
});

// =====================================
// CONTACT FORM
// =====================================

const contactForm = document.getElementById("contactForm");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameEl = document.getElementById("name");
    const emailEl = document.getElementById("email");
    const messageEl = document.getElementById("message");
    const formMessage = document.getElementById("formMessage");

    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const message = messageEl.value.trim();

    if (!name || !email || !message) {
      formMessage.classList.add("is-error");
      formMessage.textContent = "Please fill in your name, email, and message.";
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formMessage.classList.add("is-error");
      formMessage.textContent = "Please enter a valid email address.";
      emailEl.focus();
      return;
    }

    formMessage.classList.remove("is-error");
    formMessage.textContent = `Thank you, ${name}! Your message was validated (demo mode — no email sent).`;
    showToast("Message submitted (demo mode).", "success");
    contactForm.reset();
  });
}

// =====================================
// AUTOMATIC FOOTER YEAR
// =====================================

const yearElement = document.getElementById("year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// =====================================
// USER LOGIN, PROFILE AND LOGOUT
// =====================================

function updateAuthNavigation() {
  const authLink = document.getElementById("authLink");
  const profileLink = document.getElementById("profileLink");
  const logoutNavBtn = document.getElementById("logoutNavBtn");
  const userGreeting = document.getElementById("userGreeting");

  if (!authLink) return;

  const token = localStorage.getItem("techcartToken");
  const savedUser = localStorage.getItem("techcartUser");

  const showLoggedOut = () => {
    authLink.style.display = "inline-flex";
    authLink.textContent = "Login / Register";
    authLink.href = "login.html";

    if (profileLink) profileLink.style.display = "none";
    if (logoutNavBtn) logoutNavBtn.style.display = "none";
    if (userGreeting) userGreeting.style.display = "none";
  };

  if (token && savedUser) {
    try {
      const user = JSON.parse(savedUser);
      const firstName = String(user.name || "Customer").trim().split(/\s+/)[0];

      authLink.style.display = "none";

      if (userGreeting) {
        userGreeting.textContent = `Hi, ${firstName}`;
        userGreeting.style.display = "inline-block";
      }

      if (profileLink) {
        profileLink.style.display = "inline-flex";
      }

      if (logoutNavBtn) {
        logoutNavBtn.style.display = "inline-flex";
        logoutNavBtn.onclick = () => {
          localStorage.removeItem("techcartToken");
          localStorage.removeItem("techcartUser");
          showToast("You have logged out successfully.", "info");
          updateAuthNavigation();
        };
      }
    } catch (error) {
      localStorage.removeItem("techcartToken");
      localStorage.removeItem("techcartUser");
      showLoggedOut();
    }
  } else {
    showLoggedOut();
  }
}

// =====================================
// INITIALIZE HOMEPAGE
// =====================================

loadProducts();
updateAuthNavigation();
