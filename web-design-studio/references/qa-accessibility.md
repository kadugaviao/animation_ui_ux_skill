# QA técnico, estético e acessibilidade

Carregar na etapa 5. Faça os passes nesta ordem: corrigir erro técnico depois do polimento reabre a estética.

## 1. Limites (fonte única dos números)

### Viewports obrigatórios

| Viewport | Testa |
|---|---|
| `360x800` | Mobile mínimo, estresse de overflow |
| `768x1024` | Tablet |
| `1280x720` | Notebook compacto |
| `1920x1080` | Full HD: largura, backgrounds e área de GPU |

O `DESIGN.md` pode adicionar `1440x900`, ou trocar `1920x1080` por ele, apenas quando houver conferência pixel a pixel com um frame desktop do Figma.

### Performance

Valem quando o `DESIGN.md` não define outro valor. Entre o limite e o teto, só passa com justificativa escrita no `DESIGN.md`. Acima do teto, reprova sempre.

| Métrica | Limite | Meta | Teto |
|---|---|---|---|
| LCP | ≤ 2,5 s | ≤ 2,0 s em página 2D | > 4,0 s reprova |
| INP | ≤ 200 ms | — | > 500 ms reprova |
| CLS | ≤ 0,10 | ≤ 0,05, com dimensões reservadas para `<canvas>`, mídia e fontes | > 0,25 reprova |

**INP em medição local:** sem interação real não há INP. Reporte TBT ≤ 200 ms como proxy, mais um trace interativo no Chrome DevTools MCP (`--isolated`, `--no-performance-crux`). Escreva "TBT (proxy)", nunca "INP aprovado".

### Peso do GLB, já comprimido

Medido depois do `gltf-transform`, com Meshopt + WebP/KTX2.

| Categoria | Limite | Texturas | Teto |
|---|---|---|---|
| Decorativo ou secundário | ≤ 1,5 MB | ≤ 1024 px | > 3,0 MB reprova |
| Hero único | ≤ 3,0 MB | 1024–2048 px | > 5,0 MB reprova |
| Configurador ou cena dedicada, com lazy load | ≤ 5,0 MB por modelo; exige override no `DESIGN.md` | — | > 8,0 MB exige streaming/LOD |

Projeto sem 3D: registre GLB como `N/A`.

## 2. Passe técnico

Com Node ≥ 22.18, o script cobre a maior parte da tabela e salva as evidências. Na pasta `scripts/`, uma vez: `npm install` e `npx playwright install chromium`. Depois, com o site no ar (de preferência o build de produção):

```sh
node scripts/audit-and-shot.ts http://localhost:3000 --out audit-output
```

- Sai com código 0 se nada bloqueia, 1 se algo bloqueia e 2 se não conseguiu auditar.
- `--justified lcp,cls,tbt,dpr` aceita valor entre o limite e o teto. Use só para o que tiver justificativa escrita no `DESIGN.md`.
- `--figma-1440` troca `1920x1080` por `1440x900`, na condição da seção 1.
- `REVISAR` não é aprovação: abra a evidência e decida. Fallback sem WebGL, texto sobre imagem e categoria do GLB sempre exigem olhar.
- O script não verifica: alcance de todos os controles por teclado, equivalente de hover no toque, INP real, CORS de fluxos que dependem de clique e estados após interação.

Sem Node, faça as verificações abaixo à mão.

| Verificação | Aprova quando | Como |
|---|---|---|
| Viewports | Sem quebra nem scroll horizontal nos 4 | `npx playwright test` com screenshots |
| Console e rede | Zero erro de console, CORS e WebGL | Chrome DevTools MCP (`--isolated`, `--no-performance-crux`) ou Playwright |
| Movimento reduzido | Conteúdo completo e estático | Emular `prefers-reduced-motion: reduce` |
| Sem WebGL | Fallback estático visível, também após `webglcontextlost` | Desativar WebGL no navegador; forçar a perda de contexto |
| Canvas contínuo | Cumpre as condições de `references/web-3d-pipeline.md` §5 | Rolar para fora da viewport e trocar de aba; conferir que os frames param |
| Peso do GLB | Dentro da categoria, ou `N/A` | `gltf-transform inspect` |
| Contraste | 4.5:1 no corpo; 3:1 em títulos grandes | Medir os pares do `DESIGN.md` |
| Teclado | Tudo alcançável; `:focus` visível | Percorrer com Tab |
| Toque | Nenhuma função depende só de hover | Emular dispositivo móvel |
| Performance | LCP, INP (ou TBT) e CLS dentro dos limites da seção 1 | Trace ou Lighthouse |
| Conteúdo | Nenhum placeholder ou seção vazia | Busca no código e leitura |

## 3. Passe estético

Abra os screenshots lado a lado com o `DESIGN.md` e responda:
1. Há cor, fonte, espaçamento ou curva que não está no `DESIGN.md`? Remova.
2. Algum item da lista anti-slop voltou durante a implementação?
3. O alinhamento e a hierarquia se mantêm nos 4 viewports?
4. Seções consecutivas variam de fato?
5. Os componentes de catálogos diferentes parecem do mesmo site?

## 4. Checklist de produção

- [ ] `frameloop="demand"` com `invalidate()`, ou canvas contínuo dentro das condições.
- [ ] `<canvas>` com dimensões reservadas e WebGL adiado.
- [ ] `prefers-reduced-motion` em CSS, GSAP, Rive e Lottie.
- [ ] Fallback WebP/AVIF ou SVG sem WebGL/WebGPU.
- [ ] `.glb` comprimido (Meshopt + WebP/KTX2, sem `--texture-compress auto`); vídeo WebM em CDN externa.
- [ ] `Tweakpane` e debug fora do bundle.
- [ ] Licenças de libs, fontes e modelos conferidas.

## 5. Relatar

Para cada verificação: passou, falhou ou não verificado, com a evidência. Sem navegador, o passe técnico fica "não verificado", com os comandos para o usuário rodar.
