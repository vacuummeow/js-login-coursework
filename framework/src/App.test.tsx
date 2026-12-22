import { test, expect, vi } from "vitest";
import { MemoryRouter } from "react-router";
import userEvent from "@testing-library/user-event";
import { fireEvent, render, act } from "@testing-library/react";
import App from "./App";

const email = "priv@yandex.ru";

function openLogin() {
  const view = render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  return {
    ...view,
    user: userEvent.setup(),
    login: view.getByLabelText(
      "Электронная почта или телефон",
    ) as HTMLInputElement,
    password: view.getByLabelText("Пароль") as HTMLInputElement,
    remember: view.getByRole("checkbox", {
      name: "Запомнить меня",
    }) as HTMLInputElement,
    submit: view.getByRole("button", { name: "Войти" }),
    status: view.getByRole("status"),
  };
}

test.each([
  ["", "", "login", "Введите логин"],
  [email, "", "password", "Введите пароль"],
  ["abc", "12345678", "login", "Введите почту или телефон в формате +7 или 8"],
  [email, "123", "password", "Пароль должен содержать от 8 до 40 символов"],
] as const)(
  "Ошибка «%s», «%s» и её исправление",
  async (login, password, field, message) => {
    const page = openLogin();
    if (login) await page.user.type(page.login, login);
    if (password) await page.user.type(page.password, password);
    await page.user.click(page.submit);

    const input = page[field];
    expect(page.status.textContent).toBe(message);
    expect(input).toBe(document.activeElement);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(page.status.id);
    await page.user.keyboard("a");
    expect(page.status.textContent).toBe("");
    expect(input.hasAttribute("aria-invalid")).toBe(false);
  },
);

test("Неверный пароль не сохраняет логин, повторный вход по Enter запускает конфетти", async () => {
  const { user, login, password, remember, status, container } = openLogin();
  await user.click(remember);
  await user.type(login, email);
  await user.type(password, "87654321{Enter}");
  expect(status.textContent).toBe("Неверный логин или пароль");
  expect(status.className).toBe("error");
  expect(localStorage.length).toBe(0);
  await user.clear(password);
  await user.type(password, "12345678{Enter}");
  expect(status.textContent).toBe("Вход выполнен");
  expect(status.className).toBe("success");
  const pieces = container.querySelectorAll(".confetti");
  expect(pieces).toHaveLength(16);
  const end =
    "AnimationEvent" in window ? "animationend" : "webkitAnimationEnd";
  fireEvent(pieces[0]!, new Event(end, { bubbles: true }));
  expect(container.querySelector(".confetti")).toBeNull();
});

test("Вход по телефону без запоминания", async () => {
  const { user, login, password, submit, status } = openLogin();
  await user.type(login, "+70000000000");
  await user.type(password, "12345678");
  await user.click(submit);
  expect(status.textContent).toBe("Вход выполнен");
  expect(localStorage.length).toBe(0);
});

test("Запоминается только логин, пока стоит галочка", async () => {
  const first = openLogin();
  await first.user.type(first.login, " " + email + " ");
  await first.user.type(first.password, "12345678");
  await first.user.click(first.remember);
  await first.user.click(first.submit);
  expect(localStorage.getItem("savedEmail")).toBe(email);
  expect(localStorage.length).toBe(1);
  first.unmount();

  const next = openLogin();
  expect(next.login.value).toBe(email);
  expect(next.password.value).toBe("");
  expect(next.remember.checked).toBe(true);
  await next.user.click(next.remember);
  expect(localStorage.length).toBe(0);
  next.unmount();
  expect(openLogin().login.value).toBe("");
});

test("Восстановление пароля принимает почту и возвращает к форме входа", async () => {
  const { user, getByText, getByRole, getByLabelText } = openLogin();
  expect(getByRole("heading", { level: 1 }).textContent).toBe("Вход");
  await user.click(getByText("Забыли пароль?"));
  expect(getByRole("heading", { name: "Восстановление пароля" })).toBe(
    document.activeElement,
  );

  const input = getByLabelText("Электронная почта") as HTMLInputElement;
  const submit = getByText("Восстановить пароль");
  const status = getByRole("status");
  await user.click(submit);
  expect(input.validity.valueMissing).toBe(true);
  expect(status.textContent).toBe("");
  await user.type(input, "priv");
  await user.click(submit);
  expect(input.validity.typeMismatch).toBe(true);
  expect(status.textContent).toBe("");
  await user.type(input, "@yandex.ru");
  await user.click(submit);
  expect(status.textContent).toBe("Запрос на восстановление принят");
  await user.clear(input);
  expect(status.textContent).toBe("");
  await user.click(getByText("Вернуться ко входу"));
  expect(getByRole("heading", { level: 1 }).textContent).toBe("Вход");
});

test("Регистрация остаётся на странице входа", async () => {
  const { user, getByText, status } = openLogin();
  await user.click(getByText("Зарегистрироваться"));
  expect(status.textContent).toBe("Регистрация пока недоступна");
});

test("Блокировка Max сбрасывается только при новой загрузке", () => {
  vi.useFakeTimers();
  const page = openLogin();
  const max = page.getByText("Войти через Max");
  const controls = [
    page.login,
    page.password,
    page.remember,
    page.submit,
    page.getByText("Показать"),
    page.getByText("Войти через ВШЭ"),
  ];
  const checkLock = () => {
    expect(page.status.textContent).toBe(
      "Вход заблокирован. Перезагрузите страницу.",
    );
    expect(page.container.querySelector("canvas.max-background")).toBeTruthy();
    expect(page.container.querySelector(".balloons")).toBeNull();
    for (const item of controls) expect(item.matches(":disabled")).toBe(true);
    for (const link of page.getAllByRole("link"))
      expect(link.hasAttribute("inert")).toBe(true);
  };

  expect(page.container.querySelector(".balloons")).toBeTruthy();
  fireEvent.click(max);
  checkLock();
  fireEvent.submit(page.login.form!);
  checkLock();
  act(() => vi.advanceTimersByTime(30000));
  fireEvent.click(max);
  checkLock();
  page.unmount();

  const fresh = openLogin();
  expect(fresh.submit.matches(":disabled")).toBe(false);
  expect(fresh.container.querySelector(".max-background")).toBeNull();
  expect(fresh.container.querySelector(".balloons")).toBeTruthy();
});
