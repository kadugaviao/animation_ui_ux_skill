---
name: web-design-studio
description: Projeta e implementa sites e interfaces web profissionais com direção visual própria (DESIGN.md antes do código), animação e microinteração (CSS nativo, View Transitions, Motion, GSAP, Lottie, Rive), 3D/WebGL/WebGPU e QA em navegador, evitando visual genérico de IA. Use sempre que o pedido for criar ou redesenhar landing page, site, portfólio, hero, dashboard ou componente interativo; animar scroll, transição ou microinteração; adicionar shader, partículas ou modelo GLB; replicar o movimento de um site de referência; tirar a "cara de IA" de uma página; ou retomar um projeto de design a partir de DESIGN.md ou HANDOFF.md, mesmo que o usuário não cite a skill. Não use para backend, API ou banco; correção pontual de CSS ou bug sem decisão visual; vídeo linear (Remotion, Manim, FFmpeg); modelagem 3D sem destino web; app móvel nativo; slides e documentos; gráfico isolado; ou revisão de UI que não peça mudança de código.
---

# Web Design Studio

Pedido aberto puxa para o visual mais comum. Feche a direção antes, use o movimento mais simples que cumpre um papel e só entregue depois de medir no navegador.

Caminhos relativos a esta pasta; `DESIGN.md` e `HANDOFF.md` ficam na raiz do projeto do usuário.

**Quem manda:** pedido do usuário, depois `DESIGN.md`, depois este arquivo, depois `references/`. O `DESIGN.md` só relaxa um limite com justificativa escrita, nunca acima dos tetos de `references/qa-accessibility.md`.

**Sem terminal, navegador ou web:** peça ao usuário a saída ou os screenshots e declare o que ficou sem verificar. Falta de ferramenta não dispensa o gate.

## Fluxo

Carregue só a referência da etapa atual. Duas leituras são obrigatórias:
- **Antes de escrever `<canvas>`, WebGL/WebGPU ou usar `.glb`:** `references/web-3d-pipeline.md`.
- **Antes de importar biblioteca JS de animação:** `references/motion-libraries.md`.

| # | Etapa | Pronta quando | Carregar |
|---|---|---|---|
| 0 | **Retomar**, se houver `HANDOFF.md` ou `DESIGN.md` | Pendências entendidas | — |
| 1 | **Direção.** Público, tarefa central, modo. Critique: "isto serviria para qualquer página genérica?" | `DESIGN.md` curto, pelo `templates/DESIGN.template.md` | `references/design-direction.md` |
| 2 | **Movimento.** Papel, gatilho, tecnologia | Tabela de movimento no `DESIGN.md` | `references/motion-catalog.md` |
| 3 | **Implementar.** Consulte a documentação atual de API recente | Código completo, tokens em variáveis CSS | `references/mcp-and-tokens.md` só para usar MCP |
| 4 | **Fechar:** passe técnico, depois estético | Gates com evidência; resumo de 3 a 5 linhas e o que não foi verificado | `references/qa-accessibility.md` |

Ao trocar de sessão ou agente, preencha `templates/HANDOFF.template.md`. Dúvida de usabilidade, norma ou padrão: `references/trusted-sources.md`. Pesquisa visual: `references/market-references.md`.

**Modos:** Persuade (decidir: uma ação dominante por tela), Operate (tarefa: resposta rápida, sem ornamento), Read (compreender: movimento contido), Experience (imergir: movimento a serviço da obra).

## Movimento

1. **Função primeiro.** A página informa e permite a ação principal sem nenhuma animação.
2. **Papel.** Feedback, mudança de estado, orientação, espera ou ambiente. Sem papel, o efeito sai.
3. **Gatilho, nesta ordem:** interação, carregamento, navegação, ambiente pausável, scroll por último.
4. **Tecnologia.** CSS e APIs do navegador primeiro. Biblioteca só com o motivo daquele efeito e o peso em KiB gzip no `DESIGN.md`.

**Scroll:** sem pedido, prenda ao scroll no máximo uma cena, e só se o progresso explicar o conceito. Se o usuário pedir scroll, cumpra. Nos dois casos, o desenho é reconhecível e o texto fica inteiro em qualquer parada.

**3D:** só em Experience, ou Persuade de tech/produto, quando imagem, SVG ou vídeo não comunicam o mesmo.

## Hard gates

Falhou um gate, a etapa não terminou. Nunca aprove o que não verificou.

1. Nenhum código de interface antes do `DESIGN.md`, com 4–6 cores hex, até duas famílias tipográficas, espaço em múltiplos de 4 ou 8 px e plano de movimento. Ao retomar, ele está congelado: mudar exige aprovação.
2. Fontes banidas, salvo marca ou pedido: `Inter`, `Roboto`, `Arial`, `Space Grotesk`.
3. Padrões banidos: gradiente roxo/azul; creme + serifada display + terracota; uma palavra destacada no título; ALL CAPS em rótulos; rótulo decorativo acima de blocos; emoji na interface; card dentro de card; três cards iguais com ícone; glow ou texto em gradiente.
4. Cada seção traz informação nova, sem repetir símbolo nem mensagem, e varia largura, alinhamento ou fundo em relação à anterior.
5. `prefers-reduced-motion` tem versão completa e estática. Movimento automático acima de 5 s ao lado de conteúdo tem controle de pausa.
6. Contraste de 4.5:1 no corpo e 3:1 em títulos grandes; `:focus` visível; nada depende só de hover.
7. QA nos 4 viewports e limites de `references/qa-accessibility.md`, por `scripts/audit-and-shot.ts`. Sem scroll horizontal; nenhum texto ou botão esconde parte de um desenho.
8. Com canvas, WebGL/WebGPU ou `.glb`, valem todos os gates de `references/web-3d-pipeline.md`.
9. Código sem truncamento nem placeholder. Texto na perspectiva do usuário; erro diz o problema e a correção.
10. Licença conferida antes de adotar lib, fonte, modelo ou asset.

**Temporários:** tudo em `.tmp/web-design-studio/`, na raiz do projeto. Não apague; cite na entrega. Se o git não ignorar a pasta, avise em vez de mudar o `.gitignore`. Os `.md` de `scripts/` são especificação, não ferramenta pronta.
