# Catálogo de movimento

Carregar na etapa 2. A escolha do motor segue a árvore do `SKILL.md`; este arquivo traz os números e as receitas.

## 1. Três camadas

Toda animação relevante combina:
- **Primária:** o elemento em que o usuário está focado.
- **Secundária:** apoio, como sombra que comprime no clique, ícone que desloca 2 px, conteúdo que surge 100 ms depois do contêiner.
- **Ambiente:** movimento contínuo sutil, ou contramovimento a 20–30% da velocidade, ao fundo. Em `<canvas>`, só dentro das condições de `references/web-3d-pipeline.md` §5.

## 2. Curvas e durações

| Caso | Regra |
|---|---|
| Entrada | Desacelera (ease-out); 30–50% mais longa que a saída |
| Saída | Acelera (ease-in) |
| Microinteração | 150–300 ms |
| Botão tátil | Cerca de 150 ms de pressão + 200 ms de assentamento |
| Sucesso ou erro | 300–400 ms; erro sem overshoot em interfaces Operate |
| Consistência | Curva assinatura em 80% das interações |

**Proibido:** `linear` em deslocamento espacial, exceto quando o scroll conduz o progresso da animação (aí a mão do usuário já dá o ritmo, e outra curva descola o movimento do gesto); mudar só `opacity` em mudança de estado relevante; crescer a partir de escala zero (deslize da margem ou parta de escala próxima); deslocar mais de um terço da tela sem keyframe intermediário.

## 3. Motores

| Motor | Licença | Peso | Melhor uso | Cuidado |
|---|---|---|---|---|
| CSS Scroll-Driven / View Transitions | W3C | 0 KB JS | Progresso, revelação, transição simples | Scroll-driven: 89,12–90,07% (Chrome/Edge 115+, Safari 26.0+, Firefox 159+). MPA limitada no Firefox |
| Motion (ex-Framer Motion) | MIT | ~3,1–4,6 KB com `LazyMotion`, até ~50 KB | Layout, `AnimatePresence`, molas em React | `LazyMotion` + `m` |
| GSAP + plugins | Grátis, proprietária (Webflow) | ~23 KB; ~33 KB+ com ScrollTrigger | Pinning, scrubbing, SplitText, Morph/Draw de SVG | `useGSAP()` + `contextSafe()` em React; veda editor visual concorrente da Webflow |
| dotLottie (`.lottie`) | Formato aberto | ~130–150 KB + ativo | Ilustração pronta do After Effects | Carrega 2–3x mais rápido que o JSON clássico |
| Rive (`.riv`) | Runtimes abertos | ~80–100 KB + ativo | Máquina de estados, data binding, personagens | Poucas instâncias por página, por CPU |

**GSAP:** desde 30/04/2025, após a aquisição pela Webflow, os antigos plugins pagos são gratuitos: ScrollTrigger, ScrollSmoother, MorphSVG, DrawSVG, Flip, MotionPathPlugin, Observer, ScrambleText e o novo SplitText acessível.

**CSS primeiro, efeito por efeito:** scroll-driven cobre cerca de 70–80% das animações simples sem JavaScript. Uma biblioteca já presente na página não autoriza usá-la nos efeitos que o CSS resolve. Para cada efeito que use biblioteca JS, o `DESIGN.md` diz o que o CSS não consegue fazer **naquele efeito**; "a página já usa GSAP" não é justificativa.

## 4. Lenis e o loop único

Use Lenis só se o projeto pedir scroll suave. Versão ≥ 1.3.26. Um motor conduz o loop:

- **Com GSAP:** `lenis.on('scroll', ScrollTrigger.update)`, Lenis avançado pelo `gsap.ticker` e `gsap.ticker.lagSmoothing(0)`.
- **Com Motion:** `frame.setup` da Motion chama `lenis.raf()`, com `autoRaf: false`.

Nunca crie um `requestAnimationFrame` próprio para o Lenis nesses casos. Confirme a assinatura na documentação atual e registre a ligação escolhida no contrato técnico do `HANDOFF.md`.

## 5. Movimento reduzido e toque

| Motor | `prefers-reduced-motion` |
|---|---|
| CSS | Media query que remove ou encurta a animação |
| GSAP | `gsap.matchMedia()` |
| Lottie e Rive | Quadro estático |
| WebGL | Imagem estática |

Todo efeito de hover precisa de equivalente no toque e de estado `:focus` visível.

## 6. Replicar movimento de uma referência

Com navegador headless disponível, a skill Reanimate (`https://github.com/NiazMorshed2007/reanimate`) grava a animação (CSS, WAAPI e, com `--gl`, WebGL/WebGPU/Canvas), gera especificação por frame e compara o resultado em 2 a 5 rondas. Ela é documentada para Claude Code; em outro agente, ou sem ela, registre à mão gatilho, propriedades, duração, curva e atraso a partir de uma gravação de tela.

Adapte ao `DESIGN.md`: reproduza o princípio do movimento, não a identidade do site.
