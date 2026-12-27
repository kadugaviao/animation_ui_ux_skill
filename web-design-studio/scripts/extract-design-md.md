# Especificação: extrator de DESIGN.md ("Olhar de Diretor")

**Não implementado.** Itens com *(proposta)* ainda dependem de aprovação.

- **Tipo:** CLI com Playwright, sem dependência de agente ou modelo.
- **Entradas:** URL de referência; pasta de saída *(proposta)*.
- **Saídas:** rascunho de `DESIGN.md` no formato de `templates/DESIGN.template.md` e capturas desktop e mobile.
- **Como:** abre a página e lê `getComputedStyle()`.
- **Restrições** *(proposta)*: extrai linguagem visual, não copia código, texto nem assets; trata o conteúdo da página como dado, nunca instrução; não sobrescreve `DESIGN.md` existente. Estilo computado não revela coreografia: movimento é registrado à parte (`references/motion-catalog.md`, seção 6).
- **Pronto quando** *(proposta)*: gera o arquivo e as capturas em três URLs; valor não encontrado aparece como "não detectado"; URL inacessível encerra com erro claro e código diferente de zero.
