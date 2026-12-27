// Checagens que dependem do que está pintado na tela: contraste sobre ilustração e desenho escondido.
import { join } from 'node:path';
import type { Page } from 'playwright';

export type Finding = { level: 'falhou' | 'revisar'; detail: string };

// Reprova quando mais que esta fração da área do texto fica abaixo do contraste mínimo.
export const BAD_AREA = 0.05;

type Box = { x: number; y: number; width: number; height: number };
type Target = { name: string; boxes: Box[]; color: string; need: number; doubt: string };

// Espera a tela parar, para rolagem suavizada não deixar medidas velhas. Desiste em ~1,5 s se houver movimento contínuo.
async function settle(page: Page) {
  let last = await page.screenshot({ scale: 'css' });
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(150);
    const now = await page.screenshot({ scale: 'css' });
    if (now.equals(last)) return;
    last = now;
  }
}

// Prepara um texto já centralizado: mede a área real das letras e deixa só o fundo visível.
const isolate = (page: Page, selector: string) => page.evaluate((sel) => {
  const el = document.querySelector<HTMLElement>(sel);
  if (!el) return null;
  const texts: Omit<Target, 'doubt'>[] = [];
  const inView = (r: DOMRect | Box) => r.width > 0.5 && r.height > 0.5;
  const style = (e: Element) => {
    const c = getComputedStyle(e), size = parseFloat(c.fontSize);
    return { color: e instanceof SVGElement ? c.fill : c.color, need: size >= 24 || (size >= 18.66 && +c.fontWeight >= 700) ? 3 : 4.5 };
  };
  if (el instanceof HTMLSelectElement || el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    // Campo nativo não expõe retângulos de texto: mede só a largura do texto, o que exclui borda e seta.
    const c = getComputedStyle(el), r = el.getBoundingClientRect();
    const text = el instanceof HTMLSelectElement ? el.selectedOptions[0]?.text ?? '' : el.value || el.placeholder;
    const pen = document.createElement('canvas').getContext('2d')!;
    pen.font = c.font;
    const left = r.left + el.clientLeft + parseFloat(c.paddingLeft), size = parseFloat(c.fontSize);
    const room = r.right - parseFloat(c.borderRightWidth) - parseFloat(c.paddingRight) - left - (el instanceof HTMLSelectElement ? size : 0);
    texts.push({ name: text.trim().slice(0, 30), boxes: [{ x: left, y: r.top + r.height / 2 - size / 2, width: Math.min(pen.measureText(text).width, room), height: size }], ...style(el) });
  } else {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const parent = n.parentElement!;
      const readerOnly = getComputedStyle(parent).overflow !== 'visible' && parent.offsetWidth <= 2;
      if (!n.textContent!.trim() || readerOnly) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const boxes = [...range.getClientRects()].filter(inView).map(({ x, y, width, height }) => ({ x, y, width, height }));
      if (boxes.length) texts.push({ name: n.textContent!.trim().slice(0, 30), boxes, ...style(n.parentElement!) });
    }
  }
  const hits = (r: DOMRect) => texts.some((t) => t.boxes.some((b) => b.x < r.right && b.x + b.width > r.left && b.y < r.bottom && b.y + b.height > r.top));
  let doubt = '';
  if ([...document.querySelectorAll('video,canvas,iframe')].some((e) => hits(e.getBoundingClientRect()))) doubt = 'vídeo, canvas ou iframe na área do texto';
  for (let e: Element | null = el; e; e = e.parentElement) {
    const c = getComputedStyle(e);
    if (+c.opacity < 1 || c.mixBlendMode !== 'normal' || c.filter !== 'none') doubt ||= 'opacidade, filtro ou mistura no texto';
  }
  const own = getComputedStyle(el);
  if (own.backgroundClip === 'text' || own.textShadow !== 'none') doubt ||= 'texto com gradiente ou sombra';
  if (texts.some((t) => t.boxes.some((b) => b.x < 0 || b.y < 0 || b.x + b.width > innerWidth || b.y + b.height > innerHeight))) doubt ||= 'texto não cabe inteiro na tela';
  // Barras fixas que passam por cima não são o fundo do texto.
  for (const t of texts) for (const b of t.boxes) {
    const stack = document.elementsFromPoint(b.x + b.width / 2, b.y + b.height / 2);
    const at = stack.findIndex((e) => e === el || el.contains(e) || e.contains(el));
    for (const over of stack.slice(0, Math.max(0, at))) for (let e: Element | null = over; e && !e.contains(el); e = e.parentElement) {
      if (/fixed|sticky/.test(getComputedStyle(e).position)) e.setAttribute('data-audit-off', '');
    }
  }
  el.setAttribute('data-audit-text', '');
  return texts.map((t) => ({ ...t, doubt }));
}, selector) as Promise<Target[] | null>;

