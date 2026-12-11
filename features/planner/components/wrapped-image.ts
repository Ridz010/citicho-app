/**
 * Draws the shareable Wrapped card as a 1080 × 1920 PNG (the story format of
 * WhatsApp status and Instagram). Plain canvas, so nothing leaves the device
 * and no screenshot library is needed. Every string arrives already worded.
 */

export interface WrappedCard {
  brand: string;
  kicker: string;
  range: string;
  headline: string;
  hoursLabel: string;
  hours: string;
  trend: string;
  /** Minutes per day, oldest first, and which index is the best day. */
  days: number[];
  bestIndex: number | null;
  stats: { value: string; label: string }[];
  personaLabel: string;
  persona: string;
  footer: string;
}

export const cardSize = { width: 1080, height: 1920 } as const;

const color = {
  yellow: "#dbe64c",
  ink: "#001f3f",
  paper: "#f6f7ed",
  green: "#74c365",
  deepGreen: "#00804c",
  lilac: "#d9d2f5",
  pink: "#f8c9d4",
};

const margin = 90;
const inner = cardSize.width - margin * 2;

interface Fonts {
  display: string;
  sans: string;
}

/** The families next/font registered, read from the page, with safe fallbacks. */
function pageFonts(): Fonts {
  const style = getComputedStyle(document.body);
  const display = style.getPropertyValue("--font-display").trim() || "Arial Black, sans-serif";
  const sans = style.getPropertyValue("--font-plus-jakarta-sans").trim() || "system-ui, sans-serif";
  return { display, sans };
}

function wrapLines(context: CanvasRenderingContext2D, text: string, width: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width <= width || !line) {
      line = next;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 1 && context.measureText(`${last}…`).width > width) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

/** Writes wrapped text from the top, returns the y below the last line. */
function writeBlock(
  context: CanvasRenderingContext2D,
  text: string,
  options: { x: number; y: number; width: number; font: string; size: number; lineHeight: number; color: string; maxLines: number },
) {
  context.font = options.font;
  context.fillStyle = options.color;
  context.textBaseline = "top";
  const lines = wrapLines(context, text, options.width, options.maxLines);
  lines.forEach((line, index) => context.fillText(line, options.x, options.y + index * options.size * options.lineHeight));
  return options.y + lines.length * options.size * options.lineHeight;
}

/** A sticker-style panel: offset ink shadow, ink border, rounded corners. */
function panel(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, fill: string, shadow = color.ink) {
  context.fillStyle = shadow;
  context.beginPath();
  context.roundRect(x + 14, y + 14, width, height, 36);
  context.fill();
  context.fillStyle = fill;
  context.strokeStyle = color.ink;
  context.lineWidth = 6;
  context.beginPath();
  context.roundRect(x, y, width, height, 36);
  context.fill();
  context.stroke();
}

function sparkle(context: CanvasRenderingContext2D, cx: number, cy: number, size: number, fill: string) {
  context.save();
  context.translate(cx, cy);
  context.beginPath();
  context.moveTo(0, -size);
  context.quadraticCurveTo(size * 0.12, -size * 0.12, size, 0);
  context.quadraticCurveTo(size * 0.12, size * 0.12, 0, size);
  context.quadraticCurveTo(-size * 0.12, size * 0.12, -size, 0);
  context.quadraticCurveTo(-size * 0.12, -size * 0.12, 0, -size);
  context.fillStyle = fill;
  context.strokeStyle = color.ink;
  context.lineWidth = 6;
  context.lineJoin = "round";
  context.fill();
  context.stroke();
  context.restore();
}

/** The CitiCho mark: a "C" of rounded cells with one tilted yellow cell. */
function logo(context: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  const cell = (cx: number, cy: number, fill: string, turn = 0) => {
    context.save();
    context.translate(x + (cx + 12) * scale, y + (cy + 12) * scale);
    context.rotate(turn);
    context.fillStyle = fill;
    context.beginPath();
    context.roundRect(-12 * scale, -12 * scale, 24 * scale, 24 * scale, 8 * scale);
    context.fill();
    context.restore();
  };
  [
    [16, 24],
    [48, 24],
    [16, 56],
    [16, 88],
    [48, 88],
    [80, 88],
  ].forEach(([cx, cy]) => cell(cx, cy, color.deepGreen));
  cell(84, 22, color.paper, -0.21);
}

