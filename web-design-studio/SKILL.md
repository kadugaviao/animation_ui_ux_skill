---
name: web-design-studio
description: Projeta e implementa sites e interfaces web profissionais com direção visual própria (DESIGN.md antes do código), animação (CSS scroll-driven, Motion, GSAP com Lenis, Lottie, Rive), 3D/WebGL/WebGPU e QA em navegador, evitando visual genérico de IA. Use sempre que o pedido for criar ou redesenhar landing page, site, portfólio, hero, dashboard ou componente interativo; animar scroll, transição ou microinteração; adicionar shader, partículas ou modelo GLB; replicar o movimento de um site de referência; tirar a "cara de IA" de uma página; ou retomar um projeto de design a partir de DESIGN.md ou HANDOFF.md, mesmo que o usuário não cite a skill. Não use para backend, API ou banco; correção pontual de CSS ou bug sem decisão visual; vídeo linear (Remotion, Manim, FFmpeg); modelagem 3D sem destino web; app móvel nativo; slides e documentos; gráfico isolado; ou revisão de UI que não peça mudança de código.
---

# Web Design Studio

Modelos convergem para o visual estatisticamente mais comum quando o pedido deixa decisões visuais em aberto. Por isso esta skill fecha a direção visual primeiro, escolhe o motor de movimento mais barato que resolve e só entrega depois de medir no navegador.

Ela é Markdown puro e não depende de um agente, modelo ou orquestrador específico. Os caminhos abaixo são relativos a esta pasta; `DESIGN.md` e `HANDOFF.md` ficam na raiz do projeto do usuário.

**Quem manda, em caso de divergência:** pedido explícito do usuário, depois `DESIGN.md` do projeto, depois este arquivo, depois `references/`. O `DESIGN.md` só relaxa um limite com justificativa escrita, e nunca acima dos tetos de `references/qa-accessibility.md`, que é o único lugar com os números de QA.

## Antes de começar: o que este ambiente permite

Verifique suas ferramentas e use a coluna da direita para o que faltar. Falta de ferramenta muda o meio, não o gate: o que não puder ser verificado é declarado na entrega.

| Capacidade | Se existir | Se não existir |
|---|---|---|
| Ler e gravar arquivos | Carregue só a referência da etapa atual | Peça ao usuário para anexar a referência da etapa e o `DESIGN.md`; devolva os arquivos completos na resposta |
| Terminal | `scripts/audit-and-shot.ts`, `npx playwright test`, `gltf-transform` | Entregue os comandos para o usuário rodar e peça a saída |
| Navegador ou DevTools | Passe técnico e screenshots | Peça screenshots nos 4 viewports de teste; marque o resto como não verificado |
| MCP | Context7 e catálogos | Documentação oficial e catálogos pela web; sem web, declare a versão da lib assumida |

## Fluxo

| # | Etapa | Pronta quando | Carregar |
|---|---|---|---|
| 0 | **Retomar**, se houver `HANDOFF.md` ou `DESIGN.md`. Leia os dois antes de tudo e continue da etapa registrada. | Contrato e pendências entendidos | — |
| 1 | **Direção visual.** Defina produto, público, tarefa central e modo. Sem contexto suficiente, proponha uma direção concreta e confirme. Pesquise referências, ou extraia o sistema existente. Depois critique o plano: "isto serviria para qualquer página genérica?" | `DESIGN.md` preenchido a partir de `templates/DESIGN.template.md` e aprovado nos gates 1–4 | `references/design-direction.md`; `references/market-references.md` para pesquisar |
| 2 | **Plano de movimento.** Para cada animação, escolha o degrau da árvore abaixo. | Seção de movimento do `DESIGN.md` com motor, gatilho, duração e versão reduzida | `references/motion-catalog.md`; `references/web-3d-pipeline.md` só se houver 3D |
| 3 | **Implementar.** Consulte a documentação atual antes de escrever `three/tsl`, `useGSAP`, `motion/react` ou APIs recentes. | Código completo, com tokens em variáveis CSS | `references/mcp-and-tokens.md` |
| 4 | **Handoff**, sempre que trocar de sessão, modelo ou agente. | `HANDOFF.md` a partir de `templates/HANDOFF.template.md` | — |
| 5 | **Fechar em dois passes:** técnico, depois estético. | Gates com evidência; resumo de 3 a 5 linhas e lista do que não foi verificado | `references/qa-accessibility.md` |

**Modos**, que definem a ambição de movimento:

| Modo | Visitante quer | Movimento |
|---|---|---|
| Persuade | Decidir e agir (landing, preços) | Entrada coreografada; 1 CTA dominante por altura de viewport; WebGL só em tech/produto |
| Operate | Completar tarefas (dashboard, admin) | Resposta em 150–300 ms, sem overshoot em erros, sem ornamento |
| Read | Compreender (docs, artigos) | Contido: navegação e foco |
| Experience | Imergir na obra (portfólio, galeria) | Máximo, a serviço da obra; a interface recua |

## Árvore de decisão: movimento

Decida por efeito, não por página, e pare no primeiro degrau que atende. Para subir, escreva no `DESIGN.md` o que o anterior não faz naquele efeito, mesmo que a biblioteca já esteja carregada.

