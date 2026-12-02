export default function ColorSwatches({ colors, value, onChange, label = 'Цвет' }) {
  return (
    <div className="swatches" role="group" aria-label={label}>
      {colors.map((c) => (
        <button key={c.hex} type="button" className={`swatch ${value === c.hex ? 'is-active' : ''}`} style={{ '--c': c.hex }} onClick={() => onChange(c.hex)} aria-pressed={value === c.hex} aria-label={c.name} title={c.name} />
      ))}
    </div>
  );
}
