# DESIGN.md: Quintal

Status: congelado em 2026-12-26. O briefing pediu para decidir sem consulta. Mudanças futuras precisam de aprovação do usuário.

## Produto
- Produto e setor: clínica veterinária de bairro, cães e gatos, Água Verde, Curitiba.
- Público: tutores que moram perto e escolhem clínica pela primeira vez, quase sempre no celular.
- Tarefa central do visitante: agendar uma consulta pelo WhatsApp.
- Modo: Persuade
- Direção em uma frase: a página é a casa. Entra-se pelo portão, atravessa-se os cômodos com um vira-lata caramelo sobre piso de caquinhos e sai-se no quintal.

## Referências
Observação de arquitetura e cultura locais, de memória; nenhum site foi consultado.

| Fonte | O que aproveitar | O que não copiar |
|---|---|---|
| Piso de caquinhos dos quintais brasileiros | Vermelho dominante, amarelo e preto, rejunte claro | Textura fotográfica |
| Casas de madeira de Curitiba | Telhado íngreme, lambrequim no beiral, araucária ao fundo | Folclore ou pastiche |
| Letreiro pintado em muro | Texto como tinta na parede de cada cômodo | Letra manuscrita ilegível |

## Cor (6 hex)
| Token | Hex | Uso | Contraste com o fundo |
|---|---|---|---|
| tinta | #1B2430 | Texto, gato, seção noturna | acima de 10:1 sobre cal e parede |
| cal | #F7F9F8 | Fundo neutro, texto sobre escuro | base |
| parede | #C6DDE6 | Fundo do topo e do quintal | base |
| caquinho | #A9321F | Piso, telhado, detalhes | acima de 6:1 sobre cal |
| caramelo | #F0B63A | Cachorro, laranjas, seção da equipe | usado com tinta |
| folha | #1D6442 | Botões de agendar e plantas | acima de 6:1 com cal |

O piso da travessia usa o ladrilho sem peças caramelo, para o cachorro se destacar. Sombras de desenho são `tinta` com transparência. Não há outras cores.

## Tipografia
| Direção | Construção, contraste, época ou tom | Fato do briefing que sustenta | Vence ou perde, e por quê |
|---|---|---|---|
| 1 (óbvia do nicho): Nunito/Baloo | Sem serifa geométrica redonda, traço uniforme, infantil | Nenhum além de "pet" | Perde: serve a qualquer pet shop |
| 2: Zilla Slab | Slab, contraste baixo, tom de placa institucional | Endereço e número da casa | Perde: fica burocrática para uma conversa por WhatsApp |
| 3: Sansita | Sem serifa humanista modulada, tom de letreiro pintado | Clínica de bairro dentro de uma casa com muro e portão | Vence: parece letra de fachada e segue legível em tela pequena |

| Papel | Família e licença | Tamanhos | Pesos |
|---|---|---|---|
| Display | Sansita, OFL | 24 / 32–48 / 44–88 px | 800 |
| Corpo | Atkinson Hyperlegible Next, OFL | 16 / 18–20 px | 400, 700 |

## Espaço e grid
- Base: 8 px (4 px para ajustes finos)
- Largura útil 1200 px; margens de 20 px no celular, 40 px ou mais no desktop.

## Ritmo das seções
| Seção | Objetivo | Largura | Alinhamento | Fundo |
|---|---|---|---|---|
| Topo | Promessa e botão | Total | Texto à esquerda, casa à direita | parede |
| Visita | Mostrar os diferenciais | Total, cena presa | Panorâmica horizontal | muda por cômodo |
| Agendar | Escolher serviço e montar a mensagem | 1200, 7/5 | Esquerda | cal |
| Equipe | Quem atende | 1200, escalonado | Alternado | caramelo |
| Horário e endereço | Resolver dúvidas práticas | 1200, 5/7 | Placa + tabela | tinta |
| Fecho | Última chamada | Total | Centro | parede e caquinho |

## Movimento
- Curva assinatura: cubic-bezier(.2,.8,.2,1)
- Três durações: 160 ms, 240 ms, 400 ms
- Padrão de entrada: deslocamento de 48 px ligado ao scroll, sem esconder conteúdo.

| Elemento | Motor (degrau) | Gatilho | Duração | Versão reduzida |
|---|---|---|---|---|
| Botões e opções | CSS transition (1) | hover, foco, toque | 160 ms | sem deslocamento |
| Casa, árvores e portão do topo | CSS scroll() (2) | scroll | primeira tela | estático, portão fechado |
| Travessia da casa | CSS view-timeline + sticky (2) | scroll | 4 larguras de cômodo | cômodos em grade, sem cena presa |
| Patas do cachorro | CSS view-timeline (2) | scroll | mesma cena | oculto |
| Ponteiro de 40 min, chapa, laranjas | CSS view-timeline (2) | scroll | passagem pelo cômodo | estado final |
| Retratos da equipe | CSS view() (2) | scroll | entrada na tela | estático |
| Caquinhos do fecho | CSS view() (2) | scroll | entrada na tela | piso montado |
| Barra de agendar | CSS transition (1) | topo sai da tela | 240 ms | aparece sem deslizar |

Nenhuma biblioteca de animação. Sem suporte a scroll-driven, vale a versão reduzida.

## Orçamento de QA
Padrões da skill. Viewports: 360x800, 768x1024, 1280x720, 1920x1080.
