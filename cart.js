// =====================================
// TECHCART SHOPPING CART
// =====================================

let cart = [];

try {
  const stored = JSON.parse(localStorage.getItem("techcartCart"));
  if (Array.isArray(stored)) cart = stored;
} catch (error) {
  cart = [];
}

// =====================================
// TOAST HELPER (SHARED OR FALLBACK)
// =====================================

function notify(message, type = "info") {
  if (typeof window.showToast === "function") {
    window.showToast(message, type);
    return;
  }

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

  requestAnimationFrame(() => toast.classList.add("show"));

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

// =====================================
// FORMAT CURRENCY
// =====================================

function formatINR(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}

// =====================================
// SAVE CART
// =====================================

function saveCart() {
  localStorage.setItem("techcartCart", JSON.stringify(cart));
}

// =====================================
// ADD PRODUCT TO CART
// =====================================

function addToCart(product) {
  const existingProduct = cart.find(
    (item) => Number(item.id) === Number(product.id)
  );

  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price || 0),
      image: product.image || "",
      quantity: 1,
    });
  }

  saveCart();
  updateCartCount();
  notify(`${product.name} added to cart!`, "success");
}

// =====================================
// UPDATE CART COUNT
// =====================================

function getTotalItems() {
  return cart.reduce((total, item) => total + Number(item.quantity || 0), 0);
}

function getSubtotal() {
  return cart.reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );
}

function updateCartCount() {
  const cartCountElement = document.getElementById("cartCount");
  if (cartCountElement) {
    cartCountElement.textContent = getTotalItems();
  }
}

// =====================================
// DISPLAY CART ITEMS
// =====================================

function displayCart() {
  const cartItems = document.getElementById("cartItems");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const checkoutButton = document.getElementById("checkoutButton");

  if (!cartItems) return;

  cartItems.innerHTML = "";

  if (cart.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-cart";

    const iconWrap = document.createElement("div");
    iconWrap.className = "empty-cart-icon";
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>';

    const heading = document.createElement("h2");
    heading.textContent = "Your cart is empty";

    const text = document.createElement("p");
    text.textContent = "Looks like you haven't added any electronics yet.";

    const cta = document.createElement("a");
    cta.className = "btn btn-primary";
    cta.href = "index.html#products";
    cta.textContent = "Explore Electronics";

    empty.append(iconWrap, heading, text, cta);
    cartItems.appendChild(empty);

    if (clearCartBtn) clearCartBtn.style.display = "none";
    if (checkoutButton) checkoutButton.disabled = true;

    updateCartTotal();
    return;
  }

  if (clearCartBtn) clearCartBtn.style.display = "inline-flex";
  if (checkoutButton) checkoutButton.disabled = false;

  cart.forEach((product, index) => {
    const item = document.createElement("article");
    item.className = "cart-item";

    const imgWrap = document.createElement("div");
    imgWrap.className = "cart-item-img-wrap";

    if (product.image) {
      const image = document.createElement("img");
      image.src = product.image;
      image.alt = product.name || "TechCart product";
      image.loading = "lazy";
      image.decoding = "async";
      image.onerror = () => {
        image.remove();
        const fallback = document.createElement("span");
        fallback.className = "cart-item-img-fallback";
        fallback.textContent = "No Image";
        imgWrap.appendChild(fallback);
      };
      imgWrap.appendChild(image);
    } else {
      const fallback = document.createElement("span");
      fallback.className = "cart-item-img-fallback";
      fallback.textContent = "No Image";
      imgWrap.appendChild(fallback);
    }

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const name = document.createElement("h2");
    name.textContent = product.name || "TechCart Product";

    const unitPrice = document.createElement("p");
    unitPrice.className = "cart-unit-price";
    unitPrice.textContent = `${formatINR(product.price)} each`;

    const controlsRow = document.createElement("div");
    controlsRow.className = "cart-item-controls-row";

    const controls = document.createElement("div");
    controls.className = "quantity-controls";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", `Quantity controls for ${product.name}`);

    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", `Decrease quantity of ${product.name}`);
    decrease.addEventListener("click", () => changeQuantity(index, -1));

    const quantity = document.createElement("span");
    quantity.textContent = product.quantity;
    quantity.setAttribute("aria-live", "polite");

    const increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", `Increase quantity of ${product.name}`);
    increase.addEventListener("click", () => changeQuantity(index, 1));

    controls.append(decrease, quantity, increase);
    controlsRow.appendChild(controls);
    info.append(name, unitPrice, controlsRow);

    const right = document.createElement("div");
    right.className = "cart-item-right";

    const lineTotal = document.createElement("p");
    lineTotal.className = "cart-line-total";
    lineTotal.textContent = formatINR(
      Number(product.price || 0) * Number(product.quantity || 0)
    );

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-btn";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${product.name} from cart`);
    remove.addEventListener("click", () => removeProduct(index));

    right.append(lineTotal, remove);

    item.append(imgWrap, info, right);
    cartItems.appendChild(item);
  });

  updateCartTotal();
}

