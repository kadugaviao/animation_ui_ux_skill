# Web Design Studio

Uma skill para agentes de código criarem sites com direção visual própria, animações que têm função e verificação no navegador antes da entrega.

Agentes costumam cair no mesmo visual: gradiente roxo, três cards iguais, tudo animado no scroll. A skill tenta evitar isso com decisões tomadas antes do código e medidas depois.

## Como funciona

1. **Direção:** o agente escreve um `DESIGN.md` curto com público, cores, tipografia e seções. Sem ele, não começa a interface.
2. **Movimento:** cada animação precisa de um papel. CSS e recursos do navegador vêm antes de bibliotecas, e o scroll é o último gatilho a considerar.
3. **Implementação:** o código segue o que foi decidido no `DESIGN.md`.
4. **Verificação:** um script abre a página em quatro tamanhos de tela, mede e tira capturas. Depois, o agente revisa o visual.

A skill serve para sites, landing pages, portfólios, dashboards e componentes interativos, com ou sem 3D. Não serve para backend, app nativo ou correção pontual de CSS.

## Instalação

```bash
git clone https://github.com/kadugaviao/animation_ui_ux_skill.git
cd animation_ui_ux_skill
```

**Claude Code:** copie a skill para a sua pasta pessoal. Os testes (`evals/`) não fazem parte do uso.

```bash
mkdir -p ~/.claude/skills
cp -r web-design-studio ~/.claude/skills/
rm -r ~/.claude/skills/web-design-studio/evals
```

**Outros agentes:** copie a pasta para o seu projeto e adicione ao `AGENTS.md` o trecho que está em [`web-design-studio/AGENTS.md`](web-design-studio/AGENTS.md).

Para usar o script de verificação, você precisa do Node 22.18 ou mais novo. Na pasta da skill que você copiou:

```bash
cd scripts
npm ci
npx playwright install chromium
```

## Uso

Peça normalmente:

> Crie a landing page de uma oficina de conserto de violões. O visitante deve pedir um diagnóstico pelo WhatsApp.

O script também funciona sozinho. Na raiz do seu projeto, com o site rodando:

```bash
node <pasta-da-skill>/scripts/audit-and-shot.ts http://localhost:5173
```

Ele verifica desempenho, acessibilidade, contraste, rolagem horizontal, textos cortados e movimento reduzido. O relatório e as capturas ficam em `.tmp/web-design-studio/audit/`. Itens marcados como `REVISAR` precisam de olho humano ou do agente.

## Estado atual

O projeto é experimental e está na `skill-v3`. **Ainda não há prova de que a skill melhora o resultado.**

Para descobrir, comparamos sites feitos com e sem ela, com o mesmo pedido e o mesmo modelo, em votação às cegas:

| Versão | Pares | Resultado |
|---|---|---|
| v1 | 1 | Piloto, sem voto válido |
| v2 | 2 | O site sem a skill venceu os dois |
| v3 | 2 | Aguardando votos |

A v3 responde às falhas da v2: instruções mais curtas, menos dependência do scroll e verificação visual mais completa. São poucos testes, avaliados por uma só pessoa. Os registros publicados estão em [`evals/`](web-design-studio/evals/).

## Próximos passos

1. Fechar a votação da v3 e publicar o resultado, seja qual for.
2. Repetir o pedido usado na v2, para ver se a v3 melhorou no mesmo caso.
3. Testar a skill em outros agentes e em tarefas com 3D.

Também há ideias de automação em estudo, como extrair um `DESIGN.md` de um site existente e otimizar imagens e modelos 3D. Elas estão descritas em [`scripts/`](web-design-studio/scripts/), mas ainda não foram implementadas e dependem do resultado dos testes.

## Estrutura

```text
web-design-studio/
├── SKILL.md      fluxo e regras principais
├── references/   guias lidos só quando a etapa pede
├── templates/    modelos de DESIGN.md e HANDOFF.md
├── scripts/      verificação no navegador e seus testes
└── evals/        pedidos, votos e medições das comparações
```

## Desenvolvimento

Leia o [`AGENTS.md`](AGENTS.md) antes de mudar a skill. Se mexer em `scripts/`, rode nessa pasta:

```bash
npm test
npm run typecheck
```
