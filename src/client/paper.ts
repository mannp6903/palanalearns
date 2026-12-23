// Finger tracing. The letter comes from the phone's own Gujarati font, so its shape is always right.
export const FONT = '"Noto Sans Gujarati", system-ui, sans-serif';
const MASK = 100; // small hidden copy of the letter, to measure how much is painted
export const PASS = 0.7;

interface Fit { size: number; x: number; y: number }
export function fitGlyph(ctx: CanvasRenderingContext2D, glyph: string, box: number): Fit {
  ctx.font = `700 100px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(glyph);
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const size = Math.min((box * 0.78) / w, (box * 0.78) / h) * 100, k = size / 100;
  return { size, x: (box - w * k) / 2 + m.actualBoundingBoxLeft * k, y: (box - h * k) / 2 + m.actualBoundingBoxAscent * k };
}
export function drawGlyph(ctx: CanvasRenderingContext2D, glyph: string, box: number, fill: string) {
  const f = fitGlyph(ctx, glyph, box);
  ctx.font = `700 ${f.size}px ${FONT}`; ctx.fillStyle = fill; ctx.fillText(glyph, f.x, f.y);
}
export function drawStrokes(ctx: CanvasRenderingContext2D, strokes: number[][], box: number, colour: string, width: number) {
  ctx.strokeStyle = colour; ctx.lineWidth = box * width; ctx.lineCap = ctx.lineJoin = 'round';
  for (const s of strokes) {
    ctx.beginPath(); ctx.moveTo((s[0] * box) / 100, (s[1] * box) / 100);
    for (let i = 2; i < s.length; i += 2) ctx.lineTo((s[i] * box) / 100, (s[i + 1] * box) / 100);
    if (s.length === 2) ctx.lineTo((s[0] * box) / 100 + 0.1, (s[1] * box) / 100);
    ctx.stroke();
  }
}
/** The child's paint, kept inside the letter. */
export function drawTraced(ctx: CanvasRenderingContext2D, glyph: string, strokes: number[][], box: number, colour: string) {
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(box);
  const x = c.getContext('2d')!;
  drawStrokes(x, strokes, box, colour, 0.17);
  x.globalCompositeOperation = 'destination-in';
  drawGlyph(x, glyph, box, '#000');
  ctx.drawImage(c, 0, 0);
}

export class Paper {
  strokes: number[][] = [];
  private mask: Uint8ClampedArray; private total = 0; private lifts = 0; private down = false; private open: boolean;
  private box: number; private ctx: CanvasRenderingContext2D; private glyph: string;
  constructor(private el: HTMLCanvasElement, private memory: boolean, private on: { lift: (covered: number, lifts: number) => void; paint: () => void }) {
    this.glyph = el.dataset.glyph!; this.open = !memory;
    const scale = Math.min(2, devicePixelRatio || 1);
    this.box = el.clientWidth; el.width = el.height = Math.round(this.box * scale);
    this.ctx = el.getContext('2d')!; this.ctx.scale(scale, scale);
    const m = document.createElement('canvas'); m.width = m.height = MASK;
    const x = m.getContext('2d', { willReadFrequently: true })!; drawGlyph(x, this.glyph, MASK, '#000');
    this.mask = x.getImageData(0, 0, MASK, MASK).data;
    for (let i = 3; i < this.mask.length; i += 4) if (this.mask[i] > 100) this.total++;
    el.onpointerdown = (e) => { this.down = true; el.setPointerCapture(e.pointerId); this.strokes.push([]); this.add(e); };
    el.onpointermove = (e) => { if (this.down) for (const p of e.getCoalescedEvents?.() ?? [e]) this.add(p); };
    el.onpointerup = el.onpointercancel = () => { if (!this.down) return; this.down = false; this.lifts++; this.on.lift(this.covered(), this.lifts); };
    this.draw();
  }
  private add(e: PointerEvent) {
    const r = this.el.getBoundingClientRect(), s = this.strokes.at(-1)!;
    const x = Math.round(((e.clientX - r.left) / r.width) * 100), y = Math.round(((e.clientY - r.top) / r.height) * 100);
    if (s.length && Math.abs(s.at(-2)! - x) + Math.abs(s.at(-1)! - y) < 2) return;
    s.push(x, y); this.draw(); this.on.paint();
  }
  covered(): number {
    const c = document.createElement('canvas'); c.width = c.height = MASK;
    const x = c.getContext('2d', { willReadFrequently: true })!; drawStrokes(x, this.strokes, MASK, '#000', 0.17);
    const d = x.getImageData(0, 0, MASK, MASK).data; let hit = 0;
    for (let i = 3; i < d.length; i += 4) if (this.mask[i] > 100 && d[i] > 100) hit++;
    return this.total ? hit / this.total : 1;
  }
  reveal() { this.open = true; this.draw(); }
  clean() { this.strokes = []; this.lifts = 0; this.open = !this.memory; this.draw(); }
  draw() {
    this.ctx.clearRect(0, 0, this.box, this.box);
    if (this.memory) {
      if (this.open) drawGlyph(this.ctx, this.glyph, this.box, '#FFD98A');
      drawStrokes(this.ctx, this.strokes, this.box, '#14274A', 0.05);
    } else {
      drawGlyph(this.ctx, this.glyph, this.box, '#CFDCE6');
      drawTraced(this.ctx, this.glyph, this.strokes, this.box, '#C4125F');
    }
  }
}
