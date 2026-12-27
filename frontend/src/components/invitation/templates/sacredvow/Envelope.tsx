import type { AnimationEvent, ReactNode } from "react";
import { ASSET, Cross, SafeImg } from "./parts";

type Props = {
  stage: "closed" | "opening" | "leaving"; names: ReactNode; date: string; initials: string;
  onOpen: () => void; onRevealed: () => void; onDone: () => void;
};

const ended = (name: string, run: () => void) => (e: AnimationEvent) => {
  if (e.target === e.currentTarget && e.animationName === name) run();
};

export function Envelope({ stage, names, date, initials, onOpen, onRevealed, onDone }: Props) {
  const closed = stage === "closed";
  return (
    <div className={`sv-gate ${stage}`} onAnimationEnd={ended("sv-out", onDone)}>
      <p className="sv-script sv-hint">Trân trọng kính mời</p>
      <button type="button" className="sv-envelope" onClick={onOpen} disabled={!closed} aria-label="Mở thiệp cưới">
        <span className="sv-stage">
          <span className="sv-card" onAnimationEnd={ended("sv-card", onRevealed)}>
            <SafeImg className="sv-cardimg" src={`${ASSET}invitation-card.webp`} />
            <span className="sv-cardtext"><small>Lễ Thành Hôn</small><span className="sv-cardnames">{names}</span><small>{date}</small></span>
          </span>
          <span className="sv-body">
            <span className="sv-paper" />
            <SafeImg className="sv-envimg" src={`${ASSET}envelope.webp`} draggable={false} />
          </span>
          <span className="sv-seal">
            <i /><i />
            <Cross /><small>{initials}</small>
            <SafeImg className="sv-wax" src={`${ASSET}wax-seal.webp`} />
          </span>
        </span>
      </button>
      <p className="sv-hint" aria-live="polite">{closed ? "Chạm vào phong bì để mở" : "Đang mở thiệp…"}</p>
    </div>
  );
}