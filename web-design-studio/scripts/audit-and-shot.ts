// Passe técnico da skill: mede uma página nos 4 viewports, salva screenshots e lista falhas.
// Uso: node audit-and-shot.ts <url> [--out pasta] [--justified lcp,cls,tbt,dpr] [--figma-1440] [--fast]
import { spawnSync } from 'node:child_process';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { gzipSync } from 'node:zlib';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright';
import { LOOP_SECONDS, pauseControl, quietLoops, textContrast, tour } from './visual-checks.ts';

// Espelha references/qa-accessibility.md §1; o teste falha se os dois divergirem.
export const VIEWPORTS = [[360, 800], [768, 1024], [1280, 720], [1920, 1080]] as const;
export const LIMITS = {
  lcp: { limit: 2500, ceiling: 4000 },
  cls: { limit: 0.1, ceiling: 0.25 },
  tbt: { limit: 200, ceiling: Infinity },
  dpr: { limit: 1.5, ceiling: 2 },
};
export const THROTTLE = { downloadKbps: 1600, uploadKbps: 750, latencyMs: 150, cpu: 4, runs: 3 };
export const SLOW_SECONDS = 60; // acima disso só avisa
export const DEFAULT_OUT = '.tmp/web-design-studio/audit';
export type Metric = keyof typeof LIMITS;
export type Status = 'passou' | 'falhou' | 'exige justificativa' | 'revisar' | 'info' | 'N/A';
export type Result = { check: string; where: string; status: Status; detail: string };

export function judge(metric: Metric, value: number, justified: readonly string[]): Status {
  const { limit, ceiling } = LIMITS[metric];
  if (value <= limit) return 'passou';
  if (value > ceiling) return 'falhou';
  return justified.includes(metric) ? 'passou' : 'exige justificativa';
}

type Rec = { canvas: HTMLCanvasElement; ctx: any; frames: number; last: unknown };
type State = { lcp: number; shifts: number[][]; tasks: number[][]; canvases: Rec[]; webgl: boolean; opaque: boolean };
declare global { interface Window { __audit: State } }

// Roda na página, antes de qualquer script dela.
function instrument() {
  const s: State = (window.__audit = { lcp: 0, shifts: [], tasks: [], canvases: [], webgl: false, opaque: false });
  const observe = (type: string, fn: (e: any) => void) =>
    new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true });
  observe('largest-contentful-paint', (e) => { s.lcp = e.startTime; });
  observe('layout-shift', (e) => { if (!e.hadRecentInput) s.shifts.push([e.startTime, e.value]); });
  observe('longtask', (e) => { s.tasks.push([e.startTime, e.duration]); });

  const original: any = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: any[]) {
    const ctx = original.call(this, type, ...rest);
    if (type === 'webgpu') s.webgl = s.opaque = true;
    if (/webgl/.test(type)) s.webgl = true;
    if (!ctx || type === 'webgpu' || s.canvases.some((r) => r.ctx === ctx)) return ctx;
    const rec: Rec = { canvas: this, ctx, frames: 0, last: null };
    s.canvases.push(rec);
    for (const name of ['clear', 'drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced',
      'clearRect', 'fillRect', 'fill', 'stroke', 'drawImage', 'putImageData']) {
      const draw = ctx[name];
      if (typeof draw !== 'function') continue;
      ctx[name] = function (...args: any[]) {
        const now = document.timeline.currentTime; // constante dentro do mesmo frame
        if (now !== rec.last) { rec.frames++; rec.last = now; }
        return draw.apply(ctx, args);
      };
    }
    return ctx;
  } as any;
  const transfer = HTMLCanvasElement.prototype.transferControlToOffscreen;
  HTMLCanvasElement.prototype.transferControlToOffscreen = function () { s.opaque = true; return transfer.call(this); };
}

