import { useState, type SubmitEvent } from "react";
import { Link } from "react-router";
import TextField from "./components/TextField";
import Button from "./components/Button";

function focusTitle(title: HTMLHeadingElement | null) {
  title?.focus();
}

export default function ForgotPasswordPage() {
  const [notice, setNotice] = useState("");

  function requestReset(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Запрос на восстановление принят");
  }

  return (
    <main className="main">
      <form
        className="card recovery"
        method="post"
        onSubmit={requestReset}
        aria-labelledby="recovery-title"
      >
        <h1
          tabIndex={-1}
          ref={focusTitle}
          id="recovery-title"
          className="card-header"
        >
          Восстановление пароля
        </h1>
        <p>
          Введите электронную почту. В учебной версии письма не отправляются.
        </p>

        <div className="recovery-fields">
          <TextField
            label="Электронная почта"
            type="email"
            required
            id="recovery-email"
            autoComplete="email"
            name="email"
            onChange={() => setNotice("")}
            placeholder="name@example.com"
          />
          <Button type="submit" className="submit-button">
            Восстановить пароль
          </Button>
          <output
            role="status"
            id="message"
            className={notice ? "success" : undefined}
          >
            {notice}
          </output>
          <Link to="/" className="forgot-password">
            Вернуться ко входу
          </Link>
        </div>
      </form>
    </main>
  );
}
