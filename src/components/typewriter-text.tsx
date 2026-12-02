import { useEffect, useState } from "react";

interface TypewriterTextProps {
  text: string;
  delay?: number;
  speed?: number;
  className?: string;
}

export function TypewriterText({ text, delay = 0, speed = 34, className }: TypewriterTextProps) {
  const [visibleLength, setVisibleLength] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timeoutId: number | undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisibleLength(text.length);
      return () => {
        cancelled = true;
      };
    }

    setVisibleLength(0);

    const reveal = (nextLength: number) => {
      if (cancelled) return;
      setVisibleLength(nextLength);
      if (nextLength < text.length) {
        timeoutId = window.setTimeout(() => reveal(nextLength + 1), speed);
      }
    };

    if (text.length > 0) {
      timeoutId = window.setTimeout(() => reveal(1), delay);
    }

    return () => {
      cancelled = true;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [delay, speed, text]);

  const isTyping = visibleLength < text.length;

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, visibleLength)}</span>
      {isTyping && (
        <span aria-hidden="true" className="typewriter-cursor">
          ▌
        </span>
      )}
    </span>
  );
}
