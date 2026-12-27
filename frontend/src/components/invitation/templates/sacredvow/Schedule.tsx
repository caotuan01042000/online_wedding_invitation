import { ASSET, SafeImg } from "./parts";
import "./schedule.css";

// Nhánh olive: lá mọc dọc theo một đường cong.
const Sprig = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 60 34" aria-hidden>
    <path d="M2 30Q28 28 56 6" fill="none" stroke="currentColor" />
    {[[16, 22, -5], [20, 31, 8], [30, 16, -55], [36, 25, -8], [44, 9, -65], [49, 17, -20], [56, 6, -38]].map(([x, y, r]) => (
      <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="7" ry="2.6" transform={`rotate(${r} ${x} ${y})`} />
    ))}
  </svg>
);

export function Schedule({ items }: { items: { t: string; n: string }[] }) {
  return (
    <section className="sv-prog">
      <header data-fx="fade-up">
        <div className="sv-prog-crest" aria-hidden>
          <svg className="sv-prog-cross" viewBox="0 0 24 36"><path d="M9.5 0h5v9H24v5h-9.5v22h-5V14H0V9h9.5z" /></svg>
          <Sprig className="sv-laurel sv-flip" />
          <Sprig className="sv-laurel" />
        </div>
        <h2>Chương trình<br />tiệc cưới</h2>
      </header>
      <ol data-fx-stagger="fade-up">
        {items.map((s, i) => (
          <li key={`${s.t}-${i}`}>
            <time>{s.t}</time>
            <span>{s.n}</span>
            {i < items.length - 1 && <i aria-hidden><Sprig className="sv-twig" /></i>}
          </li>
        ))}
      </ol>
      <SafeImg className="sv-corner" src={`${ASSET}program-olive-corner.webp`} loading="lazy" />
      <SafeImg className="sv-corner sv-corner-r" src={`${ASSET}program-olive-corner.webp`} loading="lazy" />
    </section>
  );
}
