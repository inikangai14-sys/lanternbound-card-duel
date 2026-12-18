// animations.js — card feel: weighted deal, flip-in, snap on play, shake on a hit,
// and the win flourish. CSS keyframes live in table-styles.css; this staggers them.
export function animateDeal(cards) {
  cards.forEach((el, i) => {
    el.classList.remove('deal-in');
    el.style.animationDelay = `${i * 90}ms`;
    void el.offsetWidth; // restart the keyframe so every deal lands fresh
    el.classList.add('deal-in');
  });
}
export function animateSnap(element) {
  if (!element) return;
  element.classList.remove('snap-in');
  void element.offsetWidth;
  element.classList.add('snap-in');
}
export function animateShake(element) {
  if (!element) return;
  element.classList.remove('shake');
  void element.offsetWidth;
  element.classList.add('shake');
}
export function floatDamageText(anchor, text, colour = '#ffd76a') {
  if (!anchor) return;
  const rect = anchor.getBoundingClientRect();
  const tag = document.createElement('div');
  tag.textContent = text;
  tag.style.cssText = `position:fixed;left:${rect.left + rect.width / 2 - 40}px;top:${rect.top - 8}px;` +
    `width:80px;text-align:center;font:900 30px Verdana;color:${colour};text-shadow:0 2px 8px #000;` +
    'pointer-events:none;z-index:9;transition:all .9s ease-out';
  document.body.appendChild(tag);
  requestAnimationFrame(() => { tag.style.transform = 'translateY(-56px) scale(1.25)'; tag.style.opacity = '0'; });
  setTimeout(() => tag.remove(), 950);
}
export function launchWinFlourish(container) {
  if (!container) return;
  container.innerHTML = '';
  const colours = ['#ff6a2a', '#2e9bff', '#17c98a', '#9b6bff', '#f2b63c', '#fff6df'];
  for (let i = 0; i < 55; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colours[i % colours.length];
    piece.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
    piece.style.animationDelay = `${Math.random() * 0.7}s`;
    if (i % 3 === 0) piece.style.borderRadius = '50%';
    container.appendChild(piece);
  }
}
export function pulseIntentBanner() {
  const banner = document.getElementById('intent-banner');
  if (banner) animateSnap(banner);
}
