const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';

export interface NoiseOptions {
  variant?: 'static' | 'dissolve';
  grain?: number;
  amount?: number;
  tone?: number;
  scatter?: number;
  ripple?: number;
  rippleSize?: number;
  boil?: number;
  fps?: number;
  inDuration?: number;
  outDuration?: number;
}

const DEFAULT_NOISE: Required<NoiseOptions> = {
  variant: 'static',
  grain: 0.5,
  amount: 0.45,
  tone: 0.25,
  scatter: 3,
  ripple: 0,
  rippleSize: 90,
  boil: 14,
  fps: 30,
  inDuration: 760,
  outDuration: 360,
};

function hash01(n: number): number {
  let t = n | 0;
  t = Math.imul(t ^ (t >>> 16), 2146121005);
  t = Math.imul(t ^ (t >>> 15), 2221713035);
  t ^= t >>> 16;
  return (t >>> 0) / 4294967296;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (t: number) => t * t * (3 - 2 * t);

function valueNoise2D(x: number, y: number, seed: number): number {
  const rx = Math.floor(x);
  const ry = Math.floor(y);
  const fx = smoothstep(x - rx);
  const fy = smoothstep(y - ry);
  const s = (gx: number, gy: number) => hash01(seed + Math.imul(gx, 73856093) + Math.imul(gy, 19349663));
  const a = s(rx, ry);
  const b = s(rx + 1, ry);
  const c = s(rx, ry + 1);
  const d = s(rx + 1, ry + 1);
  return a + (b - a) * fx + (c + (d - c) * fx - (a + (b - a) * fx)) * fy;
}

function fbmNoise(x: number, y: number, seed: number): number {
  return valueNoise2D(x, y, seed) * 0.65 + valueNoise2D(x * 2.7, y * 2.7, seed + 1013) * 0.35;
}

let cachedNoiseTile: { size: number; url: string; values: Float32Array } | null = null;

export function getSharedNoiseTile(): { size: number; url: string; values: Float32Array } {
  if (cachedNoiseTile) return cachedNoiseTile;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const values = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    const r = hash01(i * 1973 + 137);
    const g = hash01(i * 3917 + 733);
    const b = hash01(i * 5987 + 911);
    values[i] = r;
    const p = i * 4;
    img.data[p] = (r * 255) | 0;
    img.data[p + 1] = (g * 255) | 0;
    img.data[p + 2] = (b * 255) | 0;
    img.data[p + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  cachedNoiseTile = { size, url: canvas.toDataURL('image/png'), values };
  return cachedNoiseTile;
}

function ensureFilterHost(): SVGSVGElement {
  let host = document.getElementById('aj-svg-filter-host') as SVGSVGElement | null;
  if (!host) {
    host = document.createElementNS(SVG_NS, 'svg');
    host.id = 'aj-svg-filter-host';
    host.setAttribute('aria-hidden', 'true');
    Object.assign(host.style, {
      position: 'fixed',
      width: '0',
      height: '0',
      overflow: 'hidden',
      pointerEvents: 'none',
    });
    document.body.appendChild(host);
  }
  return host;
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {}
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

let filterCounter = 0;

/**
 * Boiling / thresholded SVG displacement + noise mask filter,
 * matching Jeppesen's WriteOnText ghost and Services/Credentials dissolve effects.
 */
export class NoiseFilterEffect {
  element: HTMLElement;
  getOptions: () => NoiseOptions;
  id: string;
  filter: SVGFilterElement;
  image: SVGFEImageElement;
  mask: SVGFEColorMatrixElement;
  toneMatrix: SVGFEColorMatrixElement;
  turbulence: SVGFETurbulenceElement;
  bend: SVGFEDisplacementMapElement;
  displace: SVGFEDisplacementMapElement;
  seed = Math.floor(Math.random() * 1e6);
  textureSize = 256;
  width = 0;
  height = 0;
  frame = 0;
  lastStep = NaN;
  visible = false;
  paused = false;
  started = false;
  destroyed = false;
  amountOverride: number | null = null;
  resize?: ResizeObserver;
  intersection?: IntersectionObserver;

  constructor(element: HTMLElement, getOptions: () => NoiseOptions = () => ({})) {
    this.element = element;
    this.getOptions = getOptions;
    this.id = `aj-noise-${++filterCounter}`;

    this.image = svgEl('feImage', { preserveAspectRatio: 'none', result: 'noise' });
    this.mask = svgEl('feColorMatrix', {
      type: 'matrix',
      in: 'noise',
      result: 'mask',
      values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.2 0 0 0 0',
    });
    this.toneMatrix = svgEl('feColorMatrix', {
      type: 'matrix',
      in: 'noise',
      result: 'tone',
      values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0.25 0 0.75',
    });
    const alpha = svgEl('feComposite', {
      in: 'mask',
      in2: 'tone',
      operator: 'arithmetic',
      k1: '1',
      k2: '0',
      k3: '0',
      k4: '0',
      result: 'alpha',
    });
    const masked = svgEl('feComposite', {
      in: 'SourceGraphic',
      in2: 'alpha',
      operator: 'in',
      result: 'masked',
    });
    this.turbulence = svgEl('feTurbulence', {
      type: 'fractalNoise',
      numOctaves: '1',
      baseFrequency: '0.011',
      seed: '1',
      result: 'turb',
    });
    this.bend = svgEl('feDisplacementMap', {
      in: 'masked',
      in2: 'turb',
      scale: '0',
      xChannelSelector: 'R',
      yChannelSelector: 'G',
      result: 'bent',
    });
    this.displace = svgEl('feDisplacementMap', {
      in: 'bent',
      in2: 'noise',
      scale: '6',
      xChannelSelector: 'R',
      yChannelSelector: 'G',
    });

    this.filter = svgEl('filter', {
      id: this.id,
      filterUnits: 'userSpaceOnUse',
      colorInterpolationFilters: 'sRGB',
    });
    this.filter.append(
      this.image,
      this.mask,
      this.toneMatrix,
      alpha,
      masked,
      this.turbulence,
      this.bend,
      this.displace
    );
  }

  options(): Required<NoiseOptions> {
    return { ...DEFAULT_NOISE, ...this.getOptions() };
  }

  start() {
    if (this.started || this.destroyed) return;
    this.started = true;
    const { size, url } = getSharedNoiseTile();
    this.textureSize = size;
    this.image.setAttribute('href', url);
    this.image.setAttributeNS(XLINK_NS, 'xlink:href', url);
    this.measure();
    ensureFilterHost().append(this.filter);
    this.update(performance.now());
    this.element.style.filter = `url(#${this.id})`;

    this.resize = new ResizeObserver(() => {
      this.measure();
      this.update(performance.now());
    });
    this.resize.observe(this.element);

    this.intersection = new IntersectionObserver((entries) => {
      this.visible = entries.some((e) => e.isIntersecting);
      this.schedule();
    });
    this.intersection.observe(this.element);
  }

  measure() {
    const rect = this.element.getBoundingClientRect();
    this.width = this.element.offsetWidth || rect.width;
    this.height = this.element.offsetHeight || rect.height;
  }

  setAmount(v: number | null) {
    this.amountOverride = v;
    this.update(performance.now());
  }

  pause() {
    if (!this.paused) {
      this.paused = true;
      this.schedule();
    }
  }

  resume() {
    if (this.paused) {
      this.paused = false;
      this.schedule();
    }
  }

  schedule() {
    const shouldRun = this.visible && !this.paused && !this.destroyed;
    if (shouldRun && !this.frame) {
      this.frame = requestAnimationFrame(this.tick);
    } else if (!shouldRun && this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }

  tick = (now: number) => {
    this.frame = 0;
    if (this.destroyed || this.paused || !this.visible) return;
    const { boil } = this.options();
    const step = boil > 0 ? Math.floor((now * boil) / 1000) : 0;
    if (step !== this.lastStep) {
      this.update(now);
    }
    this.frame = requestAnimationFrame(this.tick);
  };

  update(now: number) {
    if (this.destroyed) return;
    const opts = this.options();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const grain = Math.max(1, Math.round(opts.grain * dpr)) / dpr;
    const tileScaled = this.textureSize * grain;
    const scatter = Math.max(0, opts.scatter);
    const ripple = Math.max(0, opts.ripple);
    const pad = tileScaled + (scatter + ripple) * 2 + 2;

    this.filter.setAttribute('x', String(-pad));
    this.filter.setAttribute('y', String(-pad));
    this.filter.setAttribute('width', String(Math.max(1, this.width) + pad * 2));
    this.filter.setAttribute('height', String(Math.max(1, this.height) + pad * 2));

    const step = opts.boil > 0 ? Math.floor((now * opts.boil) / 1000) : 0;
    this.lastStep = step;
    const rx = Math.floor(hash01(this.seed + step * 7919) * this.textureSize);
    const ry = Math.floor(hash01(this.seed + step * 7919 + 1) * this.textureSize);
    this.image.setAttribute('x', String(-pad + rx * grain));
    this.image.setAttribute('y', String(-pad + ry * grain));
    this.image.setAttribute('width', String(tileScaled));
    this.image.setAttribute('height', String(tileScaled));

    const amount = clamp01(this.amountOverride ?? opts.amount);
    const tone = clamp01(opts.tone);
    const slope = 4.5;
    this.mask.setAttribute('values', `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${slope} 0 0 0 ${1 - slope * amount}`);
    this.toneMatrix.setAttribute('values', `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 ${tone} 0 ${1 - tone}`);
    this.displace.setAttribute('scale', String(scatter * 2));
    this.bend.setAttribute('scale', String(ripple * 2));
    this.turbulence.setAttribute('baseFrequency', String(1 / Math.max(8, opts.rippleSize)));
    this.turbulence.setAttribute('seed', String(Math.floor(hash01(this.seed + step * 104729) * 1e5)));
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.intersection?.disconnect();
    this.resize?.disconnect();
    this.element.style.filter = '';
    this.filter.remove();
  }
}

/**
 * Interactive dissolve controller used on Credentials grid cards and Services previews.
 */
export class NoiseDissolveController {
  target: HTMLElement;
  options: Required<NoiseOptions>;
  animFrame = 0;
  progress = 0; // 0 = intact, 1 = dissolved
  direction: 'in' | 'out' | null = null;
  lastTs = 0;
  noiseEffect: NoiseFilterEffect;

  constructor(target: HTMLElement, opts: NoiseOptions = {}) {
    this.target = target;
    this.options = { ...DEFAULT_NOISE, ...opts };
    this.noiseEffect = new NoiseFilterEffect(target, () => ({
      ...this.options,
      amount: this.progress * 0.95,
      scatter: this.progress * (this.options.scatter * 4.5),
    }));
  }

  conceal() {
    this.progress = 1;
    this.target.style.visibility = 'hidden';
    this.target.style.opacity = '0';
  }

  show() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.target.style.visibility = 'visible';
      this.target.style.opacity = '1';
      return;
    }
    this.noiseEffect.start();
    this.target.style.visibility = 'visible';
    this.target.style.opacity = '1';
    this.progress = Math.max(this.progress, 0.85);
    this.animateTo(0, this.options.inDuration);
  }

  hide() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.conceal();
      return;
    }
    this.noiseEffect.start();
    this.animateTo(1, this.options.outDuration, () => {
      this.target.style.visibility = 'hidden';
      this.target.style.opacity = '0';
      this.noiseEffect.pause();
    });
  }

  enter() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.noiseEffect.start();
    this.noiseEffect.resume();
    this.animateTo(0.88, this.options.outDuration);
  }

  leave() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.noiseEffect.start();
    this.noiseEffect.resume();
    this.animateTo(0, this.options.inDuration, () => {
      this.target.style.filter = '';
      this.noiseEffect.pause();
    });
  }

  private animateTo(goal: number, durationMs: number, onDone?: () => void) {
    cancelAnimationFrame(this.animFrame);
    const startVal = this.progress;
    const startTime = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / Math.max(1, durationMs));
      const eased = 1 - Math.pow(1 - t, 3);
      this.progress = startVal + (goal - startVal) * eased;
      this.noiseEffect.setAmount(this.progress * 0.92);
      if (t < 1) {
        this.animFrame = requestAnimationFrame(step);
      } else {
        this.progress = goal;
        if (goal === 0) {
          this.target.style.filter = '';
        }
        onDone?.();
      }
    };
    this.animFrame = requestAnimationFrame(step);
  }

  destroy() {
    cancelAnimationFrame(this.animFrame);
    this.noiseEffect.destroy();
  }
}

