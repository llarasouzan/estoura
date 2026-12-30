// Regras do cartão, sem DOM: brindes, recado do link e relógio.
export const YEAR = 2027;
export const MAX_NOTE = 90;
export const DEFAULT_NOTE = 'Que a gente se arrume, ria alto e brinde juntas muito mais vezes.';

/** Um brinde por amiga, da esquerda para a direita. x e y apontam o rosto na foto (0 a 1). */
export const TOASTS = [
  { name: 'Luiza', x: 0.19, y: 0.285, text: 'às risadas que fazem a barriga doer.' },
  { name: 'Lara', x: 0.4, y: 0.35, text: 'à coragem de dizer sim para o que dá frio na barriga.' },
  { name: 'Ana', x: 0.56, y: 0.35, text: 'à paz na cabeça e ao dinheiro na conta.' },
  { name: 'Aline', x: 0.75, y: 0.285, text: 'à próxima foto, com nós quatro juntas de novo.' },
];

export const NAMES = new Intl.ListFormat('pt-BR').format(TOASTS.map((t) => t.name));

/** Deslocamento (em %) que centraliza o rosto sem mostrar borda vazia. */
export function focus({ x, y }, zoom) {
  const shift = (p, at) => Math.min(0, Math.max(1 - zoom, at - p * zoom)) * 100;
  return { left: shift(x, 0.5), top: shift(y, 0.42) };
}

export const cleanNote = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_NOTE);
export const encodeNote = (s) => `recado=${encodeURIComponent(cleanNote(s))}`;
export function decodeNote(hash) {
  const m = /^#recado=(.*)$/.exec(hash ?? '');
  if (!m) return '';
  try { return cleanNote(decodeURIComponent(m[1])); } catch { return ''; }
}

export const midnight = () => new Date(YEAR, 0, 1).getTime();
export function clockText(ms) {
  if (ms <= 0) return `Já é ${YEAR}!`;
  const s = Math.ceil(ms / 1000);
  const days = Math.floor(s / 86400);
  const hms = [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':');
  return `${days ? `${days} ${days === 1 ? 'dia' : 'dias'} e ` : ''}${hms} para ${YEAR}`;
}
