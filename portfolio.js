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

// Launch from the end line. Distances are in meters, time in seconds.
// Return the first impact with the net or floor, plus the path up to it.
function simulate(speed, angle) {
  const g = 9.81, h = 2.5, radians = angle * Math.PI / 180;
  const vx = speed * Math.cos(radians), vy = speed * Math.sin(radians);
  const height = x => h + vy * x / vx - g / 2 * (x / vx) ** 2;
  const landing = vx * (vy + Math.sqrt(vy ** 2 + 2 * g * h)) / g;
  const blocked = landing >= 9 && height(9) <= 2.43;
  const end = blocked ? 9 : landing;
  const result = blocked ? 'Hit the net' : landing < 9 ? 'Short' : landing <= 18 ? 'In bounds' : 'Long';
  return {height, end, result};
}

const angle = document.querySelector('#angle');
const speed = document.querySelector('#speed');
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
function updateFlight() {
  document.querySelector('#degrees').textContent = angle.value + '°';
  document.querySelector('#velocity').textContent = speed.value + ' m/s';
  const {height, end, result} = simulate(Number(speed.value), Number(angle.value));
  document.querySelector('#outcome').textContent = result + ' · ' + end.toFixed(1) + ' m from serve';
  const scale = Math.min(44, 860 / Math.max(18, end), 258 / (height(end/2) + 1.3));
  const X = x => 52 + x * scale;
  const Y = y => 309 - y * scale;
  function line(x1,y1,x2,y2,color,width) {
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.beginPath();
    ctx.moveTo(X(x1),Y(y1));
    ctx.lineTo(X(x2),Y(y2));
    ctx.stroke();
  }
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#184737';
  ctx.fillRect(X(9),Y(0),9*scale,9);
  line(0,0,18,0,'#a6c3aa',4);
  line(9,0,9,2.43,'#f0eddb',6);
  ctx.font='29px sans-serif';
  ctx.textAlign='center';
  ctx.fillStyle='#c4d8c9';
  for (const x of [0,9,18]) {
    line(x,0,x,-.18,'#a6c3aa',4);
    ctx.fillText(x+' m',X(x),363);
  }
  ctx.beginPath();
  for (let i=0; i<=160; i++) {
    const x=end*i/160;
    ctx.lineTo(X(x),Y(height(x)));
  }
  ctx.strokeStyle='#e1c78a';
  ctx.lineWidth=5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(X(end),Y(height(end)),11,0,2*Math.PI);
  ctx.fillStyle='#fff1bf';
  ctx.fill();
}
angle.addEventListener('input',updateFlight);
speed.addEventListener('input',updateFlight);
document.querySelector('#reset').addEventListener('click',() => {
  angle.value=angle.defaultValue;
  speed.value=speed.defaultValue;
  updateFlight();
});
updateFlight();
