import { test, expect } from "vitest";
import * as auth from "./login";

const email = "priv@yandex.ru";
const phone = "+70000000000";
const password = "12345678";

test.each([
  ["", "", "login", "Введите логин"],
  ["", password, "login", "Введите логин"],
  [email, "", "password", "Введите пароль"],
  [email, "   ", "password", "Введите пароль"],
])("Обязательные поля (%j, %j)", (login, pass, field, message) => {
  expect(auth.validateLogin(login, pass)).toEqual({ field, message });
});

const invalidEmails = [
  "name@example",
  "example.com",
  "name@@example.com",
  "a@b..ru",
];
const invalidPhones = ["+7abc", "8xyz", "70000000000", "+7123456789"];

test.each([...invalidEmails, ...invalidPhones])(
  "Ошибка в логине %s",
  (value) => {
    expect(auth.validateLogin(value, password)).toEqual({
      field: "login",
      message: "Введите почту или телефон в формате +7 или 8",
    });
  },
);

test.each([email, "user@site.ru", phone, "80000000000"])(
  "Допустимый логин %s",
  (value) => {
    expect(auth.validateLogin(value, password)).toBeNull();
  },
);

test.each([7, 8, 40, 41])("Длина пароля %i", (size) => {
  const error = auth.validateLogin(email, "a".repeat(size));
  if (size === 8 || size === 40) {
    expect(error).toBeNull();
  } else {
    expect(error).toEqual({
      field: "password",
      message: "Пароль должен содержать от 8 до 40 символов",
    });
  }
});

test.each([
  [phone, password, true],
  [email, password, true],
  ["80000000000", password, false],
  ["other@y.ru", password, false],
  [email, "12345679", false],
  [email, password + " ", false],
] as const)("Вход с данными %s и %j", (login, pass, allowed) => {
  expect(auth.credentialsMatch(login, pass)).toBe(allowed);
});
