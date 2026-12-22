import { useEffect, useState } from "react";
import MatrixRain from "./MatrixRain";

const colors = ["розовый", "жёлтый", "голубой", "сиреневый", "зелёный"];

function Balloon({ color }: { color: string }) {
  const [popped, setPopped] = useState(false);

  useEffect(() => {
    if (!popped) return;
    const timer = setTimeout(() => setPopped(false), 2000);
    return () => clearTimeout(timer);
  }, [popped]);

  return (
    <button
      type="button"
      className="balloon"
      aria-label={`Лопнуть ${color} шарик`}
      disabled={popped}
      onClick={() => setPopped(true)}
    />
  );
}

export default function LoginBackground({ locked }: { locked: boolean }) {
  if (locked) return <MatrixRain />;

  return (
    <div className="login-background balloons">
      {colors.map((color) => (
        <Balloon key={color} color={color} />
      ))}
    </div>
  );
}
