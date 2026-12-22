type ValidationError = {
  field: "login" | "password";
  message: string;
};

const demoLogins = ["priv@yandex.ru", "+70000000000"];
const demoPassword = "12345678";

export function validateLogin(
  login: string,
  password: string,
): ValidationError | null {
  if (!login) return { field: "login", message: "Введите логин" };
  if (!password.trim()) {
    return { field: "password", message: "Введите пароль" };
  }

  const isEmail = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(login);
  const isPhone = /^(?:\+7|8)\d{10}$/.test(login);
  if (!isEmail && !isPhone) {
    return {
      field: "login",
      message: "Введите почту или телефон в формате +7 или 8",
    };
  }

  if (password.length < 8 || password.length > 40) {
    return {
      field: "password",
      message: "Пароль должен содержать от 8 до 40 символов",
    };
  }

  return null;
}

export function credentialsMatch(login: string, password: string) {
  return demoLogins.includes(login) && password === demoPassword;
}
