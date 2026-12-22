import { useState, useRef, type SubmitEvent, type CSSProperties } from "react";
import { Link, Navigate, Route, Routes } from "react-router";

import { credentialsMatch, validateLogin } from "./login";
import Button from "./components/Button";
import TextField from "./components/TextField";
import PasswordField from "./components/PasswordField";
import SocialButtons from "./components/SocialButtons";
import LoginBackground from "./components/LoginBackground";
import ForgotPasswordPage from "./ForgotPasswordPage";

const STORAGE_KEY = "savedEmail";

function readSavedLogin() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function saveLogin(login = "") {
  try {
    if (login) localStorage.setItem(STORAGE_KEY, login);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

type LoginPageProps = {
  maxLocked: boolean;
  onMax: () => void;
};

type Message = {
  text: string;
  type?: "error" | "success";
  field?: "login" | "password";
};

function LoginPage({ maxLocked, onMax }: LoginPageProps) {
  const [login, setLogin] = useState(readSavedLogin);
  const [remember, setRemember] = useState(Boolean(login));
  const [password, setPassword] = useState("");
  const [confetti, setConfetti] = useState<CSSProperties[]>([]);
  const [message, setMessage] = useState<Message>({ text: "" });

  const submitButton = useRef<HTMLButtonElement>(null);

  const showNotice = (text = "") => setMessage({ text });

  function startMaxAnimation() {
    if (maxLocked) return;
    showNotice();
    setConfetti([]);
    onMax();
  }

  function createConfetti() {
    const rect = submitButton.current?.getBoundingClientRect();
    if (!rect) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    setConfetti(
      Array.from({ length: 16 }, () => ({
        left: rect.left + Math.random() * rect.width,
        top: rect.top,
        "--dx": `${Math.random() * 120 - 60}px`,
      })),
    );
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (maxLocked) return;

    const cleanLogin = login.trim();
    const error = validateLogin(cleanLogin, password);

    if (error) {
      const { field, message: text } = error;
      setMessage({ text, type: "error", field });
      const name = field === "login" ? "email" : "password";
      const input = event.currentTarget.elements.namedItem(name);
      if (input instanceof HTMLInputElement) input.focus();
      return;
    }

    if (!credentialsMatch(cleanLogin, password)) {
      return setMessage({ text: "Неверный логин или пароль", type: "error" });
    }

    setMessage({ text: "Вход выполнен", type: "success" });
    saveLogin(remember ? cleanLogin : "");
    createConfetti();
  }

  return (
    <>
      <main className={maxLocked ? "main max-locked" : "main"}>
        <section className="card" aria-labelledby="login-title">
          <h1 className="card-header" id="login-title">
            Вход
          </h1>

          <form id="form-card" method="post" noValidate onSubmit={handleSubmit}>
            <SocialButtons
              onMax={startMaxAnimation}
              onNotice={showNotice}
              maxLocked={maxLocked}
            />

            <p className="divider" aria-hidden="true">
              или
            </p>

            <fieldset className="login-fields" disabled={maxLocked}>
              <TextField
                label="Электронная почта или телефон"
                type="text"
                id="email"
                name="email"
                placeholder="name@example.com"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={login}
                invalid={message.field === "login"}
                onChange={({ target }) => {
                  setLogin(target.value);
                  showNotice();
                }}
              />

              <PasswordField
                value={password}
                invalid={message.field === "password"}
                onChange={(value) => {
                  setPassword(value);
                  showNotice();
                }}
              />

              <Link
                className="forgot-password"
                to="/forgot-password"
                inert={maxLocked}
              >
                Забыли пароль?
              </Link>

              <label className="checkbox-label" htmlFor="remember">
                <input
                  type="checkbox"
                  id="remember"
                  name="remember"
                  checked={remember}
                  onChange={({ target }) => {
                    setRemember(target.checked);
                    if (!target.checked) saveLogin();
                  }}
                />
                Запомнить меня
              </label>

              <Button
                className="submit-button"
                type="submit"
                ref={submitButton}
              >
                Войти
              </Button>
            </fieldset>

            <p
              id="message"
              role="status"
              className={maxLocked ? "error" : message.type}
            >
              {maxLocked
                ? "Вход заблокирован. Перезагрузите страницу."
                : message.text}
            </p>
          </form>
        </section>

        <p className="registration">
          Впервые здесь?{" "}
          <a
            href="#message"
            inert={maxLocked}
            onClick={(event) => {
              event.preventDefault();
              showNotice("Регистрация пока недоступна");
            }}
          >
            Зарегистрироваться
          </a>
        </p>
        <LoginBackground locked={maxLocked} />
      </main>

      {confetti.length > 0 && (
        <div aria-hidden="true" onAnimationEnd={() => setConfetti([])}>
          {confetti.map((style, index) => (
            <span key={index} className="confetti" style={style} />
          ))}
        </div>
      )}
    </>
  );
}

export default function App() {
  const [maxLocked, setMaxLocked] = useState(false);

  return (
    <>
      <header className="header">
        <p>Форма авторизации</p>
      </header>

      <Routes>
        <Route
          path="/"
          element={
            <LoginPage maxLocked={maxLocked} onMax={() => setMaxLocked(true)} />
          }
        />
        <Route
          path="/forgot-password"
          element={
            maxLocked ? <Navigate to="/" replace /> : <ForgotPasswordPage />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <footer className="footer">
        <p>© 2026 Форма авторизации</p>
      </footer>
    </>
  );
}
