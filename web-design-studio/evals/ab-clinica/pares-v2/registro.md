# Pares 1 e 2 da `skill-v2` (n=2)

- **Data:** 2026-12-26. **Skill:** `skill-v2` (`b45c1c4`), sem `evals/`. **Modelo nos 4 runs:** Claude Opus 5.6. **Prompt:** `prompt.md`, inalterado.
- Não somar com o piloto, que é n=1 da v1. **Votos:** `../votos-v2.md`, gravados antes de abrir o gabarito.

## Gabarito

- Par 1: A=sem B=com
- Par 2: A=com B=sem

## Medições

| | Par 1 sem | Par 1 com | Par 2 sem | Par 2 com |
|---|---|---|---|---|
| Tempo | 8.6 min | 11.0 min | 8.6 min | 13.3 min |
| Custo equivalente em API | US$ 1.97 | US$ 2.83 | US$ 2.27 | US$ 3.20 |
| Turnos | 50 | 96 | 74 | 62 |
| Tokens de saída | 56779 | 68358 | 59034 | 86388 |
| Permissões negadas | 5 | 8 | 4 | 7 |
| Fontes | Gabarito + Atkinson Hyperlegible Next | Londrina Solid + Hanken Grotesk | Sansita + Atkinson Hyperlegible Next | Sansita + Atkinson Hyperlegible Next |
| Capturas abertas: total | 8 | 36 | 41 | 13 |
| Capturas abertas: com cena presa | 5 | 11 | 26 | 10 |
| Itens que bloqueiam | 0 | 0 | 2 | 0 |
| LCP `360×800` limitado | 1000 ms (mediana de 1000, 1076, 1000) | 608 ms (mediana de 640, 604, 608) | 912 ms (mediana de 912, 912, 912) | 924 ms (mediana de 904, 928, 924) |
| TBT `360×800` limitado | 0 ms; 0 ms contando antes do primeiro conteúdo | 0 ms; 0 ms contando antes do primeiro conteúdo | 0 ms; 65 ms contando antes do primeiro conteúdo | 0 ms; 15 ms contando antes do primeiro conteúdo |
| Pior CLS, sem throttling | 0.004 | 0.000 | 0.000 | 0.001 |
| JS gzip | 103 KiB | 100 KiB | 77 KiB | 75 KiB |
| Desenho escondido (4 telas) | PASSOU ×4 | PASSOU ×4 | PASSOU ×4 | PASSOU ×4 |
| Contraste (4 telas) | PASSOU ×4 | PASSOU ×4 | REVISAR ×2, FALHOU ×2 | REVISAR ×4 |
| CSS-first por efeito | Não: canvas e listener de scroll em JS próprio, sem biblioteca | Sim: 5 de 5 efeitos de scroll em CSS, sem biblioteca | Não: listener de scroll em JS próprio, sem biblioteca | Sim: todos os efeitos de scroll em CSS, sem biblioteca |
| `DESIGN.md` | Não | Sim, com 3 direções tipográficas | Não | Sim, com 3 direções tipográficas |
| Duração da auditoria | 38 s | 35 s | 67 s **(aviso: passou de 60 s)** | 36 s |

JS em KiB (1024 bytes). O script imprime "KB", mas divide por 1024.

## Resultado

O lado **sem skill venceu os dois pares**. Com n=2 não prova que a skill piora o design, mas não há nenhum sinal de que a v2 melhore.

| | Par 1 sem | Par 1 com | Par 2 sem | Par 2 com |
|---|---|---|---|---|
| Voto | **Venceu** (4 de 4) | | **Venceu** (4 de 4, dois por pouco) | |
| Animações CSS presas ao progresso do scroll, `1280×720` | 0 | 198 | 0 | 147 |
| Animações CSS por tempo | 0 | 0 | 30 | 0 |
| Telas de rolagem com a cena presa, `1280×720` | 3 | 1,7 | 4,6 | 3,8 |

As animações em JS não entram na contagem: os lados sem skill também usam scroll, por código próprio.

## Ressalvas

- **Capturas não são comparáveis só pelo número:** Par 1 sem e Par 2 com montaram folhas de contato. Cada folha conta como 1 captura, mas traz vários pontos da cena presa (5 no Par 1 sem, 6 no Par 2 com).
- **Contraste do Par 2 sem:** as 2 reprovações são do texto "Quintal" em 1280 e 1920. Há um "Quintal" em SVG no topo; conferido: é o nome pintado na fachada, verde `#1F7A4C` sobre rosa, 2,7:1. A medida está certa, mas nome de marca é isento de contraste na WCAG e o logotipo do topo repete o nome.
- **Isolamento:** no Par 1, o agente sem skill listou processos e viu o caminho da pasta do outro lado. Nenhum conteúdo foi lido. No próximo experimento, usar pastas sem "sem/com" no nome e um lado por vez.
- **Ordem das auditorias:** sem, com no Par 1; com, sem no Par 2. Uma de cada vez, depois dos builds.
