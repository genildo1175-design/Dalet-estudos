# Ligação do Interlinear ao Supabase — 11 dez 2026

**Veredito: o módulo Bíblia Interlinear agora lê os 443.061 tokens do banco real.**

Antes, o módulo mostrava só 2 trechos de demonstração (Gn 1:1 e Jo 1:1).
Agora qualquer versículo da Bíblia pode ser consultado, com os tokens
reais de `interlinear_words`. Nada foi escrito no Supabase e nenhuma RPC
nova foi criada — a consulta é direta à tabela, com RLS de leitura pública.

## Arquivos alterados / criados

| Arquivo | O que mudou |
|---|---|
| `src/dalet/interlinear/interlinearProvider.ts` | **Novo.** Provider no mesmo padrão dos demais (`readSupabaseConfig` com `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`). `getVerse({bookId, chapter, verse})` faz `GET /rest/v1/interlinear_words?book_id=eq…&chapter=eq…&verse=eq…&order=token_order.asc` e mapeia cada linha para `InterlinearWordToken`. |
| `src/dalet/modules/BibliaInterlinearModule.tsx` | Seletores de livro (66 livros, com capítulos corretos), capítulo e versículo, com padrão Gn 1:1. Busca o versículo no Supabase ao trocar a referência; mostra carregamento e erro honesto com botão "Tentar novamente". Quando os dados vêm do banco, o aviso vira **"Interlinear completo · Supabase"**. Os 2 trechos demo continuam **só** como fallback (Supabase não configurado, erro ou versículo sem tokens), com o selo "Conteúdo demonstrativo" de antes. |
| `src/dalet/components/InterlinearWordDetailPanel.tsx` | Ajuste mínimo para tokens reais: "Sem Strong" quando o token não tem código, "Tradução por palavra em português ainda não disponível (Fase 2b)" quando não há tradução, botão do Dicionário só quando há código, e nota linguística com fallback honesto em vez de parágrafo vazio. |

## Comportamento com dados reais (honestidade preservada)

- **Tradução por palavra:** `portuguese_text` é NULL em todos os tokens
  (Fase 2b). O provider deixa `portugueseText` **vazio** — o significado
  lexical em inglês (`lexical_meaning`) NÃO é passado por tradução: ele
  vai para `lexicalMeaning`, onde o painel já o exibe como tal. O cartão
  da palavra mostra "Tradução por palavra indisponível" e o módulo avisa
  no banner.
- **Ordem em português:** `portuguese_order` também é NULL em todos os
  tokens. Ao escolher "Ordem em português", o módulo usa a ordem original
  e avisa: "Ordem portuguesa ainda não disponível no banco (Fase 2b)".
- **Tokens sem Strong:** exibem "Sem Strong" e não abrem o Dicionário.
- **Cliques em Strong, painel de detalhes e RTL do AT:** mantidos como
  estavam.

## Testes (11 dez 2026, contra o Supabase real)

| Teste | Resultado |
|---|---|
| `tsc --noEmit` | **PASS** — 0 erros |
| `vite build` (com as variáveis do Supabase real) | **PASS** — build concluído; URL do Supabase embutida no bundle; o chunk `BibliaInterlinearModule` contém `interlinear_words` e "Interlinear completo · Supabase" |
| App compilado servido (`vite preview`) | **PASS** — `GET /` → 200; chunk do módulo → 200 |
| Gn 1:1 (consulta exata que o módulo faz) | **PASS** — 7 tokens: H7225, H1254, H0430, H0853, H8064, H0853, H0776 |
| Jo 1:1 | **PASS** — 17 tokens, começando G1722, G0746, G1510, G3588, G3056 |
| Sl 23:1 (fora dos demos) | **PASS** — 6 tokens: H4210, H1732, H3068, H7462, H3808, H2637 |
| Rm 8:28 (fora dos demos) | **PASS** — 16 tokens, começando G1492, G1161, G3754 |

Limpeza: servidor de teste parado; nenhuma chave foi guardada em arquivo
do projeto (as variáveis foram passadas só no ambiente do build de teste);
nenhum push ou commit no GitHub.

## O que ficou pendente

1. **Tradução PT por palavra (Fase 2b):** `portuguese_text` e
   `portuguese_order` continuam NULL em todos os tokens. Sem isso, o
   alinhamento em português e a ordem portuguesa não existem de verdade.
2. **Notas linguísticas e referências relacionadas:** os tokens reais
   trazem `linguisticNotes` e `relatedReferences` vazios (esses dados só
   existiam nos trechos demo). O painel mostra "Nota linguística não
   disponível para este token" nesses casos.
3. **Contagem de versículos por capítulo:** o seletor de versículo aceita
   qualquer número ≥ 1; um versículo inexistente retorna 0 tokens e o
   módulo volta ao demo com o aviso correspondente (não quebra, mas não
   valida o limite do capítulo).
4. Não foi feito teste de clique na interface em navegador (o teste foi
   via build + as mesmas consultas REST que o módulo faz); vale conferir
   visualmente no celular no link de teste.