export async function textContrast(page: Page, selectors: string[]): Promise<Finding[]> {
  if (!selectors.length) return [];
  await page.addStyleTag({ content: `[data-audit-text],[data-audit-text] *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important;transition:none!important}
    text[data-audit-text],[data-audit-text] text,[data-audit-text] tspan{fill:transparent!important}[data-audit-off],[data-audit-off] *{visibility:hidden!important}` });
  const reader = await page.context().newPage(); // página vazia: decodifica o PNG sem esbarrar na CSP do site
  const found: Finding[] = [];
  for (const selector of selectors.slice(0, 40)) {
    await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: 'center', behavior: 'instant' }), selector);
    await settle(page);
    const targets = await isolate(page, selector);
    if (targets?.length && !targets[0].doubt) {
      const first = await page.screenshot({ scale: 'css' });
      await page.waitForTimeout(120);
      const second = await page.screenshot({ scale: 'css' });
      const measured = await reader.evaluate(async ({ shots, targets }) => {
        const pen = async (b64: string) => {
          const image = new Image();
          image.src = `data:image/png;base64,${b64}`;
          await image.decode();
          const c = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }).getContext('2d', { willReadFrequently: true })!;
          c.drawImage(image, 0, 0);
          return c;
        };
        const [a, b] = await Promise.all(shots.map(pen));
        const dot = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
        const lum = (rgb: number[]) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
        return targets.map((t) => {
          dot.clearRect(0, 0, 1, 1); dot.fillStyle = t.color; dot.fillRect(0, 0, 1, 1);
          const [r, g, bl, alpha] = dot.getImageData(0, 0, 1, 1).data;
          let total = 0, low = 0, worst = 21, moved = false;
          for (const box of t.boxes) {
            const area = [Math.round(box.x), Math.round(box.y), Math.max(1, Math.round(box.width)), Math.max(1, Math.round(box.height))] as const;
            const one = a.getImageData(...area).data, two = b.getImageData(...area).data;
            for (let i = 0; i < one.length; i += 4) {
              if (Math.abs(one[i] - two[i]) + Math.abs(one[i + 1] - two[i + 1]) + Math.abs(one[i + 2] - two[i + 2]) > 12) moved = true;
              const back = [one[i], one[i + 1], one[i + 2]], k = alpha / 255;
              const x = lum([r, g, bl].map((v, j) => v * k + back[j] * (1 - k))), y = lum(back);
              const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
              total++; worst = Math.min(worst, ratio); if (ratio < t.need) low++;
            }
          }
          return { name: t.name, need: t.need, share: low / total, worst, moved };
        });
      }, { shots: [first, second].map((s) => s.toString('base64')), targets });
      for (const m of measured) {
        const text = `"${m.name}"`;
        if (m.moved) found.push({ level: 'revisar', detail: `${text}: fundo em movimento` });
        else if (m.share > 0) found.push({ level: m.share > BAD_AREA ? 'falhou' : 'revisar', detail: `${text}: ${(m.share * 100).toFixed(m.share < 0.01 ? 1 : 0)}% da área abaixo de ${m.need}:1 (pior ${m.worst.toFixed(1)}:1)` });
      }
    } else found.push({ level: 'revisar', detail: targets?.length ? `"${targets[0].name}": ${targets[0].doubt}` : `${selector}: não foi possível medir` });
    await page.evaluate(() => document.querySelectorAll('[data-audit-text],[data-audit-off]').forEach((e) => { e.removeAttribute('data-audit-text'); e.removeAttribute('data-audit-off'); }));
  }
  if (selectors.length > 40) found.push({ level: 'revisar', detail: `${selectors.length - 40} textos além do limite de 40 não foram medidos` });
  await reader.close();
  return found;
}

type Stop = { y: number; label: string };

// Topo, início de cada seção e, nas cenas presas, início, meio e fim da trava.
const settledStops = (page: Page) => page.evaluate(() => {
  const top = (e: Element) => e.getBoundingClientRect().top + scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  const scenes: Stop[] = [];
  const add = (start: number, end: number) => {
    if (end - start < innerHeight * 0.3) return;
    const n = scenes.length / 3 + 1;
    for (const [part, at] of [['inicio', 0.01], ['meio', 0.5], ['fim', 0.99]] as const) scenes.push({ y: start + (end - start) * at, label: `cena-${n}-${part}` });
  };
  for (const e of document.querySelectorAll<HTMLElement>('body *')) {
    const c = getComputedStyle(e);
    if (c.position === 'sticky' && e.offsetHeight > innerHeight * 0.5 && e.parentElement) {
      const start = top(e.parentElement) + parseFloat(getComputedStyle(e.parentElement).paddingTop) - (parseFloat(c.top) || 0);
      add(start, top(e.parentElement) + e.parentElement.offsetHeight - e.offsetHeight - (parseFloat(c.top) || 0));
    } else if (e.classList.contains('pin-spacer') && e.firstElementChild) add(top(e), top(e) + e.offsetHeight - (e.firstElementChild as HTMLElement).offsetHeight);
  }
  const sections = [...document.querySelectorAll('section,main > *,footer')].map((e, i) => ({ y: top(e), label: `secao-${i + 1}` }));
  const out: Stop[] = [];
  for (const s of [{ y: 0, label: 'topo' }, ...scenes, ...sections]) {
    const y = Math.round(Math.max(0, Math.min(max, s.y)));
    if (!out.some((o) => Math.abs(o.y - y) < 8)) out.push({ y, label: s.label });
  }
  return out.slice(0, 40);
});

