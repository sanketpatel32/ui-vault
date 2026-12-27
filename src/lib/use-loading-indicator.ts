import { useEffect, useRef, useState } from "react";

// Keep an already visible indicator on screen if a new request starts during the hold.
export function useLoadingIndicator(pending: boolean, delay: number, minimum: number) {
  const [visible, setVisible] = useState(false);
  const shownAt = useRef<number | null>(null);

  useEffect(() => {
    if (pending === (shownAt.current !== null)) return;
    const wait = pending ? delay : Math.max(0, minimum - (performance.now() - shownAt.current!));
    const timer = setTimeout(() => {
      shownAt.current = pending ? performance.now() : null;
      setVisible(pending);
    }, wait);
    return () => clearTimeout(timer);
  }, [pending, delay, minimum]);

  return visible;
}
