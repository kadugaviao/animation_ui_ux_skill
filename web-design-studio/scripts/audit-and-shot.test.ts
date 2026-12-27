import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { DEFAULT_OUT, judge, LIMITS, SLOW_SECONDS, THROTTLE, VIEWPORTS, type Result } from './audit-and-shot.ts';
import { BAD_AREA, FADED, LOOP_SECONDS, SCENE_STOPS } from './visual-checks.ts';

const here = import.meta.dirname;
const server = createServer((req, res) => {
  const name = ['/clean', '/broken', '/scenes'].includes(req.url!) ? req.url!.slice(1) : null;
  res.writeHead(name ? 200 : 404, { 'content-type': 'text/html' });
  res.end(name ? readFileSync(join(here, 'fixtures', `${name}.html`)) : '');
});
// Roda a CLI de verdade, para o código de saída também ser testado.
const run = (...args: string[]) => new Promise<{ code: unknown; stderr: string }>((ok) =>
  execFile(process.execPath, [join(here, 'audit-and-shot.ts'), ...args], (e, _, stderr) => ok({ code: e ? e.code : 0, stderr })));
const report = (out: string): Result[] => JSON.parse(readFileSync(join(out, 'report.json'), 'utf8')).results;
let base = '';
before(() => new Promise<void>((ok) => server.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${(server.address() as { port: number }).port}`; ok(); })));
after(() => { server.close(); });

test('limite, teto e justificativa', () => {
  assert.equal(judge('cls', 0.1, []), 'passou');
  assert.equal(judge('cls', 0.2, []), 'exige justificativa');
  assert.equal(judge('cls', 0.2, ['cls']), 'passou');
  assert.equal(judge('cls', 0.26, ['cls']), 'falhou');
  assert.equal(judge('dpr', 2.1, ['dpr']), 'falhou');
});

test('números iguais aos da documentação', () => {
  const doc = readFileSync(join(here, '../references/qa-accessibility.md'), 'utf8');
  const br = (n: number, d: number) => n.toFixed(d).replace('.', ',');
  for (const [w, h] of VIEWPORTS) assert.ok(doc.includes(`| \`${w}x${h}\` |`));
  assert.match(doc, new RegExp(`\\| LCP \\| ≤ ${br(LIMITS.lcp.limit / 1000, 1)} s .*> ${br(LIMITS.lcp.ceiling / 1000, 1)} s`));
  assert.match(doc, new RegExp(`\\| CLS \\| ≤ ${br(LIMITS.cls.limit, 2)} .*> ${br(LIMITS.cls.ceiling, 2)} `));
  assert.ok(doc.includes(`TBT ≤ ${LIMITS.tbt.limit} ms`));
  assert.match(doc, new RegExp(`\\| Download / upload \\| ${br(THROTTLE.downloadKbps / 1000, 1)} Mbps / ${THROTTLE.uploadKbps} Kbps \\|`));
  assert.ok(doc.includes(`| Latência | ${THROTTLE.latencyMs} ms |`) && doc.includes(`| CPU | ${THROTTLE.cpu}× mais lenta |`) && doc.includes(`mediana de ${THROTTLE.runs} execuções`));
  assert.ok(doc.includes(`mais de ${BAD_AREA * 100}% da área`));
  assert.deepEqual(SCENE_STOPS.map(([name]) => name), ['inicio', '25', '50', '75', 'fim']);
  assert.ok(doc.includes('início, 25%, 50%, 75% e fim') && doc.includes(`mais de ${LOOP_SECONDS} s no total`) && doc.includes(`opacidade abaixo de ${br(FADED, 1)}`) && doc.includes(`mais de ${SLOW_SECONDS} s`));
  assert.ok(doc.includes(DEFAULT_OUT) && readFileSync(join(here, '../SKILL.md'), 'utf8').includes('.tmp/web-design-studio/'));
  assert.match(readFileSync(join(here, '../references/web-3d-pipeline.md'), 'utf8'), new RegExp(`\\[1, ${LIMITS.dpr.limit}\\].*até ${LIMITS.dpr.ceiling} `));
});