function disableGpu() {
  const original: any = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: any[]) {
    return /webgl|webgpu/.test(type) ? null : original.call(this, type, ...rest);
  } as any;
  Object.defineProperty(Navigator.prototype, 'gpu', { get: () => undefined, configurable: true });
}

async function open(browser: Browser, url: string, options: BrowserContextOptions, init: () => void = instrument, prepare?: (page: Page) => Promise<unknown>) {
  const context = await browser.newContext(options);
  await context.addInitScript(init);
  const page = await context.newPage();
  const consoleErrors: string[] = [], pageErrors: string[] = [], glbs: string[] = [];
  const scripts = new Map<string, Promise<number>>();
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.location().url.endsWith('/favicon.ico')) consoleErrors.push(m.text());
  });
  page.on('requestfailed', (r) => {
    const why = r.failure()?.errorText ?? '';
    if (why !== 'net::ERR_ABORTED') consoleErrors.push(`${why} ${r.url()}`);
  });
  page.on('response', async (r) => {
    if (r.request().resourceType() === 'script') scripts.set(r.url(), r.body().then((b) => gzipSync(b).length, () => 0));
    if (!new URL(r.url()).pathname.endsWith('.glb')) return;
    const size = await r.body().then((b) => b.length, () => 0);
    glbs.push(`${new URL(r.url()).pathname}: ${(size / 1e6).toFixed(2)} MB`);
  });
  await prepare?.(page);
  const response = await page.goto(url, { waitUntil: 'load' });
  if (response && !response.ok()) throw new Error(`${url} respondeu ${response.status()}`);
  await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {}); // HMR e polling nunca ficam ociosos
  await page.waitForTimeout(1000);
  return { context, page, consoleErrors, pageErrors, glbs, scripts };
}

const scrollTo = (page: Page, y: number) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);

async function stops(page: Page, step: number, max: number) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  return Array.from({ length: Math.min(max, Math.ceil(Math.max(0, height) / step) + 1) }, (_, i) => Math.min(i * step, height));
}

async function walk(page: Page, viewportHeight: number) {
  for (const y of await stops(page, viewportHeight * 0.8, 60)) { await scrollTo(page, y); await page.waitForTimeout(120); }
  await scrollTo(page, 0);
  await page.waitForTimeout(300);
}

const metrics = (page: Page) => page.evaluate(() => {
  const s = window.__audit;
  const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0;
  let cls = 0, sum = 0, start = -Infinity, last = -Infinity;
  for (const [time, value] of s.shifts) {
    if (time - last > 1000 || time - start > 5000) { sum = 0; start = time; }
    sum += value; last = time; cls = Math.max(cls, sum);
  }
  const tbt = s.tasks.filter(([t]) => t >= fcp).reduce((n, [, d]) => n + Math.max(0, d - 50), 0);
  const blocked = s.tasks.reduce((n, [, d]) => n + Math.max(0, d - 50), 0);
  return { lcp: s.lcp, cls, tbt, blocked };
});

const overflow = (page: Page, width: number) => page.evaluate((w) => {
  const extra = document.documentElement.scrollWidth - w;
  const html = getComputedStyle(document.documentElement).overflowX;
  const mode = html === 'visible' ? getComputedStyle(document.body).overflowX : html;
  return { extra, clipped: mode === 'hidden' || mode === 'clip' };
}, width);

const content = (page: Page) => page.evaluate(() => {
  const found = document.body.innerText.match(/lorem ipsum|\bTODO:|\bFIXME\b|\{\{[^}]*\}\}|\[(?:placeholder|inserir|insert)[^\]]*\]/gi) ?? [];
  const empty = [...document.querySelectorAll<HTMLElement>('section')].filter((e) =>
    !e.innerText.trim() && !e.querySelector('img,svg,canvas,video,picture,iframe') && getComputedStyle(e).backgroundImage === 'none');
  return [...new Set(found), ...empty.map((e) => `seção vazia${e.id ? ` #${e.id}` : ''}`)];
});