export interface NoiseTrailOptions {
  grain?: number;
  radius?: number;
  spread?: number;
  grit?: number;
  fade?: number;
  density?: number;
  opacity?: number;
  tone?: number;
  scatter?: number;
  boil?: number;
  fps?: number;
}

const DEFAULT_TRAIL: Required<NoiseTrailOptions> = {
  grain: 0.5,
  radius: 76,
  spread: 0.05,
  grit: 0.4,
  fade: 260,
  density: 0.6,
  opacity: 0.55,
  tone: 0.5,
  scatter: 8,
  boil: 14,
  fps: 30,
};

/**
 * Interactive pixelated monochrome noise trail canvas for the Closing CTA section.
 */
export class NoiseTrailCanvas {
  element: HTMLElement;
  options: Required<NoiseTrailOptions>;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tile = 2;
  cols = 0;
  rows = 0;
  tilesX = 0;
  tilesY = 0;
  field = new Float32Array(0);
  painted = new Uint8Array(0);
  image: ImageData | null = null;
  pixels = new Uint32Array(0);
  color: [number, number, number] = [37, 37, 37];
  pointer: { x: number; y: number } | null = null;
  lastPointer: { x: number; y: number } | null = null;
  untilNext = 0;
  odometer = 0;
  inView = false;
  frame = 0;
  lastTime = 0;
  lastStep = NaN;
  destroyed = false;
  seed = Math.floor(Math.random() * 1e6);
  noise = getSharedNoiseTile();
  resizeObserver?: ResizeObserver;
  intersectionObserver?: IntersectionObserver;
  ac = new AbortController();

