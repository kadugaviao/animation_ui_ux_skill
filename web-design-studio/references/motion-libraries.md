# Bibliotecas de movimento

Leitura obrigatória antes de importar biblioteca JS de animação. Primeiro confirme que `references/motion-catalog.md` §6 não resolve.

**Condição de entrada:** o `DESIGN.md` registra, por efeito, a biblioteca, o peso em KiB gzip e o que o CSS não faz **naquele efeito**. "A página já usa a biblioteca" não é justificativa.

## 1. Escolha

| Necessidade | Opção | Licença | Observação |
|---|---|---|---|
| Lista que entra, sai e reordena | `@formkit/auto-animate` | MIT | Sem configuração; respeita movimento reduzido |
| Layout, saída de elemento e mola em React | Motion | MIT | `LazyMotion` + `m`, para carregar só o necessário |
| Mola em React | React Spring (`@react-spring/web`, 10.x) | MIT | |
| Sequência ou SVG fora de React | Anime.js (5.x) | MIT | |
| Linha do tempo encadeada, texto dividido, `Flip`, morph de SVG | GSAP (3.x) | Gratuita, proprietária (Webflow) | Em React, `useGSAP()` + `contextSafe()`; veda construtor visual concorrente da Webflow |
| Personagem com dados vivos e muitos estados | Rive (`.riv`) | Runtimes abertos | Poucas instâncias por página, por CPU |
| Ilustração pronta do After Effects ou Figma | dotLottie (`.lottie`) | MIT | Também tem máquina de estados |
| Cena dirigida quadro a quadro | Theatre.js | Não conferida | Verifique manutenção e licença |

**Peso aproximado:** Motion ~3–5 KB com `LazyMotion`, até ~50 KB; GSAP ~23 KB, ~33 KB com ScrollTrigger; Rive ~80–100 KB e dotLottie ~130–150 KB, mais o ativo. São valores de pesquisa: meça no build.

**Conferido na fonte em dezembro de 2026:** licenças de AutoAnimate, Anime.js, React Spring, GSAP e dotLottie. O resto vem de pesquisa.

## 2. Scroll suave e o loop único

Use Lenis só se o usuário pedir scroll suave, em versão ≥ 1.3.26. Um único loop conduz o scroll; dois `requestAnimationFrame` brigam pela posição.

- **Com GSAP:** `lenis.on('scroll', ScrollTrigger.update)`, Lenis avançado pelo `gsap.ticker` e `gsap.ticker.lagSmoothing(0)`.
- **Com Motion:** `frame.setup` da Motion chama `lenis.raf()`, com `autoRaf: false`.

Confirme a assinatura na documentação atual e registre a ligação no `HANDOFF.md`.

## 3. Movimento reduzido

GSAP: `gsap.matchMedia()`. Motion: `MotionConfig reducedMotion="user"`. Rive e Lottie: quadro estático.

## 4. Replicar movimento de uma referência

Com navegador headless, a skill Reanimate (`https://github.com/NiazMorshed2007/reanimate`) grava a animação, gera especificação por quadro e compara o resultado. Sem ela, registre à mão gatilho, propriedades, duração, curva e atraso. Reproduza o princípio do movimento, não a identidade do site.
