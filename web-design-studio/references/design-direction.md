# Direção visual e DESIGN.md

Carregar na etapa 1. O resultado vai para o `DESIGN.md` do projeto.

## 1. Por que banir não basta

Quando versões iniciais da `frontend-design` baniram Inter, Roboto e gradiente roxo sobre branco, os modelos adotaram outro clichê: fundo creme, serifada display de alto contraste e acento terracota. A lista abaixo só funciona junto com três hábitos: planejar tokens antes, variar a estrutura e auditar depois.

## 2. Lista anti-slop

**Cor e superfície**
- Sem gradiente roxo-para-azul sobre branco.
- Sem texto cinza de baixo contraste sobre fundo colorido.
- Sem card dentro de card.
- Sem glow nem texto em gradiente, salvo justificativa direta do briefing.

**Tipografia**
- Banidas: `Inter`, `Roboto`, `Arial`, `Space Grotesk`.
- Não destaque uma única palavra do título com itálico, negrito ou cor.
- Sem ALL CAPS indiscriminado e sem rótulo decorativo acima de blocos.

**Composição e ícones**
- Sem emoji em interface profissional.
- Sem fila simétrica de três cards centrados com ícone em quadrado arredondado.
- Alterne largura, alinhamento e fundo entre seções consecutivas.

**Redação e código**
- Voz ativa, sentence case, perspectiva do usuário: "Gerenciar notificações", não "Configurar webhook"; "Salvar alterações", não "Enviar".
- Erro explica o problema e a correção, sem desculpa vaga.
- Nenhum comentário que trunque código; nenhuma seção por implementar.

## 3. Regras do DESIGN.md

- **Paleta:** 4–6 hex nomeados, idealmente um acento e dois a três neutros. Componentes usam variáveis CSS; nenhum valor solto. Contraste mínimo de 4.5:1 no corpo e 3:1 em títulos grandes.
- **Tipografia:** no máximo duas famílias, uma display com personalidade ligada ao setor e uma neutra para o corpo. Escala com saltos claros, como 16/24/56 px. Diferencie H1 a H3 por tamanho e peso, não só por cor.
- **Escolha de fonte:** antes de travar, compare no `DESIGN.md` três direções que difiram em eixos distintos: construção (serifada, sem serifa, slab, manuscrita), contraste (traço uniforme ou modulado) e época ou tom. Trocar uma fonte por outra parecida não conta como direção.
  - A primeira que vier à cabeça entra marcada como "óbvia do nicho". Ela só vence com um fato do briefing que não valeria para um concorrente do mesmo setor.
  - Registre em uma linha por que as outras duas perderam.
  - Dispensa a comparação: marca existente, guia de marca ou fonte escolhida pelo usuário. Fontes de fundição fornecidas pelo cliente têm prioridade sobre o Google Fonts.
- **Espaço:** múltiplos de 4 ou 8 px. Medidas avulsas como 13 px são erro. Cuidado com especificidade de seletor que anule margens.
- **Movimento:** curva assinatura, três durações e padrão de entrada.
- **Projeto existente:** leia o `DESIGN.md` e o guia de marca deste projeto, documente o sistema atual e preserve-o; não imponha outro. Não consulte projetos passados.

O arquivo segue formato compatível com Google Stitch, legível por qualquer agente.

## 4. Blocos por modo

| Modo | Blocos |
|---|---|
| Persuade | Hero assimétrico com revelação escalonada, bento de produto, cards empilháveis, botão de confirmação por deslize, seletor de régua, pesquisa ⌘K no cabeçalho |
| Operate | Paleta de comandos ⌘K, alternador dia/noite, tabelas legíveis, formulários, estados vazios que orientam a ação |
| Read | Grade editorial assimétrica com sumário aderente, blocos de código legíveis, demonstrações intercaladas |
| Experience | Vitrine em tela inteira, pilha interativa de projetos, rodapé autoral |

A estética varia com o setor: clínica veterinária, transportadora e escritório de advocacia não compartilham o "visual de tecnologia".

## 5. Skills que podem complementar

Opcionais. Se alguma estiver instalada, o `DESIGN.md` do projeto continua mandando.

| Skill | Aproveitar | Licença |
|---|---|---|
| `frontend-design` (Anthropic) | Duas passagens: plano e autocrítica antes do código | Apache-2.0 |
| `Impeccable` | 62 regras determinísticas; `critique`, `polish`, `typeset`; modos de superfície | Apache-2.0 ("mundos" Pro pagos) |
| `Taste Skill` | Variação de layout por setor; antitruncamento; inspeção em 4 larguras | MIT |
| `UI/UX Pro Max` | Regras de produto, estilo, cor, landing e tipografia | Não confirmada: verificar antes de instalar |
| `Emil Design Engineering` | Durações, curvas e microinterações | Não confirmada: verificar antes de instalar |
