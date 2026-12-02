import { shade } from '../utils/format.js';

// Векторные иллюстрации мебели вместо фото. Цвет задаётся пропсом — это используется
// в карточках, конфигураторе, планировщике и на главной (перекраска в реальном времени).
const WOOD = '#8A6A45';

function Shadow() {
  return <ellipse cx="120" cy="158" rx="92" ry="7" fill="#000" opacity=".13" />;
}

const ART = {
  sofa: (c, d, l, dd) => (
    <>
      <rect x="40" y="52" width="160" height="56" rx="14" fill={d} />
      <rect x="22" y="74" width="34" height="64" rx="14" fill={c} />
      <rect x="184" y="74" width="34" height="64" rx="14" fill={c} />
      <rect x="48" y="92" width="144" height="40" rx="12" fill={l} />
      <path d="M120 94v38" stroke={d} strokeWidth="2" />
      <rect x="50" y="62" width="64" height="32" rx="10" fill={c} />
      <rect x="126" y="62" width="64" height="32" rx="10" fill={c} />
      <rect x="34" y="138" width="8" height="14" rx="3" fill={WOOD} />
      <rect x="198" y="138" width="8" height="14" rx="3" fill={WOOD} />
    </>
  ),
  armchair: (c, d, l) => (
    <>
      <rect x="68" y="34" width="104" height="72" rx="22" fill={d} />
      <rect x="48" y="78" width="30" height="62" rx="13" fill={c} />
      <rect x="162" y="78" width="30" height="62" rx="13" fill={c} />
      <rect x="66" y="94" width="108" height="38" rx="12" fill={l} />
      <rect x="82" y="46" width="76" height="44" rx="14" fill={c} />
      <rect x="62" y="138" width="7" height="14" rx="3" fill={WOOD} />
      <rect x="171" y="138" width="7" height="14" rx="3" fill={WOOD} />
    </>
  ),
  chair: (c, d, l) => (
    <>
      <rect x="82" y="22" width="76" height="14" rx="5" fill={c} />
      <rect x="86" y="36" width="6" height="58" fill={d} />
      <rect x="148" y="36" width="6" height="58" fill={d} />
      <rect x="100" y="40" width="40" height="8" rx="3" fill={l} />
      <rect x="100" y="56" width="40" height="8" rx="3" fill={l} />
      <rect x="72" y="92" width="96" height="14" rx="6" fill={c} />
      <rect x="78" y="106" width="8" height="46" rx="3" fill={d} />
      <rect x="154" y="106" width="8" height="46" rx="3" fill={d} />
      <rect x="96" y="106" width="6" height="42" rx="3" fill={d} opacity=".7" />
      <rect x="138" y="106" width="6" height="42" rx="3" fill={d} opacity=".7" />
    </>
  ),
  dining: (c, d, l) => (
    <>
      <rect x="26" y="66" width="188" height="14" rx="4" fill={c} />
      <rect x="26" y="76" width="188" height="4" fill={d} />
      <rect x="44" y="80" width="10" height="72" rx="3" fill={d} />
      <rect x="186" y="80" width="10" height="72" rx="3" fill={d} />
      <rect x="64" y="80" width="8" height="66" rx="3" fill={d} opacity=".6" />
      <rect x="168" y="80" width="8" height="66" rx="3" fill={d} opacity=".6" />
      <rect x="56" y="82" width="128" height="8" fill={l} opacity=".5" />
      <circle cx="96" cy="58" r="8" fill={l} opacity=".8" /><rect x="90" y="62" width="12" height="5" fill={d} />
    </>
  ),
  coffee: (c, d, l) => (
    <>
      <ellipse cx="120" cy="98" rx="68" ry="15" fill={d} />
      <ellipse cx="120" cy="94" rx="68" ry="15" fill={c} />
      <ellipse cx="120" cy="130" rx="52" ry="10" fill={d} opacity=".8" />
      <ellipse cx="120" cy="127" rx="52" ry="10" fill={l} />
      <rect x="70" y="100" width="5" height="48" fill={d} />
      <rect x="165" y="100" width="5" height="48" fill={d} />
      <rect x="104" y="110" width="5" height="40" fill={d} opacity=".7" />
      <rect x="131" y="110" width="5" height="40" fill={d} opacity=".7" />
    </>
  ),
  desk: (c, d, l) => (
    <>
      <rect x="22" y="56" width="196" height="12" rx="3" fill={c} />
      <rect x="22" y="64" width="196" height="4" fill={d} />
      <rect x="150" y="68" width="56" height="62" rx="3" fill={l} />
      <rect x="156" y="76" width="44" height="22" rx="2" fill={c} />
      <rect x="156" y="102" width="44" height="22" rx="2" fill={c} />
      <rect x="172" y="84" width="12" height="3" rx="1.500" fill={d} /><rect x="172" y="110" width="12" height="3" rx="1.500" fill={d} />
      <rect x="32" y="68" width="6" height="84" fill="#3a3f45" /><rect x="86" y="68" width="6" height="84" fill="#3a3f45" />
      <rect x="32" y="96" width="60" height="4" fill="#3a3f45" />
      <rect x="62" y="26" width="52" height="30" rx="3" fill="#2d3238" /><rect x="66" y="30" width="44" height="22" fill="#6f8ea0" opacity=".7" />
    </>
  ),
  wardrobe: (c, d, l) => (
    <>
      <rect x="62" y="14" width="116" height="134" rx="4" fill={d} />
      <rect x="66" y="18" width="53" height="126" rx="2" fill={c} />
      <rect x="121" y="18" width="53" height="126" rx="2" fill="#c9dde3" opacity=".9" />
      <path d="M130 30l20-6M130 60l30-10M132 100l36-14" stroke="#fff" strokeWidth="3" opacity=".5" />
      <rect x="110" y="72" width="3" height="22" rx="1.500" fill={d} /><rect x="127" y="72" width="3" height="22" rx="1.500" fill={d} />
      <rect x="68" y="148" width="10" height="6" fill={WOOD} /><rect x="162" y="148" width="10" height="6" fill={WOOD} />
      <rect x="66" y="18" width="53" height="6" fill={l} opacity=".5" />
    </>
  ),
  shelf: (c, d, l) => (
    <>
      <rect x="48" y="30" width="144" height="122" rx="3" fill={d} />
      <rect x="54" y="36" width="44" height="52" fill={l} opacity=".35" /><rect x="102" y="36" width="44" height="52" fill={l} opacity=".35" /><rect x="150" y="36" width="36" height="52" fill={l} opacity=".35" />
      <rect x="54" y="94" width="44" height="52" fill={l} opacity=".35" /><rect x="102" y="94" width="44" height="52" fill={l} opacity=".35" /><rect x="150" y="94" width="36" height="52" fill={l} opacity=".35" />
      <rect x="48" y="88" width="144" height="6" fill={c} />
      <rect x="60" y="62" width="8" height="26" fill="#b9674a" /><rect x="70" y="66" width="8" height="22" fill="#3f6b82" /><rect x="80" y="60" width="8" height="28" fill="#8fa58b" />
      <circle cx="124" cy="76" r="10" fill="#e8dfcc" /><rect x="116" y="124" width="16" height="22" rx="3" fill="#d2bfa0" />
      <rect x="156" y="120" width="24" height="26" fill="#b9674a" opacity=".85" />
    </>
  ),
  dresser: (c, d, l) => (
    <>
      <rect x="38" y="56" width="164" height="82" rx="5" fill={c} />
      <rect x="38" y="56" width="164" height="7" rx="3" fill={l} />
      {[0, 1].map((r) => [0, 1].map((k) => (
        <g key={`${r}${k}`}>
          <rect x={46 + k * 78} y={68 + r * 33} width="72" height="28" rx="3" fill={d} opacity=".22" />
          <rect x={72 + k * 78} y={79 + r * 33} width="20" height="4" rx="2" fill={d} />
        </g>
      )))}
      <rect x="50" y="138" width="8" height="14" fill={WOOD} /><rect x="182" y="138" width="8" height="14" fill={WOOD} />
    </>
  ),
  tvstand: (c, d, l) => (
    <>
      <rect x="54" y="30" width="132" height="62" rx="4" fill="#23282d" /><rect x="58" y="34" width="124" height="54" fill="#4a6c7c" opacity=".55" />
      <rect x="112" y="92" width="16" height="8" fill="#23282d" />
      <rect x="18" y="100" width="204" height="42" rx="5" fill={c} />
      <rect x="18" y="100" width="204" height="6" rx="3" fill={l} />
      <rect x="26" y="110" width="58" height="26" rx="2" fill={d} opacity=".28" /><rect x="156" y="110" width="58" height="26" rx="2" fill={d} opacity=".28" />
      <rect x="92" y="110" width="56" height="26" rx="2" fill={d} opacity=".5" />
      <rect x="32" y="142" width="7" height="10" fill={WOOD} /><rect x="201" y="142" width="7" height="10" fill={WOOD} />
    </>
  ),
  bed: (c, d, l) => (
    <>
      <rect x="34" y="28" width="172" height="76" rx="12" fill={c} />
      <rect x="44" y="38" width="152" height="60" rx="8" fill={d} opacity=".25" />
      <rect x="26" y="98" width="188" height="34" rx="6" fill={d} />
      <rect x="30" y="86" width="180" height="26" rx="8" fill="#f4efe6" />
      <rect x="44" y="76" width="64" height="20" rx="9" fill="#fff" /><rect x="132" y="76" width="64" height="20" rx="9" fill="#fff" />
      <rect x="30" y="100" width="180" height="22" rx="4" fill={l} opacity=".8" />
      <rect x="28" y="132" width="10" height="20" fill={WOOD} /><rect x="202" y="132" width="10" height="20" fill={WOOD} />
    </>
  ),
  nightstand: (c, d, l) => (
    <>
      <rect x="70" y="64" width="100" height="78" rx="4" fill={c} />
      <rect x="70" y="64" width="100" height="6" rx="3" fill={l} />
      <rect x="78" y="76" width="84" height="28" rx="3" fill={d} opacity=".25" /><rect x="108" y="87" width="24" height="4" rx="2" fill={d} />
      <rect x="78" y="110" width="84" height="26" rx="2" fill={d} opacity=".5" />
      <rect x="76" y="142" width="7" height="12" fill={WOOD} /><rect x="157" y="142" width="7" height="12" fill={WOOD} />
      <path d="M106 64v-14a14 14 0 0 1 28 0v14z" fill="#f2e6c9" /><rect x="118" y="64" width="4" height="0" />
    </>
  ),
  lamp: (c, d, l) => (
    <>
      <ellipse cx="120" cy="150" rx="30" ry="6" fill={WOOD} />
      <rect x="117" y="52" width="6" height="98" fill={WOOD} />
      <path d="M84 56 96 14h48l12 42z" fill={c} /><path d="M84 56 96 14h24v42z" fill={l} opacity=".55" />
      <ellipse cx="120" cy="56" rx="36" ry="6" fill={d} opacity=".6" />
      <circle cx="120" cy="70" r="30" fill="#ffd98a" opacity=".16" />
    </>
  ),
  rug: (c, d, l) => (
    <>
      <path d="M44 100h152l30 46H14z" fill={c} />
      <path d="M44 100h152l30 46H14z" fill="none" stroke={d} strokeWidth="3" />
      <path d="M52 110h136l22 28H30z" fill="none" stroke={l} strokeWidth="3" />
      <path d="M60 120h120l14 10H46z" fill={d} opacity=".35" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${20 + i * 28} 146l-3 8M${40 + i * 24} 100l1 -2`} stroke={d} strokeWidth="1.500" />)}
    </>
  ),
  mirror: (c, d, l) => (
    <>
      <path d="M84 150V54a36 36 0 0 1 72 0v96z" fill={c} />
      <path d="M92 144V56a28 28 0 0 1 56 0v88z" fill="#cfe2e8" />
      <path d="M100 130l24-54M114 134l30-62" stroke="#fff" strokeWidth="5" opacity=".6" />
      <path d="M92 144V56a28 28 0 0 1 28-28v116z" fill={l} opacity=".18" />
      <rect x="82" y="148" width="76" height="6" rx="3" fill={d} />
    </>
  ),
};

export default function FurnitureArt({ type = 'sofa', color = '#8FA58B', stretch = 1, className = '', title }) {
  const draw = ART[type] || ART.sofa;
  const c = color;
  const d = shade(color, -0.2);
  const l = shade(color, 0.2);
  const dd = shade(color, -0.4);
  const s = Math.max(0.6, Math.min(1.35, stretch));
  return (
    <svg className={`art ${className}`.trim()} viewBox="0 0 240 180" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : 'true'} focusable="false">
      <Shadow />
      <g transform={`translate(120 0) scale(${s} 1) translate(-120 0)`}>{draw(c, d, l, dd)}</g>
    </svg>
  );
}