// =====================================
// CHANGE PRODUCT QUANTITY & REMOVE
// =====================================

function changeQuantity(index, change) {
  if (!cart[index]) return;

  const productName = cart[index].name;
  cart[index].quantity += change;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
    notify(`${productName} removed from cart.`, "info");
  }

  saveCart();
  displayCart();
  updateCartCount();
}

function removeProduct(index) {
  if (!cart[index]) return;

  const productName = cart[index].name;
  cart.splice(index, 1);

  saveCart();
  displayCart();
  updateCartCount();
  notify(`${productName} removed from cart.`, "info");
}

function updateCartTotal() {
  const subtotal = getSubtotal();
  const totalItems = getTotalItems();

  const subtotalElement = document.getElementById("cartSubtotal");
  const totalElement = document.getElementById("cartTotal");
  const itemCountElement = document.getElementById("summaryItemCount");

  if (subtotalElement) subtotalElement.textContent = formatINR(subtotal);
  if (totalElement) totalElement.textContent = formatINR(subtotal);
  if (itemCountElement) itemCountElement.textContent = totalItems;
}

// =====================================
// CLEAR CART BUTTON
// =====================================

const clearCartBtn = document.getElementById("clearCartBtn");
if (clearCartBtn) {
  clearCartBtn.addEventListener("click", () => {
    if (cart.length === 0) return;

    const confirmed = window.confirm("Remove all items from your cart?");
    if (!confirmed) return;

    cart = [];
    saveCart();
    displayCart();
    updateCartCount();
    notify("Cart cleared.", "info");
  });
}

// =====================================
// DEMO CHECKOUT MODAL
// =====================================

const checkoutButton = document.getElementById("checkoutButton");
const checkoutModal = document.getElementById("checkoutModal");
const closeCheckoutModal = document.getElementById("closeCheckoutModal");
const cancelCheckoutBtn = document.getElementById("cancelCheckoutBtn");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutFormView = document.getElementById("checkoutFormView");
const orderConfirmationView = document.getElementById("orderConfirmationView");
const checkoutRecapList = document.getElementById("checkoutRecapList");
const checkoutRecapTotal = document.getElementById("checkoutRecapTotal");
const checkoutMessage = document.getElementById("checkoutMessage");
const orderRefBox = document.getElementById("orderRefBox");

function populateCheckoutRecap() {
  if (!checkoutRecapList || !checkoutRecapTotal) return;

  checkoutRecapList.innerHTML = "";

  cart.forEach((item) => {
    const li = document.createElement("li");
    const left = document.createElement("span");
    left.textContent = `${item.name} × ${item.quantity}`;
    const right = document.createElement("strong");
    right.textContent = formatINR(Number(item.price) * Number(item.quantity));
    li.append(left, right);
    checkoutRecapList.appendChild(li);
  });

  checkoutRecapTotal.textContent = formatINR(getSubtotal());
}

function prefillCustomerDetails() {
  const savedUser = localStorage.getItem("techcartUser");
  if (!savedUser) return;

  try {
    const user = JSON.parse(savedUser);
    const shipName = document.getElementById("shipName");
    const shipEmail = document.getElementById("shipEmail");

    if (shipName && !shipName.value && user.name) shipName.value = user.name;
    if (shipEmail && !shipEmail.value && user.email) shipEmail.value = user.email;
  } catch (error) {
    // Ignore malformed saved user
  }
}

function openModal() {
  if (!checkoutModal || cart.length === 0) return;

  if (checkoutFormView) checkoutFormView.style.display = "block";
  if (orderConfirmationView) orderConfirmationView.style.display = "none";
  if (checkoutMessage) {
    checkoutMessage.textContent = "";
    checkoutMessage.classList.remove("is-error");
  }

  populateCheckoutRecap();
  prefillCustomerDetails();

  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  const firstInput = document.getElementById("shipName");
  if (firstInput) setTimeout(() => firstInput.focus(), 50);
}

function closeModal() {
  if (!checkoutModal) return;

  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  if (checkoutButton && !checkoutButton.disabled) {
    checkoutButton.focus();
  }
}

if (checkoutButton) checkoutButton.addEventListener("click", openModal);
if (closeCheckoutModal) closeCheckoutModal.addEventListener("click", closeModal);
if (cancelCheckoutBtn) cancelCheckoutBtn.addEventListener("click", closeModal);