  constructor(element: HTMLElement, opts: NoiseTrailOptions = {}) {
    this.element = element;
    this.options = { ...DEFAULT_TRAIL, ...opts };
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-hidden', 'true');
    Object.assign(this.canvas.style, {
      position: 'absolute',
      left: '0',
      top: '0',
      width: '100%',
      height: '100%',
      zIndex: '0',
      pointerEvents: 'none',
      imageRendering: 'pixelated',
    });
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;

    const cs = getComputedStyle(element).color;
    const m = cs.match(/rgba?\(([\d.]+),?\s*([\d.]+),?\s*([\d.]+)/);
    if (m) {
      this.color = [Number(m[1]), Number(m[2]), Number(m[3])];
    }

    element.prepend(this.canvas);
    this.setupSize();

    this.resizeObserver = new ResizeObserver(() => this.setupSize());
    this.resizeObserver.observe(element);

    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.inView = entry.isIntersecting;
      this.schedule();
    });
    this.intersectionObserver.observe(element);

    element.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        const rect = this.element.getBoundingClientRect();
        this.pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        this.schedule();
      },
      { passive: true, signal: this.ac.signal }
    );
    element.addEventListener(
      'pointerleave',
      () => {
        this.pointer = null;
        this.lastPointer = null;
      },
      { signal: this.ac.signal }
    );
  }

  private setupSize() {
    const w = this.element.clientWidth;
    const h = this.element.clientHeight;
    if (!w || !h) return;
    const grain = Math.max(0.25, this.options.grain);
    const cols = Math.max(1, Math.round(w * grain));
    const rows = Math.max(1, Math.round(h * grain));
    this.canvas.width = cols;
    this.canvas.height = rows;
    this.cols = cols;
    this.rows = rows;
    this.tile = 8;
    this.tilesX = Math.ceil(cols / this.tile);
    this.tilesY = Math.ceil(rows / this.tile);
    this.field = new Float32Array((this.tilesX + 1) * (this.tilesY + 1));
    this.painted = new Uint8Array(this.tilesX * this.tilesY);
    this.image = this.ctx.createImageData(cols, rows);
    this.pixels = new Uint32Array(this.image.data.buffer);
  }

  private stamp(px: number, py: number) {
    if (!this.cols || !this.rows) return;
    const sx = (px / Math.max(1, this.element.clientWidth)) * this.cols;
    const sy = (py / Math.max(1, this.element.clientHeight)) * this.rows;
    const r = Math.max(6, this.options.radius * this.options.grain);
    const rTiles = Math.ceil(r / this.tile) + 1;
    const cx = Math.floor(sx / this.tile);
    const cy = Math.floor(sy / this.tile);
    const fCols = this.tilesX + 1;

    for (let ty = Math.max(0, cy - rTiles); ty <= Math.min(this.tilesY, cy + rTiles); ty++) {
      for (let tx = Math.max(0, cx - rTiles); tx <= Math.min(this.tilesX, cx + rTiles); tx++) {
        const dx = tx * this.tile - sx;
        const dy = ty * this.tile - sy;
        const dist = Math.hypot(dx, dy);
        if (dist > r) continue;
        const n = fbmNoise(tx * 0.45, ty * 0.45, this.seed + Math.floor(this.odometer));
        const falloff = (1 - dist / r) * (1 - this.options.grit * 0.45 + n * this.options.grit);
        const idx = ty * fCols + tx;
        if (falloff > this.field[idx]) {
          this.field[idx] = Math.min(1, falloff);
        }
      }
    }
  }

  private schedule() {
    if (!this.destroyed && this.inView && !this.frame) {
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (this.destroyed || !this.inView) return;
    const dt = Math.min(64, now - this.lastTime);
    this.lastTime = now;

    if (this.pointer) {
      if (this.lastPointer) {
        const dist = Math.hypot(this.pointer.x - this.lastPointer.x, this.pointer.y - this.lastPointer.y);
        const steps = Math.max(1, Math.ceil(dist / 10));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          this.stamp(
            this.lastPointer.x + (this.pointer.x - this.lastPointer.x) * t,
            this.lastPointer.y + (this.pointer.y - this.lastPointer.y) * t
          );
        }
        this.odometer += dist * 0.05;
      } else {
        this.stamp(this.pointer.x, this.pointer.y);
      }
      this.lastPointer = { ...this.pointer };
    }

    // Decay field
    const decay = dt / Math.max(80, this.options.fade);
    let anyActive = false;
    for (let i = 0; i < this.field.length; i++) {
      if (this.field[i] > 0) {
        this.field[i] = Math.max(0, this.field[i] - decay);
        if (this.field[i] > 0.012) anyActive = true;
      }
    }

    const stepInterval = 1000 / Math.max(10, this.options.fps);
    if (now >= this.untilNext) {
      this.untilNext = now + stepInterval;
      this.draw(now);
    }

    if (anyActive || this.pointer) {
      this.frame = requestAnimationFrame(this.tick);
    }
  };

  private draw(now: number) {
    if (!this.image) return;
    const { cols, rows, tile, tilesX, tilesY, field, painted, pixels } = this;
    const fCols = tilesX + 1;
    const C = this.noise.size;
    const w = this.noise.values;
    const mask = C - 1;
    const step = this.options.boil > 0 ? Math.floor((now * this.options.boil) / 1000) : 0;
    const k = this.seed + step * 7919;
    const ox = Math.floor(hash01(k) * C);
    const oy = Math.floor(hash01(k + 1) * C);
    const mx = Math.floor(hash01(k + 2) * C);
    const my = Math.floor(hash01(k + 3) * C);
    const density = clamp01(this.options.density);
    const maxAlpha = clamp01(this.options.opacity) * 255;
    const tone = clamp01(this.options.tone);
    const [r, g, b] = this.color;
    const rgb = (b << 16) | (g << 8) | r;
    const invTile = 1 / tile;

    for (let ty = 0; ty < tilesY; ty++) {
      for (let tx = 0; tx < tilesX; tx++) {
        const pIdx = ty * tilesX + tx;
        const c00 = field[ty * fCols + tx];
        const c10 = field[ty * fCols + tx + 1];
        const c01 = field[(ty + 1) * fCols + tx];
        const c11 = field[(ty + 1) * fCols + tx + 1];
        const x0 = tx * tile;
        const y0 = ty * tile;
        const x1 = Math.min(cols, x0 + tile);
        const y1 = Math.min(rows, y0 + tile);

        if (c00 < 0.012 && c10 < 0.012 && c01 < 0.012 && c11 < 0.012) {
          if (painted[pIdx]) {
            for (let y = y0; y < y1; y++) {
              pixels.fill(0, y * cols + x0, y * cols + x1);
            }
            painted[pIdx] = 0;
          }
          continue;
        }

        let hasPixel = false;
        for (let y = y0; y < y1; y++) {
          const fy = (y - y0 + 0.5) * invTile;
          const left = c00 + (c01 - c00) * fy;
          const right = c10 + (c11 - c10) * fy;
          const rowN = ((y + oy) & mask) * C;
          const rowM = ((y + my) & mask) * C;
          let p = y * cols + x0;
          for (let x = x0; x < x1; x++, p++) {
            const fx = (x - x0 + 0.5) * invTile;
            const val = (left + (right - left) * fx) * density;
            if (val < 0.012 || val <= w[rowN + ((x + ox) & mask)]) {
              pixels[p] = 0;
              continue;
            }
            const a = (maxAlpha * (1 - tone * (1 - w[rowM + ((x + mx) & mask)]))) | 0;
            pixels[p] = a > 0 ? ((a << 24) | rgb) >>> 0 : 0;
            hasPixel = true;
          }
        }
        painted[pIdx] = hasPixel ? 1 : 0;
      }
    }
    this.ctx.putImageData(this.image, 0, 0);
  }

  destroy() {
    this.destroyed = true;
    this.ac.abort();
    cancelAnimationFrame(this.frame);
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    this.canvas.remove();
  }
}