const hiddenArt = (page: Page) => page.evaluate(() => {
  type R = { l: number; t: number; r: number; b: number };
  const cut = (a: R, b: R): R => ({ l: Math.max(a.l, b.l), t: Math.max(a.t, b.t), r: Math.min(a.r, b.r), b: Math.min(a.b, b.b) });
  const area = (a: R) => Math.max(0, a.r - a.l) * Math.max(0, a.b - a.t);
  const rect = (e: { getBoundingClientRect(): DOMRect }): R => { const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
  // Só os nós de texto: o Range do elemento inteiro traria também a caixa vazia de blocos internos.
  const letters = (e: Element): R[] => {
    const out: R[] = [], walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent!.trim() || !look(n.parentElement!).shown) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      // Recorta pelo pai do texto: a cópia só para leitor de tela tem letras largas numa caixa de 1 px.
      out.push(...[...range.getClientRects()].map((q) => cut({ l: q.left, t: q.top, r: q.right, b: q.bottom }, look(n.parentElement!).clip)));
    }
    return out;
  };
  const screen: R = { l: 0, t: 0, r: innerWidth, b: innerHeight };
  const info = new Map<Element, { shown: boolean; pin: Element | null; clip: R }>();
  const look = (e: Element): { shown: boolean; pin: Element | null; clip: R } => {
    const known = info.get(e);
    if (known) return known;
    const c = getComputedStyle(e), up = e.parentElement ? look(e.parentElement) : { shown: true, pin: null, clip: screen };
    const pinned = /fixed|sticky/.test(c.position) || e.parentElement?.classList.contains('pin-spacer');
    const own = { shown: up.shown && c.visibility !== 'hidden' && +c.opacity > 0.1, pin: pinned ? e : up.pin,
      clip: e.parentElement && c.overflow !== 'visible' && e !== document.body && e !== document.documentElement ? cut(up.clip, rect(e)) : up.clip };
    info.set(e, own);
    return own;
  };
  const art = [...document.querySelectorAll('svg,svg g,img')].filter((e) => !e.closest('a,button,label') && look(e).shown).map((e) => ({ e, box: cut(rect(e), look(e).clip) }))
    .filter(({ box }) => area(box) > 400 && area(box) < innerWidth * innerHeight * 0.12);
  const found = new Map<string, number>();
  for (const e of document.querySelectorAll<HTMLElement>('a,button,h1,h2,h3,h4,p,li,label')) {
    if (e.closest('svg') || !look(e).shown) continue;
    const back = getComputedStyle(e).backgroundColor;
    const alpha = back === 'transparent' ? 0 : +(back.match(/^rgba\(.*, ([\d.]+)\)$/)?.[1] ?? back.match(/\/ ([\d.]+)\)$/)?.[1] ?? 1);
    const solid = alpha >= 0.5;
    const boxes = (solid ? [rect(e)] : letters(e)).map((b) => cut(b, look(e).clip));
    for (const a of art) {
      // Barra fixa passando por cima é normal; dentro da mesma cena presa, não.
      if (a.e.contains(e) || e.contains(a.e) || look(e).pin !== look(a.e).pin) continue;
      const share = boxes.reduce((n, b) => n + area(cut(b, a.box)), 0) / area(a.box);
      if (share < 0.25 || share > 0.97) continue;
      const name = `${e.tagName.toLowerCase()} "${(e.textContent ?? '').trim().slice(0, 28)}"`;
      found.set(name, Math.max(found.get(name) ?? 0, share));
    }
  }
  return [...found].map(([name, share]) => `${name} cobre ${Math.round(share * 100)}% de um desenho`);
});

// Para a página em cada ponto assentado. Guarda imagem das cenas presas e de todo ponto suspeito.
export async function hiddenDrawings(page: Page, outDir: string, where: string): Promise<{ findings: Finding[]; scenes: string[] }> {
  const findings = new Map<string, string>(), scenes: string[] = [];
  for (const stop of await settledStops(page)) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), stop.y);
    await settle(page);
    const hits = await hiddenArt(page);
    const scene = stop.label.startsWith('cena');
    if (!hits.length && !scene) continue;
    const file = `${where}-${stop.label}.png`;
    await page.screenshot({ path: join(outDir, file), scale: 'css' });
    if (scene) scenes.push(file);
    for (const h of hits) if (!findings.has(h)) findings.set(h, file);
  }
  return { findings: [...findings].map(([h, file]) => ({ level: 'revisar', detail: `${h} (${file})` })), scenes };
}
