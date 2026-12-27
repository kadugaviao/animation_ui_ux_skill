# DESIGN.md: Quintal

Status: congelado em 2026-12-26. Depois de congelado, só muda com aprovação do usuário.

## Produto
- Produto e setor: clínica veterinária de bairro, cães e gatos, em uma casa com quintal no Água Verde, Curitiba.
- Público: tutores que moram perto, escolhendo clínica pela primeira vez, quase sempre no celular.
- Tarefa central do visitante: agendar uma consulta pelo WhatsApp.
- Modo: Persuade
- Direção em uma frase: um mural de piso de caquinho, o piso dos quintais brasileiros, sobre parede verde-água (o nome do bairro). Os cacos montam a casa, o gato, o cachorro e os 40 minutos da consulta.

## Referências
Culturais, sem site de referência: piso de caquinho (cacos vermelhos com amarelo e preto), parede caiada, letreiro popular pintado à mão, laranjeira (a rua da clínica).

## Cor (6 hex)
| Token | Hex | Uso | Contraste |
|---|---|---|---|
| agua | #BCE0D3 | Fundo do hero e da equipe, focinhos | folha: 9+:1 |
| cal | #F6FAF7 | Fundo claro, texto sobre escuro | folha: 12+:1 |
| folha | #12362E | Texto, gato, fundo escuro | — |
| caco | #B4341F | Ação principal, cachorro, telhado | cal: 5.5+:1 |
| caco-escuro | #8A2616 | Sombra do vermelho, hover | cal: 8+:1 |
| amarelo | #F0B429 | Olhos do gato, muro, laranjas, minutos, fundo da guia | folha: 7+:1 |

## Tipografia (2 famílias)
| Direção | Construção, contraste, época ou tom | Fato do briefing que sustenta | Vence ou perde, e por quê |
|---|---|---|---|
| 1 (óbvia do nicho): Nunito / Baloo | Sem serifa arredondada, uniforme, tom infantil | Nenhum que não valha para qualquer pet shop | Perde: é a voz de todo concorrente |
| 2: Young Serif | Serifada, modulada, tom editorial | Desde 2014 | Perde: distante e perto do clichê serifa + vermelho |
| 3: Londrina Solid | Recortada à mão, uniforme, letreiro de rua brasileiro | Casa de bairro, nome Quintal, forma de caco recortado | Vence: parece cortada do mesmo material do mural |

| Papel | Família e licença | Tamanhos | Pesos |
|---|---|---|---|
| Display | Londrina Solid, OFL | 28 / 44–72 / 56–112 px | 400, 900 |
| Corpo | Hanken Grotesk, OFL | 16 / 18 / 20 px | 400–700 |

## Espaço e grid
- Base: 8 px (4 px para ajustes)
- Largura máxima 1280 px; margem lateral de 20 px no celular, 48 px no desktop.

## Ritmo das seções
| Seção | Objetivo | Largura | Alinhamento | Fundo |
|---|---|---|---|---|
| Hero | Dizer o que é e agendar | Mural de ponta a ponta | Texto à esquerda, casa à direita | agua |
| Esperas separadas | Provar o diferencial | Tela inteira, presa | Gato de um lado, cachorro do outro | cal |
| 40 minutos | Mostrar o tempo | Grade 7/5 | Número à esquerda | folha |
| Exames | Tutor junto | Grade 5/7 | Desenho à direita | amarelo |
| Serviços | Achar o motivo | Lista em largura total | Linhas | cal |
| Equipe | Saber quem atende | Nomes em escada | Deslocado | agua |
| Agendar | Montar a mensagem | Grade 5/7 | Título à esquerda | caco |
| Visita e rodapé | Horário e endereço | Grade 7/5 | Esquerda | cal / folha |

## Movimento
- Curva assinatura: cubic-bezier(.2, .8, .2, 1), o caco que assenta.
- Três durações: 160 ms, 280 ms, 700 ms.
- Padrão de entrada: peça desce e assenta no lugar.

| Elemento | Motor (degrau da árvore) | Gatilho | Duração | Versão reduzida |
|---|---|---|---|---|
| Mural do hero | CSS keyframes (1) | Carregamento | 700 ms, em faixas | Mural pronto |
| Cacos separam gato e cachorro | CSS scroll-driven + sticky (2) | Scroll | 160svh de rolagem | Desenho montado, seção sem pino |
| 40 cacos, um por minuto | CSS scroll-driven (2) | Scroll | Passagem da seção | Todos preenchidos |
| Guia desenhada até a mão | CSS scroll-driven (2) | Scroll | Passagem da seção | Guia inteira |
| Nomes da equipe | CSS scroll-driven (2) | Scroll | Entrada na tela | Posição final |
| Botões, links, opções | CSS transitions (1) | Hover, foco, toque | 160–280 ms | Sem deslocamento |

Sem biblioteca de animação e sem 3D.

## Orçamento de QA
- Viewports: 360x800, 768x1024, 1280x720, 1920x1080. Limites padrão da skill.
