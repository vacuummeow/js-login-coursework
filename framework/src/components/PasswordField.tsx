import { useState } from "react";
import TextField from "./TextField";

type Props = {
  onChange: (password: string) => void;
  value: string;
  invalid?: boolean;
};

export default function PasswordField({ onChange, ...field }: Props) {
  const [type, setType] = useState("password");
  const visible = type === "text";

  return (
    <TextField
      {...field}
      id="password"
      name="password"
      label="Пароль"
      type={type}
      required
      autoComplete="current-password"
      onChange={({ target }) => onChange(target.value)}
    >
      <button
        type="button"
        className="show-password"
        onClick={() => setType(visible ? "password" : "text")}
        aria-pressed={visible}
        aria-controls="password"
      >
        {visible ? "Скрыть" : "Показать"}
      </button>
    </TextField>
  );
}