if (checkoutModal) {
  checkoutModal.addEventListener("click", (event) => {
    if (event.target === checkoutModal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && checkoutModal.classList.contains("open")) {
      closeModal();
    }
  });
}

if (checkoutForm) {
  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("shipName").value.trim();
    const phone = document.getElementById("shipPhone").value.trim();
    const email = document.getElementById("shipEmail").value.trim();
    const address = document.getElementById("shipAddress").value.trim();
    const city = document.getElementById("shipCity").value.trim();
    const pin = document.getElementById("shipPin").value.trim();
    const methodEl = checkoutForm.querySelector('input[name="paymentMethod"]:checked');
    const paymentMethod = methodEl ? methodEl.value : "Cash on Delivery";

    checkoutMessage.classList.add("is-error");

    if (!name || !phone || !email || !address || !city || !pin) {
      checkoutMessage.textContent = "Please complete all delivery details.";
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      checkoutMessage.textContent = "Please enter a valid email address.";
      document.getElementById("shipEmail").focus();
      return;
    }

    if (!/^\d{10}$/.test(phone.replace(/\s|-/g, ""))) {
      checkoutMessage.textContent = "Please enter a valid 10-digit mobile number.";
      document.getElementById("shipPhone").focus();
      return;
    }

    if (!/^\d{6}$/.test(pin)) {
      checkoutMessage.textContent = "Please enter a valid 6-digit PIN code.";
      document.getElementById("shipPin").focus();
      return;
    }

    const totalAmount = getSubtotal();
    const itemCount = getTotalItems();
    const refId = `TC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    if (orderRefBox) {
      orderRefBox.innerHTML = "";

      const rows = [
        ["Order ID (Demo)", refId],
        ["Customer", name],
        ["Items", String(itemCount)],
        ["Total Amount", formatINR(totalAmount)],
        ["Payment Mode", paymentMethod],
        ["Deliver To", `${address}, ${city} - ${pin}`],
      ];

      rows.forEach(([label, value]) => {
        const div = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;
        div.append(strong, document.createTextNode(value));
        orderRefBox.appendChild(div);
      });
    }

    checkoutForm.reset();
    cart = [];
    saveCart();
    displayCart();
    updateCartCount();

    if (checkoutFormView) checkoutFormView.style.display = "none";
    if (orderConfirmationView) orderConfirmationView.style.display = "block";
    notify("Demo order placed successfully!", "success");
  });
}

// =====================================
// CART PAGE NAV & FOOTER (STANDALONE)
// =====================================

if (!document.getElementById("productGrid")) {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const menuToggle = document.getElementById("menuToggle");
  const navPanel = document.getElementById("navPanel");
  const menuIconOpen = document.getElementById("menuIconOpen");
  const menuIconClose = document.getElementById("menuIconClose");

  const setMenuOpen = (isOpen) => {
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
  };

  if (menuToggle && navPanel) {
    menuToggle.addEventListener("click", () => {
      setMenuOpen(!navPanel.classList.contains("open"));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navPanel.classList.contains("open")) {
        setMenuOpen(false);
      }
    });
  }

  const authLink = document.getElementById("authLink");
  const profileLink = document.getElementById("profileLink");
  const logoutNavBtn = document.getElementById("logoutNavBtn");
  const userGreeting = document.getElementById("userGreeting");

  const syncAuth = () => {
    if (!authLink) return;

    const token = localStorage.getItem("techcartToken");
    const savedUser = localStorage.getItem("techcartUser");

    if (token && savedUser) {
      try {
        const user = JSON.parse(savedUser);
        const firstName = String(user.name || "Customer").trim().split(/\s+/)[0];

        authLink.style.display = "none";
        if (userGreeting) {
          userGreeting.textContent = `Hi, ${firstName}`;
          userGreeting.style.display = "inline-block";
        }
        if (profileLink) profileLink.style.display = "inline-flex";
        if (logoutNavBtn) {
          logoutNavBtn.style.display = "inline-flex";
          logoutNavBtn.onclick = () => {
            localStorage.removeItem("techcartToken");
            localStorage.removeItem("techcartUser");
            notify("You have logged out successfully.", "info");
            syncAuth();
          };
        }
        return;
      } catch (error) {
        localStorage.removeItem("techcartToken");
        localStorage.removeItem("techcartUser");
      }
    }

    authLink.style.display = "inline-flex";
    if (userGreeting) userGreeting.style.display = "none";
    if (profileLink) profileLink.style.display = "none";
    if (logoutNavBtn) logoutNavBtn.style.display = "none";
  };

  syncAuth();
}

// =====================================
// INITIALIZE CART
// =====================================

displayCart();
updateCartCount();