1. **Hover, foco ou mudança rápida de estado?** CSS Transitions/Keyframes ou Web Animations API.
2. **Progresso ou revelação simples ligada ao scroll?** CSS Scroll-Driven Animations (0 KB JS). A cobertura é de cerca de 90%: o conteúdo precisa estar visível e usável sem a animação.
3. **Transição simples entre vistas?** View Transitions. Entre documentos (MPA), o suporte ainda é limitado no Firefox.
4. **React com layout, entrada/saída de elementos ou mola?** Motion, com `LazyMotion` + `m`.
5. **Pinning, scrubbing, timeline encadeada, SplitText ou morph/draw de SVG?** GSAP; em React, com `useGSAP()` + `contextSafe()`. Se houver scroll suave, Lenis ≥ 1.3.26 ligado ao `gsap.ticker`.
6. **Ilustração vetorial?** Pronta do After Effects: dotLottie. Com máquina de estados ou dados vivos: Rive.
7. **Profundidade, shader ou partículas?** Siga a árvore 3D.

## Árvore de decisão: 3D

1. O modo é Experience, ou Persuade em tech/produto? Se não, não use WebGL.
2. Um WebP/AVIF, SVG ou vídeo comunica o mesmo? Use-o.
3. Fundo ou hover: shader. Partículas: `three.quarks` com `target: 'mobile'`. Objeto: GLB pelo pipeline.
4. Escreva o fallback estático antes da cena.

## Hard gates

Falhou um gate, a etapa não terminou. Nunca marque como aprovado o que não foi verificado.

**Direção visual**
1. Nenhum JSX, HTML ou CSS de interface antes de existir `DESIGN.md` com 4–6 cores hex nomeadas, no máximo duas famílias tipográficas, espaçamento em múltiplos de 4 ou 8 px, as constantes de movimento e a comparação de três direções tipográficas (dispensada se a marca ou o usuário já definiu a fonte).
2. Fontes banidas: `Inter`, `Roboto`, `Arial`, `Space Grotesk`. Exceção: marca existente ou escolha explícita do usuário.
3. Padrões banidos: gradiente roxo/azul sobre branco; o combo creme + serifada display + terracota; uma única palavra destacada no título; ALL CAPS indiscriminado em rótulos; rótulo decorativo acima de blocos; emoji na interface; card dentro de card; fila simétrica de três cards com ícone em quadrado arredondado; glow ou texto em gradiente que o briefing não peça.
4. Seções consecutivas variam largura, alinhamento e fundo. Bloco copiado de catálogo é reescrito com as cores, curvas e durações do `DESIGN.md`.

**Movimento e performance**
5. `prefers-reduced-motion` tem versão estática em toda animação: media query no CSS, `gsap.matchMedia()` no GSAP, quadro estático em Rive/Lottie.
6. Um único loop de animação conduz o scroll. Dois `requestAnimationFrame` concorrentes brigam pela posição. A ligação de Lenis com GSAP ou Motion está em `references/motion-catalog.md`.
7. Canvas usa `frameloop="demand"` com `invalidate()`. Animação contínua só se cumprir todas as condições de `references/web-3d-pipeline.md` §5; fora delas, pergunte antes de implementar. O `<canvas>` tem dimensões reservadas (zero CLS) e o WebGL inicia adiado para não atrasar o LCP.
8. Sem WebGL/WebGPU, ou após `webglcontextlost`, a página mostra fallback estático (WebP/AVIF ou SVG).
9. Nenhum `.glb` gerado por IA vai para a pasta pública (ex.: `public/models/`) sem `gltf-transform inspect` e otimização. Nunca use `--texture-compress auto`. Proteja malhas skinned e morph targets. O peso final respeita o limite da categoria do modelo.
10. Ferramentas de debug como `Tweakpane` só com `NODE_ENV === 'development'`, fora do bundle de produção.

**Conteúdo e acessibilidade**
11. Contraste mínimo de 4.5:1 no corpo e 3:1 em títulos grandes; `:focus` visível por teclado; interação de hover com equivalente no toque.
12. QA nos 4 viewports obrigatórios: `360x800`, `768x1024`, `1280x720` e `1920x1080`. Zero scroll horizontal. LCP, INP e CLS dentro dos limites de `references/qa-accessibility.md`. Com a página parada, nenhum botão ou texto esconde parte de um desenho, inclusive no início, meio e fim de cenas presas.
13. Código sem truncamento nem placeholder. Texto em voz ativa e sentence case, na perspectiva do usuário; erros dizem o problema e a correção.

**Tokens, licenças e continuidade**
14. QA por CLI (`scripts/audit-and-shot.ts` ou `npx playwright test`), não por Playwright MCP: cerca de 27k contra 114k tokens. Chrome DevTools MCP sempre com `--isolated` e `--no-performance-crux`, sem contas pessoais.
15. Confira a licença antes de adotar lib, modelo ou asset. Três que mordem: GSAP é grátis, mas não é MIT e proíbe uso em editores visuais concorrentes da Webflow; Meshy grátis exige CC BY 4.0; os pesos do Hunyuan3D 2.1 excluem UE, UK e KR.
16. Ao retomar, o `DESIGN.md` está congelado e o contrato técnico do `HANDOFF.md` vale. Mudar qualquer um exige aprovação do usuário.

**Arquivos temporários:** capturas, scripts de teste e relatórios ficam em `.tmp/web-design-studio/`, na raiz do projeto do usuário. Não grave em `/tmp`, que muitos ambientes bloqueiam, nem nesta pasta da skill (a exceção é o `npm install` em `scripts/`). Não precisa apagar a pasta: diga na entrega que ela existe. Se o projeto for um repositório git que não ignora `.tmp/`, avise o usuário em vez de alterar o `.gitignore`.

Em `scripts/`, só o `audit-and-shot.ts` está implementado (`visual-checks.ts` é parte dele). Os arquivos `.md` de `scripts/` e `evals/` são especificações: até serem implementadas, siga o procedimento manual das referências.
