import { DEFAULT_NOTE, NAMES, TOASTS, YEAR, cleanNote, clockText, decodeNote, encodeNote, focus, midnight } from './brinde.js';
import { Bubbles, FORM_SECONDS } from './bubbles.js';
import { Party } from './party.js';
import { Sound } from './sound.js';
import { storyBlob } from './story.js';

const $ = (id) => document.getElementById(id);
const { body } = document;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sound = new Sound();
const party = new Party($('party'));
const photo = $('photo');
const ZOOM = 2.3;

let act = 'bottle';
let bubbles = null;
let pressure = 0;
let holding = false;
let poppedAt = 0;
let mouth = { x: 0, y: 0 };
let done = new Set();
let lastFizz = 0;
let timers = [];
let note = decodeNote(location.hash) || DEFAULT_NOTE;

const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function setAct(next) { act = next; body.dataset.act = next; }
function say(text) {
  $('toast').querySelector('.toast-body').textContent = text;
  bootstrap.Toast.getOrCreateInstance($('toast'), { delay: 3200 }).show();
}

// A garrafa
function shake(amount) {
  if (act !== 'bottle') return;
  sound.unlock();
  pressure = Math.min(1, pressure + amount);
  if (pressure >= 1) pop();
}

async function pop() {
  if (act !== 'bottle') return;
  holding = false;
  setAct('forming');
  const box = $('bottle').getBoundingClientRect();
  mouth = { x: box.left + box.width / 2, y: box.top + box.height * 0.1 };
  $('bottle').style.transform = '';
  $('bottle').classList.add('popped');
  sound.pop();
  party.burst(mouth.x, mouth.y, calm ? 0 : 34);
  await photo.decode().catch(() => {});
  if (!calm) {
    try { bubbles ??= new Bubbles($('bubbles'), photo); } catch (e) { console.warn(e.message); }
  }
  const animate = bubbles && !calm;
  $('bubbles').style.opacity = 1;
  poppedAt = performance.now();
  later(showPhoto, animate ? FORM_SECONDS * 1000 : 900);
}

function showPhoto() {
  setAct('photo');
  $('actPhoto').classList.add('shown');
  $('actPhoto').removeAttribute('aria-hidden');
  $('actPhoto').inert = false;
  $('bubbles').style.opacity = 0;
  later(() => { poppedAt = 0; bubbles?.clear(); }, 800);
  $('title').focus({ preventScroll: true });
  sound.tune();
}

// Os brindes
$('flutes').innerHTML = TOASTS.map(({ name }, i) => `
  <button class="flute" type="button" data-i="${i}" aria-label="Brindar à ${name}">
    <svg viewBox="0 0 60 170" aria-hidden="true">
      <path class="wine" d="M13 34h34l-3 46q-2 21-14 21T16 80z" fill="#f6c453"/>
      <path d="M10 6h40l-5 74q-2 24-15 24T15 80z" fill="#fff1da" fill-opacity=".16" stroke="#fff1da" stroke-width="2.500" stroke-linejoin="round"/>
      <path d="M18 16l3 56" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
      <path d="M30 104v54M12 162q18-7 36 0" fill="none" stroke="#fff1da" stroke-width="3" stroke-linecap="round"/>
    </svg>
    <span>${name}</span>
  </button>`).join('');

function look(at) {
  if (!at) { photo.style.transform = ''; return; }
  const { left, top } = focus(at, ZOOM);
  photo.style.transform = `translate(${left}%, ${top}%) scale(${ZOOM})`;
}

$('flutes').addEventListener('click', (e) => {
  const flute = e.target.closest('.flute');
  if (!flute || act !== 'photo') return;
  const i = Number(flute.dataset.i);
  sound.unlock();
  sound.clink(i);
  $('flutes').querySelectorAll('.now').forEach((f) => f.classList.remove('now'));
  void flute.offsetWidth;
  flute.classList.add('full', 'now');
  const box = flute.getBoundingClientRect();
  if (!calm) party.burst(box.left + box.width / 2, box.top, 12);
  look(TOASTS[i]);
  $('actPhoto').classList.add('toasting');
  $('title').textContent = `À ${TOASTS[i].name},`;
  done.add(i);
  const left = TOASTS.length - done.size;
  $('text').textContent = TOASTS[i].text;
  if (!left) later(finale, 3400);
});

function finale() {
  if (act !== 'photo') return;
  setAct('end');
  look(null);
  $('actPhoto').classList.remove('toasting');
  $('title').textContent = `Feliz ${YEAR}`;
  $('text').textContent = note;
  $('note').value = note;
  $('names').hidden = false;
  $('names').textContent = NAMES;
  $('flutes').hidden = true;
  $('share').hidden = false;
  TOASTS.forEach((_, i) => sound.clink(i));
  party.rain = calm ? 0 : 6;
  if (!calm) for (const x of [0.04, 0.5, 0.96]) party.burst(innerWidth * x, innerHeight * 0.12, 32);
}

