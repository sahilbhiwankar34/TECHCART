const API_URL =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1") &&
    window.location.port !== "5000")
    ? "http://localhost:5000/api"
    : "/api";

const token = localStorage.getItem("techcartToken");

// Redirect if user is not logged in
if (!token) {
  window.location.href = "login.html";
}

// Footer year & cart badge
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

try {
  const cart = JSON.parse(localStorage.getItem("techcartCart")) || [];
  const count = Array.isArray(cart)
    ? cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
    : 0;
  const cartCount = document.getElementById("cartCount");
  if (cartCount) cartCount.textContent = count;
} catch (error) {
  // Ignore invalid cart storage
}

const errorBox = document.getElementById("profileErrorBox");
const profileMessage = document.getElementById("profileMessage");
const retryBtn = document.getElementById("retryProfileBtn");

async function loadProfile() {
  if (!token) return;

  if (errorBox) errorBox.classList.remove("visible");

  try {
    const response = await fetch(`${API_URL}/profile`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401 || response.status === 403 || response.status === 404) {
      localStorage.removeItem("techcartToken");
      localStorage.removeItem("techcartUser");
      window.location.href = "login.html";
      return;
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch profile.");
    }

    const user = data.user;

    document.getElementById("profileId").textContent = `#${user.id}`;
    document.getElementById("profileName").textContent = user.name;
    document.getElementById("profileEmail").textContent = user.email;
    document.getElementById("profileAvatar").textContent = String(user.name || "T")
      .trim()
      .charAt(0)
      .toUpperCase();

    document.getElementById("profileDate").textContent = user.created_at
      ? new Date(user.created_at).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "Not available";
  } catch (error) {
    console.error("Profile load error:", error);
    if (profileMessage) {
      profileMessage.textContent =
        "Unable to load profile. Please check that the backend server is running.";
    }
    if (errorBox) errorBox.classList.add("visible");
  }
}

if (retryBtn) {
  retryBtn.addEventListener("click", loadProfile);
}

loadProfile();

// Logout functionality
const logoutButton = document.getElementById("logoutButton");
if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    localStorage.removeItem("techcartToken");
    localStorage.removeItem("techcartUser");
    window.location.href = "index.html";
  });
}
