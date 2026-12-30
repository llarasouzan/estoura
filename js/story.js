// Imagem 1080 x 1920 para o story, montada no próprio aparelho.
import { NAMES, YEAR } from './brinde.js';

function wrap(g, text, max) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (g.measureText(next).width > max && lines.at(-1)) lines.push(word); else lines[lines.length - 1] = next;
  }
  return lines;
}

export async function storyBlob(img, note) {
  await Promise.all([document.fonts.load('italic 800 200px "Bodoni Moda"'), document.fonts.load('500 44px Figtree')]);
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1920;
  const g = c.getContext('2d');
  g.fillStyle = '#a80f2b';
  g.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 90; i++) {
    g.beginPath();
    g.arc(Math.random() * 1080, Math.random() * 1920, 3 + Math.random() ** 3 * 26, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,214,140,.14)';
    g.strokeStyle = 'rgba(255,236,200,.45)';
    g.lineWidth = 2;
    g.fill();
    g.stroke();
  }
  const w = 800;
  const h = (w * img.naturalHeight) / img.naturalWidth;
  g.save();
  g.translate(540, 130 + h / 2);
  g.rotate(-0.022);
  g.fillStyle = '#5f0717';
  g.fillRect(-w / 2 - 2, -h / 2 + 2, w + 40, h + 40);
  g.fillStyle = '#fff1da';
  g.fillRect(-w / 2 - 20, -h / 2 - 20, w + 40, h + 40);
  g.drawImage(img, -w / 2, -h / 2, w, h);
  g.restore();
  g.fillStyle = '#fff1da';
  g.textAlign = 'center';
  g.font = 'italic 800 168px "Bodoni Moda", Didot, serif';
  g.fillText(`Feliz ${YEAR}`, 540, 1500, 960);
  g.font = '700 46px Figtree, sans-serif';
  g.fillText(NAMES, 540, 1580, 960);
  g.font = '500 44px Figtree, sans-serif';
  // Termina antes da faixa de baixo, onde o Instagram põe os botões.
  // Estreita as linhas enquanto a quantidade não muda, para nenhuma palavra ficar sozinha.
  let max = 840;
  const count = wrap(g, note, max).length;
  while (max > 300 && wrap(g, note, max - 20).length === count) max -= 20;
  wrap(g, note, max).forEach((l, i) => g.fillText(l, 540, 1648 + i * 58));
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('sem imagem'))), 'image/jpeg', 0.92));
}
