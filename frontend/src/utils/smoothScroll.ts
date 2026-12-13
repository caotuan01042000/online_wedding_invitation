
type SmoothScrollOptions = {
  duration?: number;
  offset?: number;
  onComplete?: () => void;
};

export function smoothScrollTo(
  target: number | HTMLElement,
  options: SmoothScrollOptions = {}
) {
  const {
    duration = 25000,
    offset = 0,
    onComplete,
  } = options;

  const startY = window.scrollY;
  const startTime = performance.now();

  const getTargetY = () => {
    const targetY =
      typeof target === "number"
        ? target
        : target.getBoundingClientRect().top + window.scrollY;

    return Math.max(
      0,
      Math.min(
        targetY - offset,
        document.documentElement.scrollHeight - window.innerHeight
      )
    );
  };

  const endY = getTargetY();
  const distance = endY - startY;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, endY);
    onComplete?.();
    return () => {};
  }

  let animationId = 0;
  let cancelled = false;

  const cancel = () => {
    cancelled = true;
    cancelAnimationFrame(animationId);
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("touchstart", cancel);
    window.removeEventListener("keydown", handleKeydown);
  };

  const handleKeydown = (e: KeyboardEvent) => {
    if (
      ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]
        .includes(e.key)
    ) {
      cancel();
    }
  };

  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("touchstart", cancel, { passive: true });
  window.addEventListener("keydown", handleKeydown);

  const animate = (currentTime: number) => {
    if (cancelled) return;

    const progress = Math.min(
      (currentTime - startTime) / duration,
      1
    );

    window.scrollTo(0, startY + distance * progress);

    if (progress < 1) {
      animationId = requestAnimationFrame(animate);
    } else {
      cancel();
      onComplete?.();
    }
  };

  animationId = requestAnimationFrame(animate);

  return cancel;
}
