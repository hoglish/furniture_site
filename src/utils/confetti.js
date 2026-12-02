// Конфетти после успешной заявки. Чистый DOM, удаляется сам; отключается при prefers-reduced-motion.
export function confetti(count = 90) {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#1F4D3A', '#B5532A', '#D2BFA0', '#8FA58B', '#3F6B82'];
    const box = document.createElement('div');
    box.className = 'confetti';
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = `${Math.random() * 0.4}s`;
      p.style.animationDuration = `${1.6 + Math.random() * 1.4}s`;
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3500);
  } catch { /* декоративный эффект */ }
}
