const API_URL =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1") &&
    window.location.port !== "5000")
    ? "http://localhost:5000/api"
    : "/api";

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

// Password visibility toggle
document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.togglePassword);
    if (!input) return;
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    btn.textContent = isHidden ? "Hide" : "Show";
    btn.setAttribute("aria-pressed", String(isHidden));
    btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  });
});

// Login form handler
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginSubmit = document.getElementById("loginSubmit");

function setMessage(text, kind) {
  loginMessage.className = `auth-message is-${kind}`;
  loginMessage.textContent = text;
}

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      setMessage("Please enter both your email address and password.", "error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Please enter a valid email address.", "error");
      document.getElementById("email").focus();
      return;
    }

    try {
      if (loginSubmit) {
        loginSubmit.disabled = true;
        loginSubmit.textContent = "Signing in...";
      }
      setMessage("Checking your details...", "info");

      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid email or password.");
      }

      localStorage.setItem("techcartToken", data.token);
      localStorage.setItem("techcartUser", JSON.stringify(data.user));

      setMessage("Login successful! Redirecting to TechCart...", "success");

      setTimeout(() => {
        window.location.href = "index.html";
      }, 900);
    } catch (error) {
      const msg =
        error.name === "TypeError"
          ? "Unable to reach the server. Make sure the backend is running."
          : error.message;
      setMessage(msg, "error");
      console.error("Login error:", error);

      if (loginSubmit) {
        loginSubmit.disabled = false;
        loginSubmit.textContent = "Login →";
      }
    }
  });
}
