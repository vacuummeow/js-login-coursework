import type { InputHTMLAttributes, ReactNode } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  invalid?: boolean;
  children?: ReactNode;
};

export default function TextField(props: FieldProps) {
  const { label, children, invalid, ...input } = props;

  return (
    <div className={children ? "password-group" : "field"}>
      <label className="field-label" htmlFor={input.id}>
        {label}
      </label>
      <input
        className="textbox"
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? "message" : undefined}
        {...input}
      />
      {children}
    </div>
  );
}
