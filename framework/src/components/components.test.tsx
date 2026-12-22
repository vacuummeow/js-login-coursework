import { test, vi, expect } from "vitest";
import { fireEvent, render, act } from "@testing-library/react";
import Button from "./Button";
import TextField from "./TextField";
import PasswordField from "./PasswordField";
import SocialButtons from "./SocialButtons";
import LoginBackground from "./LoginBackground";

test("Кнопка сохраняет оба класса и не реагирует на клик после блокировки", () => {
  const click = vi.fn();
  const view = render(
    <Button className="submit-button" onClick={click}>
      Далее
    </Button>,
  );
  const button = view.getByText("Далее");
  expect([...button.classList]).toEqual(["button", "submit-button"]);
  fireEvent.click(button);
  view.rerender(
    <Button disabled onClick={click}>
      Далее
    </Button>,
  );
  fireEvent.click(button);
  expect(click).toHaveBeenCalledTimes(1);
});

test("Поле связано с подписью и сообщением об ошибке", () => {
  const field = <TextField id="mail" label="Почта" type="email" />;
  const view = render(field);
  const input = view.getByLabelText("Почта") as HTMLInputElement;
  fireEvent.change(input, { target: { value: "test@example.com" } });
  expect(input.value).toBe("test@example.com");
  expect(input.type).toBe("email");
  view.rerender(<TextField id="mail" label="Почта" type="email" invalid />);
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.getAttribute("aria-describedby")).toBe("message");
  view.rerender(field);
  expect(input.hasAttribute("aria-describedby")).toBe(false);
});

test("Показ и скрытие не меняют введённый пароль", () => {
  const change = vi.fn();
  const view = render(<PasswordField value="секрет" onChange={change} />);
  const input = view.getByLabelText("Пароль") as HTMLInputElement;
  const toggle = view.getByText("Показать");
  expect(input.type).toBe("password");
  fireEvent.click(toggle);
  expect(input.type).toBe("text");
  expect(toggle.getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(view.getByText("Скрыть"));
  expect(input.type).toBe("password");
  expect(input.value).toBe("секрет");
  expect(change).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: "12345678" } });
  expect(change).toHaveBeenCalledWith("12345678");
});

test("После выбора Max вход через ВШЭ отключается", () => {
  const max = vi.fn();
  const notice = vi.fn();
  const buttons = (locked: boolean) => (
    <SocialButtons maxLocked={locked} onMax={max} onNotice={notice} />
  );
  const view = render(buttons(false));
  const hse = view.getByText(/через ВШЭ/);
  fireEvent.click(hse);
  expect(notice).toHaveBeenCalledWith("Вход через ВШЭ пока недоступен");
  fireEvent.click(view.getByText(/через Max/));
  expect(max).toHaveBeenCalledOnce();
  view.rerender(buttons(true));
  fireEvent.click(hse);
  expect(notice).toHaveBeenCalledOnce();
});

test("У каждого шарика свои две секунды на возвращение", () => {
  vi.useFakeTimers();
  const view = render(<LoginBackground locked={false} />);
  const balls = view.getAllByRole("button", {
    name: /Лопнуть/,
  });
  const popped = () => balls.filter((ball) => ball.matches(":disabled"));
  expect(balls).toHaveLength(5);
  const pink = view.getByLabelText("Лопнуть розовый шарик");
  fireEvent.click(pink);
  expect(popped()).toEqual([pink]);
  act(() => vi.advanceTimersByTime(1999));
  expect(popped()).toHaveLength(1);
  for (const ball of balls) fireEvent.click(ball);
  expect(popped()).toHaveLength(5);
  act(() => vi.advanceTimersByTime(1));
  expect(popped()).toHaveLength(4);
  expect(popped()).not.toContain(pink);
  view.rerender(<LoginBackground locked />);
  expect(view.queryAllByLabelText(/Лопнуть/)).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
});
