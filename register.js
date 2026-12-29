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

// Password visibility toggles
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

// Registration form handler
const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");
const registerSubmit = document.getElementById("registerSubmit");

function setMessage(text, kind) {
  registerMessage.className = `auth-message is-${kind}`;
  registerMessage.textContent = text;
}

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!name || !email || !password || !confirmPassword) {
      setMessage("Please fill in all fields.", "error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Please enter a valid email address.", "error");
      document.getElementById("email").focus();
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.", "error");
      document.getElementById("password").focus();
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.", "error");
      document.getElementById("confirmPassword").focus();
      return;
    }

    try {
      if (registerSubmit) {
        registerSubmit.disabled = true;
        registerSubmit.textContent = "Creating account...";
      }
      setMessage("Creating your account...", "info");

      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage("Account created! Redirecting to login...", "success");
      registerForm.reset();

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1300);
    } catch (error) {
      const msg =
        error.name === "TypeError"
          ? "Unable to reach the server. Make sure the backend is running."
          : error.message;
      setMessage(msg, "error");
      console.error("Registration error:", error);

      if (registerSubmit) {
        registerSubmit.disabled = false;
        registerSubmit.textContent = "Create Account →";
      }
    }
  });
}
