import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { judge, LIMITS, VIEWPORTS, type Result } from './audit-and-shot.ts';

const here = import.meta.dirname;
const server = createServer((req, res) => {
  const name = req.url === '/clean' ? 'clean' : req.url === '/broken' ? 'broken' : null;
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
  assert.match(readFileSync(join(here, '../references/web-3d-pipeline.md'), 'utf8'), new RegExp(`\\[1, ${LIMITS.dpr.limit}\\].*até ${LIMITS.dpr.ceiling} `));
});

describe('auditoria no navegador', { concurrency: true }, () => {
test('página limpa: sem bloqueio, sai com 0', { timeout: 180_000 }, async () => {
  const out = mkdtempSync(join(tmpdir(), 'audit-'));
  const { code, stderr } = await run(`${base}/clean`, '--out', out);
  assert.equal(code, 0, stderr);
  const results = report(out);
  assert.deepEqual(results.filter((r) => r.status === 'falhou' || r.status === 'exige justificativa'), []);
  for (const [w, h] of VIEWPORTS) assert.ok(existsSync(join(out, `${w}x${h}.png`)));
  assert.ok(results.some((r) => r.check === 'Canvas contínuo' && r.detail.includes('pausa fora da viewport')));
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
});

test('página fora do ar ou uso errado: sai com 2, não aprova', async () => {
  const offline = await run(`${base}/nada`, '--out', mkdtempSync(join(tmpdir(), 'audit-')));
  assert.equal(offline.code, 2);
  assert.match(offline.stderr, /404/);
  assert.equal((await run('nada')).code, 2);
});
