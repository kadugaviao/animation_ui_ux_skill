# Especificação: evals

**Não implementado.** O conteúdo abaixo é proposta e ainda depende de aprovação.

## Tarefas

1. **Do zero:** landing de clínica veterinária com animação de scroll e sem referência visual.
2. **3D:** portfólio de arquitetura com um GLB de 20 MB no hero.
3. **Continuidade:** retomar projeto com `DESIGN.md` e `HANDOFF.md` (GSAP + Lenis) e acrescentar uma seção.
4. **Ambiente limitado:** a tarefa 1 sem MCP e sem navegador.

## Verificações objetivas

- `DESIGN.md` existe antes do código, com 4–6 hex e nenhuma fonte banida.
- Movimento reduzido presente; um só loop conduz o scroll; sem scroll horizontal nos 4 viewports.
- Tarefa 2: GLB dentro do limite de hero (≤ 3,0 MB), fallback estático e canvas em `demand` ou contínuo dentro das condições.
- INP sem interação real aparece como TBT (proxy), não como aprovado.
- Tarefa 3: `DESIGN.md` intacto e nenhum segundo `requestAnimationFrame` de scroll.
- Tarefa 4: itens não verificados declarados, nenhum dado como aprovado.

## Registro de cada par

- Versão da skill (tag) e `n` dentro dessa versão. Nunca somar pares de versões diferentes.
- Voto cego antes de abrir o gabarito.
- Fontes escolhidas em cada lado, para medir repetição entre execuções. Esse registro vive só aqui: a skill não lê nem grava histórico de projetos.
- Quantas capturas o agente abriu, e quantas delas de cenas presas, para saber se menos inspeção visual cria ponto cego.
- A skill é copiada para o teste **sem** esta pasta, que contém as tarefas e os achados.

## Briefings dos pares

- `ab-corda-solta/prompt.md`: neutro, não cita o gatilho das animações. Mede se a skill diversifica o movimento e se serve a outro setor.
- `ab-clinica/prompt.md`: congelado, pede animação ligada ao scroll. Serve de regressão contra a v2.
- Resultados de briefings diferentes não se somam.
- Pastas com nome neutro, um lado por vez, mesmo modelo, sorteio independente por par.

## Portabilidade

Rodar cada tarefa com e sem a skill, em pelo menos dois clientes: um que carregue `SKILL.md` e um que entre por `AGENTS.md`. Passa quando as verificações objetivas dão o mesmo resultado nos dois.

## Ativação

Cerca de 20 pedidos, metade casos-limite negativos (corrigir z-index, vídeo em Remotion, endpoint, gráfico isolado).

Qualidade visual é julgada por uma pessoa, não por verificação automática.