async function invisibleFocus(page: Page) {
  await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' });
  await page.evaluate(() => {
    const props = ['outlineStyle', 'outlineWidth', 'outlineColor', 'boxShadow', 'borderColor', 'borderWidth', 'backgroundColor',
      'backgroundImage', 'color', 'textDecorationLine', 'transform', 'opacity'] as const;
    const read = (e: Element) => [e, e.parentElement].flatMap((n) => n ? [null, '::before', '::after'].map((p) => {
      const c = getComputedStyle(n, p);
      return props.map((k) => k.startsWith('outline') && c.outlineStyle === 'none' ? '' : c[k]).join('|');
    }) : []).join('/');
    const before = new Map([...document.querySelectorAll('body *')].map((e) => [e, read(e)]));
    (window as any).__focus = () => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      const id = e.id ? `#${e.id}` : (e.textContent ?? '').trim().slice(0, 40);
      return { key: [...document.querySelectorAll('*')].indexOf(e), name: `<${e.tagName.toLowerCase()}> ${id}`, visible: before.get(e) !== read(e) };
    };
    (document.activeElement as HTMLElement | null)?.blur();
  });
  const seen = new Set<number>(), bad: string[] = [];
  for (let i = 0; i < 100; i++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => (window as any).__focus() as { key: number; name: string; visible: boolean } | null);
    if (!f || seen.has(f.key)) break;
    seen.add(f.key);
    if (!f.visible) bad.push(f.name);
  }
  return { total: seen.size, bad };
}

const sampleCanvases = async (page: Page, settle: number) => {
  await page.waitForTimeout(settle);
  await page.evaluate(() => window.__audit.canvases.forEach((r) => { r.frames = 0; }));
  await page.waitForTimeout(600);
  return page.evaluate(() => window.__audit.canvases.map((r, index) => {
    const b = r.canvas.getBoundingClientRect();
    const visible = r.canvas.isConnected && b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth;
    return { index, visible, running: r.frames > 3, dpr: b.width ? r.canvas.width / b.width : 0 };
  }));
};

