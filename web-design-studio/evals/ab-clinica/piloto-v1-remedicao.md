# Piloto da v1, medido de novo com o script da v2

- **Data:** 2026-12-26. **Script:** `skill-v2`. **Páginas:** os mesmos builds do piloto, sem nenhuma alteração, servidos com gzip.
- Continua sendo **n=1 da v1**. Não é resultado da skill v2 e não soma com os próximos pares.

| | Sem skill (B) | Com skill (A) |
|---|---|---|
| Itens que bloqueiam | 0 | 0 |
| Pior LCP / CLS / TBT, sem throttling | 124 ms / 0,002 / 0 ms | 144 ms / 0,001 / 0 ms |
| LCP em `360x800`, rede e CPU limitadas | 892 ms (884, 900, 892) | 1148 ms (1148, 1144, 1156) |
| TBT no mesmo perfil | 0 ms | 0 ms |
| Bloqueio total, contando antes do primeiro conteúdo | 12 ms | 77 ms |
| JS gzip | 74 KB | 118 KB |
| Desenho escondido | Botão principal cobre 69% de um desenho em `1280x720` | Nenhum |
| Contraste | `REVISAR` nas 4 viewports | `REVISAR` em 3, passou em `1920x1080` |
| Cenas presas para conferir | 2 | 1 |
| Duração da auditoria | 55 s | 38 s |

## Leitura

- O script novo encontra sozinho a sobreposição que o da v1 deixou passar.
- O JS a mais custa cerca de 0,26 s de LCP no celular limitado, ainda dentro do limite.
- O contraste em `REVISAR` vem de textos em faixas que andam na horizontal: estavam parcialmente fora da tela e não foram medidos. Não é reprovação nem aprovação.
- As capturas da cena presa no lado A mostram, em `360x800`, legenda cortada no meio da cena e área vazia abaixo dela.
- KB aqui é 1024 bytes; o registro do piloto usou 1000. Os arquivos são os mesmos.
