import { useEffect, useState, type JSX } from "react";

export type CountdownRenderProps = {
  minutes: string;
  seconds: string;
};

type CountdownProps = {
  duration: number;
  render?: (minutes: string, seconds: string) => JSX.Element;
  onEnd?: () => void;
};

export default function Countdown({ duration, render, onEnd }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    if (timeLeft <= 0) {
      onEnd?.();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) clearInterval(timer);
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, onEnd]);

  const minutes = Math.floor(timeLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (timeLeft % 60).toString().padStart(2, "0");
  const renderEl = render ? render(minutes, seconds) : undefined;

  return (
    renderEl ?? (
      <span>
        {minutes}:{seconds}
      </span>
    )
  );
}