export function drawWrappedCard(context: CanvasRenderingContext2D, card: WrappedCard, fonts: Fonts) {
  const { width, height } = cardSize;
  const display = (size: number) => `400 ${size}px ${fonts.display}`;
  const sans = (size: number, weight = 700) => `${weight} ${size}px ${fonts.sans}`;

  // Paper and a few loose pencil loops, as on the landing page.
  context.fillStyle = color.yellow;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "rgba(0, 31, 63, 0.12)";
  context.lineWidth = 4;
  [
    [880, 260, 320, 240],
    [160, 1650, 360, 260],
  ].forEach(([cx, cy, rx, ry]) => {
    context.beginPath();
    context.ellipse(cx, cy, rx, ry, -0.3, 0, Math.PI * 2);
    context.stroke();
  });

  // Brand row.
  logo(context, margin - 16, 96, 0.9);
  context.font = display(60);
  context.fillStyle = color.ink;
  context.textBaseline = "middle";
  context.fillText(card.brand, margin + 110, 150);
  sparkle(context, width - 150, 150, 48, color.paper);

  // Kicker pill and range.
  let y = 280;
  context.font = sans(30, 800);
  const pillText = card.kicker.toUpperCase();
  const pillWidth = context.measureText(pillText).width + 56;
  context.lineWidth = 5;
  context.strokeStyle = color.ink;
  context.beginPath();
  context.roundRect(margin, y, pillWidth, 64, 32);
  context.stroke();
  context.textBaseline = "middle";
  context.fillStyle = color.ink;
  context.fillText(pillText, margin + 28, y + 33);
  y += 96;
  y = writeBlock(context, card.range, { x: margin, y, width: inner, font: sans(36, 600), size: 36, lineHeight: 1.3, color: color.ink, maxLines: 1 });
  y += 24;
  y = writeBlock(context, card.headline, { x: margin, y, width: inner, font: display(92), size: 92, lineHeight: 1.02, color: color.ink, maxLines: 2 });

  // Laid out from the bottom up, so the footer always fits; the hours panel
  // takes whatever height is left between the headline and the tiles.
  const gap = 48;
  const footerBaseline = height - 80;
  const personaHeight = 220;
  const personaTop = footerBaseline - 56 - personaHeight;
  const tileHeight = 220;
  const tilesTop = personaTop - gap - tileHeight;
  const hoursTop = y + gap;
  const hoursHeight = tilesTop - gap - hoursTop;

  // The hours panel with the day bars along its bottom.
  panel(context, margin, hoursTop, inner, hoursHeight, color.paper);
  let inside = hoursTop + 44;
  inside = writeBlock(context, card.hoursLabel, { x: margin + 48, y: inside, width: inner - 96, font: sans(34, 800), size: 34, lineHeight: 1.2, color: color.ink, maxLines: 1 });
  inside += 8;
  inside = writeBlock(context, card.hours, { x: margin + 48, y: inside, width: inner - 96, font: display(140), size: 140, lineHeight: 1, color: color.ink, maxLines: 1 });
  inside += 14;
  inside = writeBlock(context, card.trend, { x: margin + 48, y: inside, width: inner - 96, font: sans(32, 700), size: 32, lineHeight: 1.3, color: color.ink, maxLines: 2 });

  const barsBottom = hoursTop + hoursHeight - 44;
  const barsHeight = Math.max(60, Math.min(160, barsBottom - inside - 32));
  const barsWidth = inner - 96;
  const barGap = card.days.length > 7 ? 6 : 18;
  const barWidth = (barsWidth - barGap * (card.days.length - 1)) / Math.max(1, card.days.length);
  const peak = Math.max(60, ...card.days);
  card.days.forEach((minutes, index) => {
    const barHeight = Math.max(10, (minutes / peak) * barsHeight);
    const x = margin + 48 + index * (barWidth + barGap);
    context.beginPath();
    context.roundRect(x, barsBottom - barHeight, barWidth, barHeight, [10, 10, 4, 4]);
    context.lineWidth = 4;
    context.strokeStyle = color.ink;
    context.setLineDash(minutes > 0 ? [] : [8, 8]);
    if (minutes > 0) {
      context.fillStyle = index === card.bestIndex ? color.yellow : color.green;
      context.fill();
    }
    context.stroke();
    context.setLineDash([]);
  });

  // Three stat tiles.
  const tileGap = 30;
  const tileWidth = (inner - tileGap * 2) / 3;
  const tileFills = [color.green, color.lilac, color.pink];
  card.stats.slice(0, 3).forEach((stat, index) => {
    const x = margin + index * (tileWidth + tileGap);
    panel(context, x, tilesTop, tileWidth, tileHeight, tileFills[index]);
    writeBlock(context, stat.value, { x: x + 32, y: tilesTop + 30, width: tileWidth - 64, font: display(88), size: 88, lineHeight: 1, color: color.ink, maxLines: 1 });
    writeBlock(context, stat.label, { x: x + 32, y: tilesTop + 136, width: tileWidth - 64, font: sans(28, 800), size: 28, lineHeight: 1.2, color: color.ink, maxLines: 2 });
  });

  // Persona: the one dark block, like the closing card of the landing page.
  panel(context, margin, personaTop, inner, personaHeight, color.ink, color.paper);
  writeBlock(context, card.personaLabel.toUpperCase(), { x: margin + 48, y: personaTop + 44, width: inner - 96, font: sans(30, 800), size: 30, lineHeight: 1.2, color: color.yellow, maxLines: 1 });
  writeBlock(context, card.persona, { x: margin + 48, y: personaTop + 96, width: inner - 150, font: display(80), size: 80, lineHeight: 1.05, color: color.paper, maxLines: 1 });
  sparkle(context, margin + inner - 60, personaTop + 40, 40, color.green);

  // Footer.
  context.textBaseline = "alphabetic";
  context.font = sans(32, 800);
  context.fillStyle = color.ink;
  context.fillText(card.footer, margin, footerBaseline);
}

/** Renders the card once fonts are ready. Resolves to a PNG blob. */
export async function renderWrappedCard(card: WrappedCard): Promise<Blob> {
  const fonts = pageFonts();
  await Promise.all([document.fonts.load(`400 92px ${fonts.display}`), document.fonts.load(`800 32px ${fonts.sans}`)]).catch(() => undefined);
  const canvas = document.createElement("canvas");
  canvas.width = cardSize.width;
  canvas.height = cardSize.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas_unavailable");
  drawWrappedCard(context, card, fonts);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("canvas_empty"))), "image/png"),
  );
}
