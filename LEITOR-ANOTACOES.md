# Leitor — Modo de Anotações (modelo Strong) + correções do commit do AI Studio

**Data:** 12 dez 2026
**Base:** commit `2dabc2b` do Google AI Studio (áudio do capítulo Fase 3A, navegação inferior, painel "Até onde o texto vai"), analisado e corrigido antes de publicar. **Sem push/deploy** — aguardando aprovação de Genildo.

## Correções no commit do AI Studio

1. **Prints removidos:** os 10 PNGs em `public/assets/aistudio/` (2,7 MB) não entraram no código de trabalho; nada em `public/` vai para a Vercel. Ao publicar, eles precisam ser **apagados do GitHub** (o push de publicação tem que incluir a remoção, ou apagar pela interface do GitHub).
2. **Menu completo de volta:** hambúrguer visível no celular em todas as telas (`WorkspaceHeader` sem a restrição à home) e também no Leitor, via novo callback opcional `onOpenMobileMenu` (DaletShell → CentralWorkspace → módulo). Atalho do **Descobrir** (bússola) no cabeçalho do Leitor.
3. **"Trocar livro · ver os 66 livros":** botão textual de largura total (48px) no topo do painel do versículo, além do ícone do cabeçalho do sheet.
4. **Selo de piloto:** "Piloto editorial · não revisado" no topo do painel "Até onde o texto vai" nos 3 versículos piloto (Gn 1:1, Jo 1:1, Ef 2:8), separando redação editorial das provas reais; rodapé renomeado para deixar claro que as fontes citadas não sustentam sozinhas os cartões.
5. **CONTINUIDADE.md:** próximo passo único (Fase 4 — conteúdo editorial), registro do seletor em etapas/grade e do número do versículo → ocorrências restaurado, texto "aguardando envio ao GitHub" removido.

## Modo de anotações (pedido de Genildo, print do Strong)

- Ícone de anotações na tela do texto abre o modo; barra de ferramentas **escura e fixa no topo** da área de leitura: voltar, marcador, 4 cores, borracha, desfazer, anotação escrita e ajuda ("mais opções"), com o texto visível e a navegação inferior intacta.
- **Marcador:** tocar numa palavra destaca só ela; tocar no número destaca o versículo inteiro; tocar de novo na mesma cor apaga. **Borracha:** apaga palavra ou versículo. **Desfazer:** pilha de até 50 ações (destaque de palavra, de versículo e nota).
- **Persistência no aparelho:** destaques de versículo no store existente (`dalet_reader_highlights_v1`); destaques de palavra em novo `dalet_reader_word_highlights_v1` (chave livro:capítulo:versículo:tradução:posição da palavra), mesmo envelope versionado; sincroniza entre abas via evento `storage`. Destaque de palavra continua visível na leitura normal.
- **Anotação escrita:** ferramenta de nota + toque no versículo abre editor em bottom sheet com o texto do versículo; salva no store de notas existente (`dalet_reader_notes_v1`), aparece no ícone de nota no texto e em Salvos, e ao voltar ao versículo. Apagar o texto e salvar remove.
- Sair do modo volta ao Leitor normal sem perder posição, áudio ou painel da palavra (no modo, tocar palavra não abre o estudo da palavra). Sem rolagem horizontal; alvos de toque de 44px na barra.
- **Estado honesto:** tudo fica neste aparelho, sem sincronização (não há login) — dito na barra de ajuda e no editor.

## Decisão registrada

Estrela e ícone de anotações acessíveis na tela do texto: decisão de Genildo (modelo Strong, 12 dez 2026), registrada na regra 7 do CONTINUIDADE.md. Propriedades do versículo continuam só ao tocar no versículo.

## Validação

- `npx tsc --noEmit`: 0 erros. `npm run build`: ver resultado na entrega.
- Sem navegador local: conferir no celular de Genildo após publicar — abrir o modo, destacar palavra e versículo, borracha, desfazer, escrever nota, sair e voltar, áudio tocando durante o modo, sem rolagem horizontal.

## Pendente

- Publicar (push incluindo a **remoção dos prints** do GitHub + deploy + verificação).
- Sincronização de anotações/destaques: depende de login (Fase 5).
- Destaque por palavra é por posição no texto da tradução; trocar de tradução não carrega o destaque da palavra (o de versículo carrega).
