"use client";
import { useEffect, useRef } from "react";

/* ===== Hiệu ứng khi cuộn (thay GSAP + ScrollTrigger của bản gốc, không cần thư viện) ===== */
const EASE_OUT = "cubic-bezier(.165,.84,.44,1)"; // power3.out
const EASE_O2 = "cubic-bezier(.215,.61,.355,1)"; // power2.out
const EASE_I2 = "cubic-bezier(.55,.055,.675,.19)"; // power2.in
const EASE_IO3 = "cubic-bezier(.77,0,.175,1)"; // power3.inOut
const FX: Record<string, { from: Keyframe; to: Keyframe; ease?: string; dur?: number }> = {
  "fade-up": { from: { opacity: 0, transform: "translateY(60px)" }, to: { opacity: 1, transform: "none" } },
  "fade-down": { from: { opacity: 0, transform: "translateY(-50px)" }, to: { opacity: 1, transform: "none" } },
  left: { from: { opacity: 0, transform: "translateX(-90px)" }, to: { opacity: 1, transform: "none" } },
  right: { from: { opacity: 0, transform: "translateX(90px)" }, to: { opacity: 1, transform: "none" } },
  zoom: { from: { opacity: 0, transform: "scale(.82)" }, to: { opacity: 1, transform: "none" } },
  "zoom-out": { from: { opacity: 0, transform: "scale(1.18)" }, to: { opacity: 1, transform: "none" } },
  blur: { from: { opacity: 0, filter: "blur(14px)", transform: "translateY(24px)" }, to: { opacity: 1, filter: "blur(0)", transform: "none" } },
  pop: { from: { opacity: 0, transform: "scale(.3)" }, to: { opacity: 1, transform: "none" }, ease: "cubic-bezier(.175,.885,.32,1.275)" },
  "clip-left": { from: { clipPath: "inset(0% 100% 0% 0%)" }, to: { clipPath: "inset(0% 0% 0% 0%)" }, dur: 1.3 },
};
export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// Mọi thứ hook tạo ra đều được ghi vào "dọn" để huỷ sạch khi effect chạy lại (StrictMode của Next chạy effect 2 lần)
type Dispose = (() => void)[];

// "Viết chữ": quét mặt nạ từ trái sang phải (data-fx="write")
function prepareWrite(el: HTMLElement, delay: number, dur: number, dispose: Dispose) {
  el.setAttribute("data-writing", "");
  el.style.setProperty("--fx-wr", "-30%");
  let raf = 0;
  const clear = () => { cancelAnimationFrame(raf); el.removeAttribute("data-writing"); el.style.removeProperty("--fx-wr"); };
  dispose.push(clear);
  return () => {
    const start = performance.now() + delay * 1000;
    const total = (dur > 0 ? dur : 1.8) * 1000;
    const step = (now: number) => {
      if (now < start) { raf = requestAnimationFrame(step); return; }
      const t = Math.min(1, (now - start) / total);
      el.style.setProperty("--fx-wr", `${-30 + 145 * easeInOutQuad(t)}%`);
      if (t < 1) raf = requestAnimationFrame(step);
      else clear();
    };
    raf = requestAnimationFrame(step);
  };
}

function prepareAnim(el: Element, def: { from: Keyframe; to: Keyframe; ease?: string }, durMs: number, delayMs: number, dispose: Dispose) {
  const a = el.animate([def.from, def.to], { duration: durMs, delay: delayMs, easing: def.ease ?? EASE_OUT, fill: "both" });
  a.pause();
  a.onfinish = () => a.cancel(); // xong thì trả về trạng thái CSS tự nhiên
  dispose.push(() => a.cancel());
  return () => a.play();
}

function prepareFx(el: HTMLElement, name: string, delay: number, dur: number, dispose: Dispose) {
  const def = FX[name] ?? FX["fade-up"];
  return prepareAnim(el, def, (dur > 0 ? dur : def.dur ?? 1.05) * 1000, delay * 1000, dispose);
}

export function useFx(rootRef: React.RefObject<HTMLElement | null>, armed: boolean) {
  const flush = useRef<() => void>(() => {});
  const armedRef = useRef(armed);
  armedRef.current = armed;
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced() || typeof Element.prototype.animate !== "function") return;
    const dispose: Dispose = [];
    const plays = new Map<Element, () => void>();
    let raf = 0;
    // Kích hoạt theo vị trí cuộn giống ScrollTrigger "top 88%": phần tử chạm 88% chiều cao màn hình (hoặc đã cuộn qua) là chạy 1 lần
    const check = () => {
      raf = 0;
      if (!armedRef.current) return;
      const line = window.innerHeight * 0.88;
      plays.forEach((run, el) => {
        if (el.getBoundingClientRect().top < line) { plays.delete(el); run(); }
      });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(check); };
    const seen = new WeakSet<Element>();
    const scan = () => {
      root.querySelectorAll<HTMLElement>("[data-fx],[data-fx-stagger]").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        const delay = Number(el.getAttribute("data-fx-delay") || 0);
        const dur = Number(el.getAttribute("data-fx-dur") || 0);
        const stagger = el.getAttribute("data-fx-stagger");
        let run: () => void;
        if (stagger !== null) {
          const f = FX[stagger || "fade-up"] ?? FX["fade-up"];
          const runs = (Array.from(el.children) as HTMLElement[]).map((k, i) => prepareAnim(k, f, 900, i * 120, dispose));
          run = () => runs.forEach((r) => r());
        } else {
          const name = el.getAttribute("data-fx") || "fade-up";
          run = name === "write" || name === "type" ? prepareWrite(el, delay, dur, dispose) : prepareFx(el, name, delay, dur, dispose);
        }
        plays.set(el, run);
      });
      schedule();
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    flush.current = schedule;
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mo.disconnect();
      flush.current = () => {};
      dispose.forEach((d) => d()); // huỷ hết animation + mặt nạ đang giữ, trả phần tử về trạng thái bình thường
    };
  }, [rootRef]);
  useEffect(() => { if (armed) flush.current(); }, [armed]);
}