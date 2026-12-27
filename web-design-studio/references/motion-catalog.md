# Catálogo de movimento

Carregar na etapa 2. Decida nesta ordem: **papel → gatilho → tecnologia**. Uma página com poucos efeitos bem colocados vence uma em que tudo se mexe.

## 1. Papel

| Papel | Responde a | Exemplo |
|---|---|---|
| Feedback | "Funcionou?" | Botão pressionado, campo validado, texto copiado |
| Mudança de estado | "O que mudou?" | Abrir modal, filtrar lista, expandir item |
| Orientação | "De onde veio, para onde foi?" | Miniatura que vira página, menu que nasce do botão |
| Espera | "Está carregando?" | Skeleton ou progresso, só em espera real |
| Ambiente | Dá vida ao lugar | Personagem que reage, fundo sutil |

Sem papel, o efeito sai. Quanto mais vezes a pessoa repete a ação, menor a animação; em ação repetida dezenas de vezes por dia, nenhuma.

## 2. Gatilho, em ordem de preferência

| Família | Usos | Cuidado |
|---|---|---|
| 1. Controle (clique, toque, foco) | Alternância, validação, envio, cópia | Responde na hora; não atrasa a ação |
| 2. Estado e layout | `<dialog>`, `[popover]`, acordeão, abas, filtro, reordenação | O foco do teclado acompanha a mudança |
| 3. Hover e ponteiro | Realce, prévia, inclinação leve | Dentro de `@media (hover: hover)`, espelhado em `:focus-visible` ou `:focus-within`; nunca é o único caminho para uma informação |
| 4. Carregamento | Entrada curta do topo, traço de SVG | O conteúdo já está visível se a animação falhar |
| 5. Navegação | Troca de rota ou de página | Continuidade do elemento em comum |
| 6. Ambiente | Mascote, vídeo ou fonte variável sutis | Pausável; um por tela |
| 7. Scroll | Revelação discreta, progresso | Último recurso; veja a seção 3 |

`(hover: hover)` testa a entrada principal do aparelho; `any-hover` vale até com um mouse secundário e pode trazer o toque duplo de volta ao celular.

## 3. Scroll

**Disparado** (entrar na tela inicia, o tempo conduz): toca uma vez, termina sozinho e serve a conteúdo secundário. Texto principal não espera por ele.

**Preso** (o progresso segue a rolagem, com ou sem cena fixada): exceção.
- **O usuário não pediu scroll:** no máximo uma cena, e só se o progresso espacial explicar o conceito.
- **O usuário pediu scroll:** cumpra, escolhendo o disparado quando ele bastar.
- **Sempre:** a cena abre com um desenho já reconhecível; em qualquer parada o texto está inteiro e legível; a direção e a velocidade da rolagem não mudam; o conteúdo existe também fora da cena; no celular a cena é curta ou vira conteúdo estático.

## 4. Tempo e curva

| Caso | Duração |
|---|---|
| Resposta imediata (toque, alternância) | ~100 ms |
| Maioria das interações | 100–300 ms |
| Mudança grande, modal, painel | 200–400 ms, até 500 ms |

- Saída um pouco mais curta que a entrada. Acima de 500 ms costuma parecer lento.
- `ease-out` ou `cubic-bezier` próprio para entrar e sair; evite `ease-in` na interface.
- `linear` só em progresso contínuo, como barra ou animação conduzida pelo scroll.
- Menu e popover partem de `scale(0.9)` ou mais, nunca de zero, com `transform-origin` no gatilho.
- Dicas em sequência: atraso só na primeira; as seguintes abrem na hora.
- Anime `transform` e `opacity`. Erro não quica.

## 5. Limites de segurança

- **Mais de 5 s:** movimento automático com duração total (duração × iterações) acima disso, ao lado de outro conteúdo, precisa de controle visível para pausar, parar ou ocultar (WCAG 2.2.2, nível A). Vale também para o que começa ao entrar na tela. Conteúdo que se atualiza sozinho precisa do controle mesmo abaixo de 5 s.
- **Piscadas:** no máximo 3 por segundo.
- **`prefers-reduced-motion: reduce`:** conteúdo completo e parado. No CSS, media query; em Lottie, Rive e WebGL, quadro estático.

## 6. Técnica sem biblioteca

| Recurso | Serve para | Suporte (dez. 2026) |
|---|---|---|
| `@starting-style` | Entrada de quem sai de `display: none` | Baseline 2024 |
| `transition-behavior: allow-discrete` | Saída antes de `display: none` | Limitado; sem ele, fecha direto |
| `@view-transition` (entre páginas) | Navegação MPA de mesma origem | Baseline desde dez. 2026 |
| `view-transition-class` | Uma regra para uma grade inteira | Baseline 2025 |
| `linear()` | Mola e quique com duração fixa | Amplo |
| `::details-content` | Animar `<details>` nativo | Baseline 2025 |
| `interpolate-size: allow-keywords` | Altura até `auto` | Limitado; sem ele, abre direto |
| `animation-timeline` | Scroll disparado ou preso | Baseline desde out. 2026 |
| Web Animations API | Pausar, inverter, encadear | Amplo |

Baseline recente ainda deixa navegador antigo de fora: o efeito é melhoria, nunca requisito.

```css
/* Popover: entra, sai e nasce do gatilho */
[popover] { opacity: 0; scale: .95; transform-origin: top left;
  transition: opacity .18s ease-out, scale .18s ease-out, display .18s allow-discrete, overlay .18s allow-discrete; }
[popover]:popover-open { opacity: 1; scale: 1; transition-duration: .24s; }
@starting-style { [popover]:popover-open { opacity: 0; scale: .95; } }

/* Troca de página */
@view-transition { navigation: auto; }

@media (prefers-reduced-motion: reduce) {
  [popover] { transition: none; }
  @view-transition { navigation: none; }
}
```

Precisa de mais do que isto? Leia `references/motion-libraries.md` antes de instalar algo.

*Suporte conferido na MDN em dezembro de 2026, exceto o da Web Animations API. Percentuais, versões e termos mudam: confira a documentação oficial antes de tratar como regra fixa.*
