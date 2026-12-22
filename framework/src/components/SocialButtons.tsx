import Button from "./Button";

type SocialButtonsProps = {
  onMax: () => void;
  onNotice: (text: string) => void;
  maxLocked: boolean;
};

export default function SocialButtons({
  onMax,
  onNotice,
  maxLocked,
}: SocialButtonsProps) {
  return (
    <div
      className="social-buttons"
      role="group"
      aria-label="Вход через другие сервисы"
    >
      <Button
        type="button"
        aria-disabled={maxLocked || undefined}
        onClick={onMax}
      >
        Войти через Max
      </Button>

      <Button
        type="button"
        disabled={maxLocked}
        onClick={() => onNotice("Вход через ВШЭ пока недоступен")}
      >
        Войти через ВШЭ
      </Button>
    </div>
  );
}