describe('auditoria no navegador', { concurrency: true }, () => {
test('página limpa: sem bloqueio, sai com 0', { timeout: 180_000 }, async () => {
  const out = mkdtempSync(join(tmpdir(), 'audit-'));
  const { code, stderr } = await run(`${base}/clean`, '--out', out);
  assert.equal(code, 0, stderr + (existsSync(join(out, 'report.json')) ? JSON.stringify(report(out).filter((r) => r.status === 'falhou')) : ''));
  assert.doesNotMatch(stderr, /gitignore/, 'fora de repositório não avisa');
  const results = report(out);
  assert.deepEqual(results.filter((r) => r.status === 'falhou' || r.status === 'exige justificativa'), []);
  for (const [w, h] of VIEWPORTS) assert.ok(existsSync(join(out, `${w}x${h}.png`)));
  assert.ok(results.some((r) => r.check === 'Canvas contínuo' && r.detail.includes('pausa fora da viewport')));
  const contrast = results.filter((r) => r.check === 'Contraste');
  assert.equal(contrast.length, 4);
  for (const r of contrast) assert.ok(r.status === 'passou' && r.detail.includes('medidos por pixel'), `falso positivo: ${JSON.stringify(r)}`);
  assert.ok(results.filter((r) => r.check === 'Desenho escondido').every((r) => r.status === 'passou'), JSON.stringify(results.filter((r) => r.check === 'Desenho escondido')));
  assert.ok(results.some((r) => r.where.includes('CPU 4x') && r.check === 'LCP' && r.status === 'passou'));
  for (const [part] of SCENE_STOPS) assert.ok(existsSync(join(out, `360x800-cena-1-${part}.png`)));
  for (const [w, h] of VIEWPORTS) {
    const at = (check: string) => results.find((r) => r.check === check && r.where === `${w}x${h}`)!;
    assert.ok(existsSync(join(out, `${w}x${h}-folha-1.png`)) && at('Folha de capturas').status === 'info');
    assert.equal(at('Texto na cena presa').status, 'passou', at('Texto na cena presa').detail);
    assert.equal(at('Movimento automático').status, 'passou', at('Movimento automático').detail);
    assert.match(at('Movimento automático').detail, /Pausar animações.*\.drift em loop infinito/);
    assert.doesNotMatch(at('Movimento automático').detail, /enter/, 'entrada finita curta não é loop');
  }
});

test('página com defeitos: acusa cada um, sai com 1 mesmo com justificativa', { timeout: 180_000 }, async () => {
  const out = mkdtempSync(join(tmpdir(), 'audit-'));
  const { code, stderr } = await run(`${base}/broken`, '--out', out, '--justified', 'tbt');
  assert.equal(code, 1, stderr);
  const results = report(out);
  assert.ok(results.some((r) => r.check === 'CLS' && r.status === 'falhou'), 'CLS acima do teto deve reprovar');
  assert.ok(results.some((r) => r.check.startsWith('TBT') && parseInt(r.detail) > LIMITS.tbt.limit && r.status === 'passou'), 'TBT justificado deve passar');
  const flagged = (check: string, detail = '') => results.some((r) => r.check === check && r.detail.includes(detail) && (r.status === 'falhou' || r.status === 'exige justificativa'));
  for (const [check, detail] of [['Scroll horizontal'], ['Contraste'], ['Conteúdo', 'Lorem'], ['Conteúdo', 'vazia'], ['Foco por teclado'],
    ['Console e rede', 'erro plantado'], ['Movimento reduzido'], ['CLS'], ['dpr do canvas'],
    ['Canvas contínuo', 'fora da viewport'], ['Canvas contínuo', 'aba oculta'], ['Sem WebGL']]) {
    assert.ok(flagged(check, detail), `não acusou: ${check} ${detail ?? ''}\n${JSON.stringify(results, null, 1)}`);
  }
});

test('defeitos visuais: desenho escondido, texto ilegível, cortado ou apagado na cena, e loop sem pausa', { timeout: 180_000 }, async () => {
  const repo = mkdtempSync(join(tmpdir(), 'repo-'));
  execFileSync('git', ['init', '-q', repo]);
  const out = join(repo, DEFAULT_OUT);
  const { code, stderr } = await run(`${base}/scenes`, '--out', out, '--fast');
  assert.equal(code, 1, stderr);
  assert.match(stderr, /gitignore/, 'avisa quando a pasta não está ignorada');
  assert.ok(!existsSync(join(repo, '.gitignore')), 'não altera o repositório');
  const results = report(out);
  for (const [w, h] of VIEWPORTS) {
    const at = (check: string) => results.find((r) => r.check === check && r.where === `${w}x${h}`)!;
    const hidden = at('Desenho escondido');
    assert.equal(hidden.status, 'revisar');
    assert.match(hidden.detail, /Botão que esconde.*-topo\.png/, `${w}: ${hidden.detail}`);
    assert.match(hidden.detail, /Texto da cena.*-cena-1-fim\.png/, `${w}: ${hidden.detail}`);
    assert.equal(at('Contraste').status, 'falhou');
    assert.match(at('Contraste').detail, /Texto escuro sobre/);
    const text = at('Texto na cena presa'), moving = at('Movimento automático');
    assert.equal(text.status, 'revisar');
    assert.match(text.detail, /Legenda que sai da tela" cortado .*-cena-1-25\.png/, text.detail);
    assert.match(text.detail, /Legenda que apaga" apagado .*-cena-1-75\.png/, text.detail);
    assert.equal(moving.status, 'revisar');
    assert.match(moving.detail, /\.spin em loop infinito/);
    assert.match(moving.detail, /\.long por 80 s/, 'conta duração x iterações, não o ciclo');
  }
});
});

test('página fora do ar ou uso errado: sai com 2, não aprova', async () => {
  const offline = await run(`${base}/nada`, '--out', mkdtempSync(join(tmpdir(), 'audit-')));
  assert.equal(offline.code, 2);
  assert.match(offline.stderr, /404/);
  assert.equal((await run('nada')).code, 2);
});
