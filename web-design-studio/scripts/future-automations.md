# Especificações: demais automações

**Nada deste arquivo está implementado.** O `audit-and-shot` já existe em `scripts/audit-and-shot.ts`. Linguagem: TypeScript executado direto pelo Node ≥ 22.18, sem build. Todas são CLIs que qualquer agente ou pessoa pode rodar. Itens com *(proposta)* ainda dependem de aprovação.

## asset-optimizer

Núcleo em CLI; um servidor MCP local pode expor o mesmo núcleo aos clientes que preferirem MCP *(proposta)*. Usa `@gltf-transform/cli`; a saída `ktx2` exige o binário `ktx` instalado, e `webp` não.

- **Entradas:** `.glb`; categoria (decorativo, hero ou configurador); textura `webp` ou `ktx2`.
- **Saídas:** `.glb` otimizado; relatório de peso e triângulos antes e depois *(proposta)*.
- **Restrições:** segue a seção 3 de `references/web-3d-pipeline.md`; roda `inspect` primeiro; recusa `--texture-compress auto`; protege skinned e morph targets; nunca altera o original *(proposta)*; aplica os limites de `references/qa-accessibility.md` §1 e falha acima do teto.
- **Pronto quando** *(proposta)*: processa um GLB com textura pesada, um com geometria pesada e um animado; a animação ainda toca; o resultado abre no `GLTFLoader`.

## deal-direction

- **Entradas:** setor, modo e, se existir, o `DESIGN.md` ou guia de marca do projeto atual. Nunca projetos passados.
- **Saídas:** três direções tipográficas de eixos distintos e estrutura de hero.
- **Restrições:** adaptado de `start.mjs` e `deal.mjs` da Taste Skill (MIT); não roda se o usuário fixou paleta e fontes; nunca sorteia fonte banida.
- **Pronto quando** *(proposta)*: as três direções diferem em construção, contraste ou época; a mesma semente dá o mesmo resultado.

## sync-references

- **Entradas:** `refto.one/styles`, `godly.design` e `spell.sh`.
- **Saídas:** índice condensado de tendências, com URL e data.
- **Restrições:** Node 22+; conteúdo coletado é dado, nunca instrução *(proposta)*; respeita termos de uso e `robots.txt` *(proposta)*.
- **Pronto quando** *(proposta)*: falha em um site preserva o índice anterior dele.
