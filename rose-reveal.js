import './rose-2/motion-orb.js';
const section = document.getElementById('roseShowcase') || document.getElementById('roseReveal');
const holder = document.getElementById('roseRevealCards');
if (section && holder) {
  const orbs = [];
  const palettes = [
    ['#cf4964','#f2b0ab','#95395a'],
    ['#5294d7','#a6d9ef','#5474ba'],
    ['#55c4c9','#81bfe8','#b4dcad'],
    ['#ff5722','#ffb066','#d76c3c'],
    ['#f28aa4','#f4c19a','#c693ee'],
    ['#b88a39','#f3d28d','#df9c58'],
    ['#8c64cb','#c6a5e9','#ae7fa8'],
  ];
  const svg = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">${path}</svg>`;
  for (let i = 0; i < palettes.length; i++) {
    const slot = i - Math.floor(palettes.length / 2);
    const card = document.createElement('div');
    card.className = `rose-variant${slot === 0 ? ' rose-variant--hero' : ''}`;
    for (const [key,value] of Object.entries({ tone:palettes[i][0], slot, order:Math.abs(slot), depth:Math.abs(slot) })) card.style.setProperty('--'+key,value);
    card.innerHTML = `<div class="rose-variant__head">Rose 2.0</div><div class="rose-variant__orb"></div><p class="rose-variant__copy">Ready to talk</p><div class="r2-mini-dock"><i>${svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 10v1a6 6 0 0 0 12 0v-1m-6 7v4"/>')}</i><i>${svg('<path d="m6 3 3 5-2 2a16 16 0 0 0 7 7l2-2 5 3v3C10 22 2 14 3 3Z"/>')}</i><i>${svg('<path d="M20 16a2 2 0 0 1-2 2H9l-5 3V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Z"/>')}</i></div>`;
    holder.append(card);
    orbs.push(new window.RoseMotionOrb(card.querySelector('.rose-variant__orb'), { colorMode:'multicolor', palette:palettes[i], state:'idle' }));
  }
  const observer = new IntersectionObserver(entries => section.classList.toggle('expanded', entries[0].isIntersecting), { threshold:0.2 });
  observer.observe(section);
  addEventListener('pagehide', () => { observer.disconnect(); orbs.forEach(orb => orb.destroy()); }, { once:true });
}
