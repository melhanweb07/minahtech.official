import { useEffect, useRef } from "react";

export default function PondRipple() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = layer.current;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    if (!element) return;
    const rippleLayer = element;

    let lastMove = 0;
    function createRipple(event: PointerEvent, isClick: boolean) {
      if (reducedMotion.matches) return;

      const now = performance.now();
      const movementDelay = event.pointerType === "touch" ? 150 : 220;
      if (!isClick && now - lastMove < movementDelay) return;
      if (!isClick) lastMove = now;

      const ripple = document.createElement("span");
      ripple.className = [
        "pond-ripple",
        isClick ? "is-click" : "",
        event.pointerType === "touch" ? "is-touch" : "",
      ]
        .filter(Boolean)
        .join(" ");
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      ripple.addEventListener("animationend", (animationEvent) => {
        if (animationEvent.animationName === "pond-ripple-clear") {
          ripple.remove();
        }
      });
      rippleLayer.append(ripple);

      while (rippleLayer.childElementCount > 8) {
        rippleLayer.firstElementChild?.remove();
      }
    }

    function onPointerMove(event: PointerEvent) {
      createRipple(event, false);
    }
    function onPointerDown(event: PointerEvent) {
      createRipple(event, true);
    }
    function onMotionPreferenceChange() {
      if (reducedMotion.matches) rippleLayer.replaceChildren();
    }

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    reducedMotion.addEventListener("change", onMotionPreferenceChange);
    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerdown", onPointerDown);
      reducedMotion.removeEventListener("change", onMotionPreferenceChange);
    };
  }, []);

  return <div ref={layer} className="pond-ripple-layer" aria-hidden="true" />;
}
