const formCard = document.querySelector("#form-card");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const showPassword = document.querySelector("#show-password");
const remember = document.querySelector("#remember");
const message = document.querySelector("#message");
const submitButton = document.querySelector(".submit-button");

const demoLogins = ["priv@yandex.ru", "+70000000000"];
const demoPassword = "12345678";
const storageKey = "savedEmail";

try {
  const savedLogin = localStorage.getItem(storageKey);
  if (savedLogin) {
    email.value = savedLogin;
    remember.checked = true;
  }
} catch {}

function showMessage(text = "", type = "") {
  for (const field of [email, password]) {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  }
  message.textContent = text;
  message.className = type;
}

function showFieldError(field, text) {
  showMessage(text, "error");
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", "message");
  field.focus();
}

function saveLogin(login = "") {
  try {
    if (login) localStorage.setItem(storageKey, login);
    else localStorage.removeItem(storageKey);
  } catch {}
}

function handleSubmit(event) {
  event.preventDefault();

  const login = email.value.trim();
  const pass = password.value;

  if (!login) return showFieldError(email, "Введите логин");
  if (!pass.trim()) return showFieldError(password, "Введите пароль");

  const isEmail = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(login);
  const isPhone = /^(?:\+7|8)\d{10}$/.test(login);
  if (!isEmail && !isPhone) {
    return showFieldError(email, "Введите почту или телефон в формате +7 или 8");
  }
  if (pass.length < 8 || pass.length > 40) {
    return showFieldError(password, "Пароль должен содержать от 8 до 40 символов");
  }

  if (!demoLogins.includes(login) || pass !== demoPassword) {
    return showMessage("Неверный логин или пароль", "error");
  }

  saveLogin(remember.checked ? login : "");
  showMessage("Вход выполнен", "success");
  createConfetti();
}

function togglePassword() {
  const visible = password.type === "password";
  password.type = visible ? "text" : "password";
  showPassword.textContent = visible ? "Скрыть" : "Показать";
  showPassword.setAttribute("aria-pressed", String(visible));
}

function createConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const { left, top, width } = submitButton.getBoundingClientRect();
  for (let i = 0; i < 16; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.setAttribute("aria-hidden", "true");
    piece.style.left = `${left + Math.random() * width}px`;
    piece.style.top = top + "px";
    piece.style.setProperty("--dx", Math.random() * 120 - 60 + "px");
    piece.addEventListener("animationend", () => piece.remove(), { once: true });
    document.body.append(piece);
  }
}

formCard.addEventListener("submit", handleSubmit);
showPassword.addEventListener("click", togglePassword);
for (const input of [email, password]) {
  input.addEventListener("input", () => showMessage());
}

remember.addEventListener("change", () => {
  if (!remember.checked) saveLogin();
});

for (const link of document.querySelectorAll("[data-notice]")) {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showMessage(link.getAttribute("data-notice") ?? "");
  });
}