async function auditCanvases(page: Page, where: string, justified: readonly string[]): Promise<Result[]> {
  const out: Result[] = [];
  const check = 'Canvas contínuo';
  const count = await page.evaluate(() => window.__audit.canvases.length);
  const continuous = new Set<number>();
  for (let i = 0; i < count; i++) {
    const show = () => page.evaluate((n) => window.__audit.canvases[n].canvas.scrollIntoView({ block: 'center', behavior: 'instant' }), i);
    await show();
    const onScreen = await sampleCanvases(page, 1000);
    const me = onScreen[i];
    if (!me.visible || !me.running) continue;
    continuous.add(i);
    const name = `canvas ${i + 1}`;
    if (onScreen.filter((c) => c.visible && c.running).length > 1) out.push({ check, where, status: 'falhou', detail: 'mais de um canvas contínuo visível ao mesmo tempo' });
    out.push({ check: 'dpr do canvas', where, status: judge('dpr', Math.round(me.dpr * 100) / 100, justified), detail: `${name}: ${me.dpr.toFixed(2)}` });

    let left = false;
    for (const y of [0, 1e9]) {
      await scrollTo(page, y);
      const away = (await sampleCanvases(page, 500))[i];
      if (away.visible) continue;
      left = true;
      out.push({ check, where, status: away.running ? 'falhou' : 'passou', detail: `${name}: ${away.running ? 'continua' : 'pausa'} fora da viewport` });
      break;
    }
    if (!left) out.push({ check, where, status: 'N/A', detail: `${name}: nunca sai da viewport` });

    await show();
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    const hidden = (await sampleCanvases(page, 500))[i];
    await page.evaluate(() => {
      delete (document as any).visibilityState; delete (document as any).hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    out.push({ check, where, status: hidden.running ? 'falhou' : 'passou', detail: `${name}: ${hidden.running ? 'continua' : 'pausa'} com a aba oculta` });
  }
  if (await page.evaluate(() => window.__audit.opaque)) out.push({ check, where, status: 'revisar', detail: 'WebGPU ou OffscreenCanvas: o script não mede os frames' });
  else if (!continuous.size) out.push({ check, where, status: count ? 'passou' : 'N/A', detail: count ? 'nenhum canvas em loop contínuo' : 'sem canvas' });
  return out;
}

export async function audit(url: string, outDir: string, justified: readonly string[] = [], { figma1440 = false, fast = false } = {}): Promise<Result[]> {
  mkdirSync(outDir, { recursive: true });
  const results: Result[] = [];
  const add = (check: string, where: string, status: Status, detail = '') => results.push({ check, where, status, detail });
  const list = (items: string[]) => [...new Set(items)].slice(0, 5).join('; ');
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    let usesWebgl = false;
    const glbs = new Set<string>();
    let jsWeight: number[] = [];
    const viewports = VIEWPORTS.map(([w, h]) => (figma1440 && w === 1920 ? [1440, 900] : [w, h]));
    for (const [width, h] of viewports) {
      const where = `${width}x${h}`;
      const mobile = width === 360;
      const p = await open(browser, url, {
        viewport: { width, height: h },
        ...(mobile && { isMobile: true, hasTouch: true, deviceScaleFactor: 3 }),
      });
      const { page } = p;
      const lcp = (await metrics(page)).lcp;
      await walk(page, h);
      const m = await metrics(page);
      add('LCP', where, lcp ? judge('lcp', lcp, justified) : 'revisar', lcp ? `${Math.round(lcp)} ms` : 'o navegador não reportou LCP');
      add('CLS', where, judge('cls', m.cls, justified), m.cls.toFixed(3));
      add('TBT (proxy de INP)', where, judge('tbt', m.tbt, justified), `${Math.round(m.tbt)} ms`);

      const o = await overflow(page, width);
      add('Scroll horizontal', where, o.extra <= 1 ? 'passou' : o.clipped ? 'revisar' : 'falhou',
        o.extra <= 1 ? '' : `${o.extra} px além da largura${o.clipped ? ', cortados por overflow oculto' : ''}`);
      await page.screenshot({ path: join(outDir, `${where}.png`), fullPage: true, scale: 'css' });

      const errors = [...p.pageErrors, ...p.consoleErrors];
      add('Console e rede', where, errors.length ? 'falhou' : 'passou', list(errors));

      usesWebgl ||= await page.evaluate(() => window.__audit.webgl);

      if (width === 1280) jsWeight = await Promise.all(p.scripts.values());
      p.glbs.forEach((g) => glbs.add(g));
      await p.context.close();
    }

    add('Peso de JS', '1280x720', 'info', `${(jsWeight.reduce((n, b) => n + b, 0) / 1024).toFixed(0)} KiB gzip em ${jsWeight.length} arquivo(s), sem contar script embutido no HTML`);

    if (fast) add('Celular com rede e CPU limitadas', '360x800', 'N/A', 'pulado por --fast');
    else {
      const runs: { lcp: number; tbt: number; blocked: number }[] = [];
      for (let i = 0; i < THROTTLE.runs; i++) {
        // Contexto novo e cache desligado: cada execução é uma primeira visita.
        const p = await open(browser, url, { viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }, instrument, async (page) => {
          const cdp = await page.context().newCDPSession(page);
          await cdp.send('Network.enable');
          await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
          await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: THROTTLE.latencyMs, downloadThroughput: THROTTLE.downloadKbps * 125, uploadThroughput: THROTTLE.uploadKbps * 125 });
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE.cpu });
        });
        runs.push(await metrics(p.page));
        await p.context.close();
      }
      const median = (key: 'lcp' | 'tbt' | 'blocked') => runs.map((r) => r[key]).sort((a, b) => a - b)[runs.length >> 1];
      const where = '360x800, 4G lenta e CPU 4x';
      add('LCP', where, median('lcp') ? judge('lcp', median('lcp'), justified) : 'revisar', `${Math.round(median('lcp'))} ms (mediana de ${runs.map((r) => Math.round(r.lcp)).join(', ')})`);
      add('TBT (proxy de INP)', where, judge('tbt', median('tbt'), justified), `${Math.round(median('tbt'))} ms; ${Math.round(median('blocked'))} ms contando antes do primeiro conteúdo`);
    }

    // Daqui em diante nada mede tempo de carga, então pode rodar em paralelo.
    const appearance = async ([width, height]: number[]) => {
      const where = `${width}x${height}`;
      const { context, page } = await open(browser, url, { viewport: { width, height }, hasTouch: width === 360 });
      await walk(page, height);
      const seen = await tour(page, outDir, where);
      add('Folha de capturas', where, 'info', seen.sheets.join(', '));
      add('Desenho escondido', where, seen.covered.length ? 'revisar' : 'passou', list(seen.covered.map((f) => f.detail)));
      if (seen.scenes.length) {
        add('Cena presa', where, 'revisar', `confira as paradas na folha; em tamanho real: ${seen.scenes[0]} a ${seen.scenes.at(-1)}`);
        add('Texto na cena presa', where, seen.texts.length ? 'revisar' : 'passou', list(seen.texts.map((f) => f.detail)));
      }
      const control = seen.loops.length ? await pauseControl(page) : null;
      add('Movimento automático', where, seen.loops.length && !control ? 'revisar' : 'passou',
        !seen.loops.length ? '' : control ? `há controle "${control}"; confira que ele para tudo: ${list(seen.loops)}` : `mais de ${LOOP_SECONDS} s sem controle de pausa: ${list(seen.loops)}`);

      await scrollTo(page, 0);
      await quietLoops(page);
      const axe = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      const bad = axe.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' ')));
      const unsure = axe.incomplete.flatMap((v) => v.nodes.map((n) => n.target.join(' ')));
      if (width === 1280) {
        const problems = await content(page);
        add('Conteúdo', where, problems.length ? 'falhou' : 'passou', list(problems));
      }
      const measured = await textContrast(page, unsure);
      const failed = [...bad, ...measured.filter((f) => f.level === 'falhou').map((f) => f.detail)];
      add('Contraste', where, failed.length ? 'falhou' : measured.length ? 'revisar' : 'passou',
        failed.length ? list(failed) : measured.length ? list(measured.map((f) => f.detail)) : unsure.length ? `${unsure.length} texto(s) medidos por pixel` : '');
      if (width === 1280) {
        await scrollTo(page, 0);
        const focus = await invisibleFocus(page);
        add('Foco por teclado', where, focus.bad.length ? 'falhou' : focus.total ? 'passou' : 'N/A',
          focus.bad.length ? `sem indicação visível: ${list(focus.bad)}` : `${focus.total} elementos percorridos`);
      }
      await context.close();
    };
    const canvases = async () => {
      // Sem isMobile: com overflow, o zoom automático do mobile deixaria o canvas sempre visível. dpr 3 expõe canvas sem teto.
      const p = await open(browser, url, { viewport: { width: 360, height: 800 }, deviceScaleFactor: 3 });
      results.push(...(await auditCanvases(p.page, '360x800', justified)));
      if (usesWebgl) {
        const before = p.pageErrors.length;
        await p.page.evaluate(() => window.__audit.canvases.forEach((r) => r.ctx.getExtension?.('WEBGL_lose_context')?.loseContext()));
        await p.page.waitForTimeout(500);
        await p.page.screenshot({ path: join(outDir, 'context-lost.png'), fullPage: true, scale: 'css' });
        const broke = p.pageErrors.slice(before);
        add('webglcontextlost', '360x800', broke.length ? 'falhou' : 'revisar', broke.length ? list(broke) : 'confira o fallback em context-lost.png');
      }
      await p.context.close();
    };
    const reducedMotion = async () => {
      const { context, page } = await open(browser, url, { viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
      const moving: number[] = [];
      for (const y of await stops(page, 720, 15)) {
        await scrollTo(page, y);
        await page.waitForTimeout(600);
        const first = await page.screenshot();
        await page.waitForTimeout(400);
        if (!first.equals(await page.screenshot())) moving.push(Math.round(y));
      }
      await page.screenshot({ path: join(outDir, 'reduced-motion.png'), fullPage: true });
      add('Movimento reduzido', '1280x720', moving.length ? 'falhou' : 'passou', moving.length ? `ainda há movimento em y=${moving.join(', ')}` : '');
      await context.close();
    };
    const withoutWebgl = async () => {
      if (!usesWebgl) return add('Sem WebGL', '1280x720', 'N/A', 'página não usa WebGL/WebGPU');
      const { context, page, pageErrors } = await open(browser, url, { viewport: { width: 1280, height: 720 } }, disableGpu);
      await walk(page, 720);
      await page.screenshot({ path: join(outDir, 'no-webgl.png'), fullPage: true });
      add('Sem WebGL', '1280x720', pageErrors.length ? 'falhou' : 'revisar', pageErrors.length ? list(pageErrors) : 'confira o fallback em no-webgl.png');
      await context.close();
    };
    await Promise.all([...viewports.map(appearance), canvases(), reducedMotion(), withoutWebgl()]);
    add('Peso do GLB', 'página', glbs.size ? 'revisar' : 'N/A', glbs.size ? `compare com a categoria: ${list([...glbs])}` : 'nenhum .glb carregado');
  } finally {
    await browser.close();
  }
  writeFileSync(join(outDir, 'report.json'), JSON.stringify({ url, date: new Date().toISOString(), justified, results }, null, 2));
  return results;
}

