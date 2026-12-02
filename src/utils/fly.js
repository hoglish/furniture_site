// Анимация «полёта» товара в корзину (Web Animations API). Не ломает работу, если анимации недоступны.
export function flyToCart(fromEl, color = '#1F4D3A') {
  try {
    const target = document.querySelector('[data-cart-btn]');
    if (!fromEl || !target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = fromEl.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const dot = document.createElement('div');
    dot.className = 'fly-dot';
    dot.style.cssText = `left:${a.left + a.width / 2 - 14}px;top:${a.top + a.height / 2 - 14}px;background:${color}`;
    document.body.appendChild(dot);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = dot.animate(
      [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 60}px) scale(.8)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(.25)`, opacity: 0.4 }],
      { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' },
    );
    anim.onfinish = () => { dot.remove(); target.classList.remove('is-bump'); void target.offsetWidth; target.classList.add('is-bump'); };
  } catch { /* декоративный эффект */ }
}
