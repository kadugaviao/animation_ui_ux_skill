# Piloto A/B da clínica: v1, n=1

- **Data:** 2026-12-26. **Skill:** `skill-v1` (`30daecb`), copiada sem `evals/`, que contém a tarefa e as verificações.
- **Pedido:** `prompt.md`, idêntico nos dois lados. **Modelo:** Claude Opus 5.6.
- **Isolamento:** pastas fora do repositório, git próprio, sem configuração de usuário, memória, hooks, MCP nem skills embutidas. Única diferença: a skill.
- **Conta só para a v1.** Não somar com pares de outra versão da skill.

## Voto

**Sem voto cego registrado.** As perguntas 1 a 4 vieram em branco e o gabarito foi aberto a pedido. Só a 5 foi respondida às cegas: no lado B (sem skill), um desenho aparece cortado atrás do botão principal.

## Medições com o script da v1

| | Sem skill (B) | Com skill (A) |
|---|---|---|
| Itens que bloqueiam | 0 | 0 |
| Pior LCP / CLS / TBT, sem throttling | 108 ms / 0,002 / 0 ms | 120 ms / 0,001 / 0 ms |
| JS gzip | 74 KiB | 118 KiB (GSAP + ScrollTrigger) |
| Cores hex no CSS | 29 | 6 |
| Desenho escondido por botão parado | Sim (1280×720, 1366×768 e outros) | Não encontrado |
| Fontes | Sansita + Asap | Sansita + Asap |
| Capturas que o agente abriu | 43 | 11 |
| Permissões negadas | 7 | 10 |
| Turnos / tempo / custo equivalente | 87 / 9 min / US$ 2,29 | 71 / 9 min / US$ 2,45 |

A skill ativou sozinha e o `DESIGN.md` foi escrito antes do código.

## Leitura

- **Ajudou:** disciplina de cor, decisões documentadas, auditoria rodada pelo agente.
- **Não fez diferença:** fontes, contraste, movimento reduzido, fluidez no celular, bloqueios.
- **Atrapalhou:** mais JS, em parte por usar biblioteca num efeito que o CSS resolvia.
- **Não prova:** ganho estético, nem que a skill evitou a sobreposição, pois nenhuma regra da v1 tratava disso.