const blocks = (r: Result) => r.status === 'falhou' || r.status === 'exige justificativa';

async function main() {
  const usage = 'Uso: node audit-and-shot.ts <url http(s)> [--out pasta] [--justified lcp,cls,tbt,dpr] [--figma-1440] [--fast]';
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { out: { type: 'string', default: DEFAULT_OUT }, justified: { type: 'string', default: '' }, 'figma-1440': { type: 'boolean', default: false }, fast: { type: 'boolean', default: false } },
  });
  const justified = values.justified.split(',').filter(Boolean);
  if (positionals.length !== 1 || !/^https?:\/\//.test(positionals[0]) || justified.some((j) => !(j in LIMITS))) throw new Error(usage);
  const began = Date.now(), seconds = () => Math.round((Date.now() - began) / 1000);
  const results = await audit(positionals[0], values.out, justified, { figma1440: values['figma-1440'], fast: values.fast });
  for (const r of results) console.log(`${r.status.toUpperCase().padEnd(20)} ${r.check} [${r.where}] ${r.detail}`);
  const n = results.filter(blocks).length;
  console.log(`\n${n ? `${n} item(ns) bloqueiam a entrega` : 'Nada bloqueia a entrega'}; ${results.filter((r) => r.status === 'revisar').length} para revisar. Evidências em ${values.out}/ (${seconds()} s)`);
  if (seconds() > SLOW_SECONDS) console.warn(`Aviso: a auditoria passou de ${SLOW_SECONDS} s. O resultado vale; use --fast durante o ajuste.`);
  // 1 = dentro de um repositório e não ignorado; 0 = ignorado; 128 = fora de repositório.
  if (spawnSync('git', ['check-ignore', '-q', 'report.json'], { cwd: values.out }).status === 1) {
    console.warn(`Aviso: ${values.out}/ não está no .gitignore deste repositório. Nada foi alterado; inclua a pasta ou não a commite.`);
  }
  process.exitCode = n ? 1 : 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === import.meta.filename) {
  main().catch((e) => { console.error(e.message); process.exitCode = 2; });
}