function restart() {
  timers.forEach(clearTimeout);
  timers = [];
  done = new Set();
  pressure = 0;
  poppedAt = 0;
  party.rain = 0;
  look(null);
  $('actPhoto').classList.remove('shown', 'toasting');
  $('actPhoto').setAttribute('aria-hidden', 'true');
  $('actPhoto').inert = true;
  $('title').textContent = 'Um brinde a cada uma';
  $('text').textContent = 'Toque nas taças.';
  $('flutes').hidden = false;
  $('flutes').querySelectorAll('.flute').forEach((f) => f.classList.remove('full', 'now'));
  $('share').hidden = true;
  $('names').hidden = true;
  $('bottle').classList.remove('popped');
  setAct('bottle');
  $('btnHold').focus({ preventScroll: true });
}

// Controles
const hold = $('btnHold');
const release = () => { holding = false; };
hold.addEventListener('pointerdown', () => { holding = true; shake(0.12); });
hold.addEventListener('contextmenu', (e) => e.preventDefault());
hold.addEventListener('keydown', (e) => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  if (!e.repeat) shake(0.12);
  holding = act === 'bottle';
});
hold.addEventListener('keyup', release);
hold.addEventListener('blur', release);
// Leitores de tela disparam só o clique, sem pressionar.
hold.addEventListener('click', (e) => { if (e.detail === 0) shake(0.34); });
addEventListener('pointerup', release);
addEventListener('pointercancel', release);

let dragY = null;
$('bottle').addEventListener('pointerdown', (e) => { dragY = e.clientY; $('bottle').setPointerCapture(e.pointerId); shake(0.06); });
$('bottle').addEventListener('pointermove', (e) => {
  if (dragY === null) return;
  shake(Math.min(0.05, Math.abs(e.clientY - dragY) / 1400));
  dragY = e.clientY;
});
for (const type of ['pointerup', 'pointercancel']) $('bottle').addEventListener(type, () => { dragY = null; });

$('btnSound').addEventListener('click', () => {
  const on = sound.toggle();
  $('btnSound').setAttribute('aria-pressed', on);
  $('btnSound').firstElementChild.className = `bi bi-volume-${on ? 'up' : 'mute'}`;
});
$('note').addEventListener('input', () => {
  note = cleanNote($('note').value) || DEFAULT_NOTE;
  $('text').textContent = note;
});
$('share').addEventListener('submit', async (e) => {
  e.preventDefault();
  const base = location.href.split('#')[0];
  const url = note === DEFAULT_NOTE ? base : `${base}#${encodeNote(note)}`;
  try {
    await navigator.clipboard.writeText(url);
    say('Link copiado. É só colar no grupo!');
  } catch {
    prompt('Copie o link:', url);
  }
});
$('btnStory').addEventListener('click', async () => {
  try {
    const file = new File([await storyBlob(photo, note)], `feliz-${YEAR}.jpg`, { type: 'image/jpeg' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    say('Imagem salva nos downloads.');
  } catch (err) {
    if (err.name !== 'AbortError') say('Não deu para criar a imagem. Tente de novo.');
  }
});
$('btnAgain').addEventListener('click', restart);

// Relógio: se a garrafa ainda estiver fechada à meia-noite, ela estoura sozinha.
let wasBefore = Date.now() < midnight();
function tick() {
  const ms = midnight() - Date.now();
  $('clock').textContent = clockText(ms);
  if (wasBefore && ms <= 0) { wasBefore = false; pop(); }
}
tick();
setInterval(tick, 1000);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (act === 'bottle') {
    if (holding) {
      shake(dt * 0.55);
      if (now - lastFizz > 110) { lastFizz = now; sound.fizz(); }
    } else pressure = Math.max(0, pressure - dt * 0.08);
    hold.style.setProperty('--p', `${(pressure * 100).toFixed(1)}%`);
    if (act === 'bottle') {
      const amp = calm ? 0 : pressure * 2.4;
      $('bottle').style.transform = `translateX(calc(-50% + ${(Math.sin(now / 21) * amp * 2).toFixed(2)}px)) rotate(${(Math.sin(now / 27) * amp).toFixed(2)}deg)`;
    }
    $('hint').textContent = pressure > 0.7 ? 'Vai estourar!' : pressure > 0.3 ? 'Mais um pouquinho…' : 'Meninas, tem surpresa na garrafa.';
  }
  party.step(calm ? 0 : dt, 1 + pressure * 5);
  if (poppedAt && bubbles && !calm) {
    // O alvo é medido a cada quadro, para acompanhar giro de tela.
    if (act === 'forming') bubbles.rect = $('window').getBoundingClientRect();
    bubbles.draw((now - poppedAt) / 1000, mouth, bubbles.rect);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
