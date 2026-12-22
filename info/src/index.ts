import { credentialsMatch, validateLogin } from "./login.ts";

function getElement<T extends HTMLElement>(selector: string) {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error("Не найден элемент " + selector);
  return element;
}

const formCard = getElement<HTMLFormElement>("#form-card");
const email = getElement<HTMLInputElement>("#email");
const password = getElement<HTMLInputElement>("#password");
const showPassword = getElement("#show-password");
const remember = getElement<HTMLInputElement>("#remember");
const message = getElement("#message");
const submitButton = getElement(".submit-button");
const storageKey = "savedEmail";

try {
  const savedLogin = localStorage.getItem(storageKey);
  if (savedLogin) {
    email.value = savedLogin;
    remember.checked = true;
  }
} catch {}

function showMessage(text = "", type: "error" | "success" | "" = "") {
  for (const field of [email, password]) {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  }
  message.textContent = text;
  message.className = type;
}

function saveLogin(login = "") {
  try {
    if (login) localStorage.setItem(storageKey, login);
    else localStorage.removeItem(storageKey);
  } catch {}
}

function handleSubmit(event: SubmitEvent) {
  event.preventDefault();

  const login = email.value.trim();
  const pass = password.value;

  const error = validateLogin(login, pass);
  if (error) {
    const field = error.field === "login" ? email : password;
    showMessage(error.message, "error");
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", "message");
    field.focus();
    return;
  }

  if (!credentialsMatch(login, pass)) {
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
    piece.addEventListener("animationend", () => piece.remove(), {
      once: true,
    });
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
