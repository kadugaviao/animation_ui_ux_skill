# design_agent

Este projeto mantém a skill `web-design-studio/`. Os arquivos dessa pasta são a única fonte da verdade.

- **Para fazer design web:** leia `web-design-studio/SKILL.md` e siga o fluxo.
- **Para alterar a skill:** cada regra vive em um só arquivo. Gates gerais e a ordem de decisão de movimento ficam no `SKILL.md`; decisão e gates de 3D, em `references/web-3d-pipeline.md` §0; números de QA, em `references/qa-accessibility.md` §1; condições de canvas contínuo, em `references/web-3d-pipeline.md` §5. Nos demais, aponte em vez de copiar.
- **Portabilidade:** nada no pacote pode depender de um agente, modelo ou orquestrador específico.
- **Linguagem dos scripts:** TypeScript executado direto pelo Node ≥ 22.18, sem build; só sintaxe apagável (sem `enum` nem `namespace`). Python, via `uv`, só para automação própria do Blender (`bpy`) ou visão computacional local. Núcleo sempre em CLI; MCP é camada opcional.
- **Antes de concluir mudança em `scripts/`:** `npm test` e `npm run typecheck` nessa pasta.
- Os `.md` de `scripts/` e `evals/` são especificação; não implemente sem pedido do usuário.
