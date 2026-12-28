// One soft light follows a mouse. No animation loop while the pointer is still.
const glow = document.querySelector('.glow');
const follow = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let lightFrame;
window.addEventListener('pointermove', event => {
  if (!follow.matches || event.pointerType === 'touch') return;
  const {clientX, clientY} = event;
  cancelAnimationFrame(lightFrame);
  lightFrame = requestAnimationFrame(() => {
    glow.style.transform = 'translate3d(' + clientX + 'px,' + clientY + 'px,0) translate(-50%,-50%)';
  });
});

// Keep the section marker in sync with both scrolling and keyboard navigation.
const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));
function markSection() {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
  let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .27);
  if (atBottom) current = sections.length - 1;
  links.forEach((link, i) => {
    if (i === Math.max(0, current)) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, {passive:true});
window.addEventListener('resize', markSection);
document.querySelectorAll('details').forEach(item => item.addEventListener('toggle', markSection));
markSection();
