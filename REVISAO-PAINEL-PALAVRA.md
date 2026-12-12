# Revisão do painel da palavra e das fichas Strong (11 dez 2026)

Pedido de Genildo (print de Gn 1:1, "princípio", H7225): fontes maiores;
itens sem resposta ("Não classificado", raiz não mapeada, derivação em
inglês); ao abrir a tela, a palavra no original com todas as informações,
descendo o scroll sem nada faltando.

## O que mudou no app (pronto para publicar, sem push/deploy)

- **Fontes maiores** em `WordStudySheet.tsx`, `StrongEntryDetailView.tsx`,
  `HebrewLexicalSheet.tsx` e `GreekLexicalSheet.tsx`: um degrau em tudo
  (corpo 14→16/17px, dados da ficha 17px, definição 18px, significados
  18px, ocorrências 17px, títulos maiores). Palavra original continua
  gigante (64px no painel). Sem rolagem horizontal: chips e grades já
  quebravam linha e continuam quebrando.
- **Original gigante visível ao abrir**: o botão "Trocar livro" saiu do
  topo do painel (empurrava o hebraico/grego para baixo da dobra) e foi
  para o fim; o português no cabeçalho da ficha encolheu (20px) e as abas
  ganharam alvo de toque de 44px. Ordem ao abrir e descer o scroll:
  português menor → original gigante com áudio → transliteração →
  Strong/idioma → pronúncia → categoria → raiz/derivação (com botão
  "Abrir Hxxxx" para a raiz) → ocorrências totais → chips do versículo →
  Palavra Viva → SIGNIFICADOS em PT → NOTAS (estado honesto) →
  OCORRÊNCIAS com "Carregar mais" → REFERÊNCIAS CRUZADAS no final →
  Trocar livro.
- **Contagem de ocorrências real na ficha do Dicionário**: a ficha e o
  cartão do Dicionário mostravam 0 e texto antigo ("depende do
  interlinear, Fase 2"). Agora mostram `occurrences_count` real da base
  (ex.: H1254 = 54) e texto atualizado. (`strongLexiconService.ts` mapeia
  `ot/ntOccurrencesCount` → `occurrencesCount`.)

## Migration 007 (Genildo roda no SQL Editor)

`supabase/phase1-pt/migrations/007_categoria_raiz_derivacao.sql`
(idempotente, não apaga nada; validador `validate_007.mjs`, 20/20 PASS
no PGlite):

1. **Categoria real**: classe dominante de cada verbete a partir dos
   443.061 tokens do interlinear (`main_pos`), gravada em
   `part_of_speech`; `pos_category` recebe o balde do filtro
   (Verbo/Substantivo/Adjetivo/Partícula). Substantivos com gênero da
   morfologia ("Substantivo feminino" para H7225; ambos os gêneros
   quando os dois são relevantes) e nomes próprios hebraicos (HNp)
   como "Nome próprio".
   - **13.748 verbetes ganham categoria** (contagem local sobre os
     tokens: Substantivo 8.316, Verbo 3.251, Adjetivo 1.492, Advérbio
     283, Artigo 126, Preposição 79, Partícula 78, Conjunção 73,
     Pronomes 46 — antes do refinamento de gênero/nome próprio).
   - **449 verbetes ficam sem categoria**: não têm nenhum token no
     interlinear (os mesmos com 0 ocorrências). Nada inventado; a tela
     diz isso honestamente.
2. **Raiz**: `root_code` já veio preenchido na importação em **11.231**
   verbetes; a 007 preenche onde estiver NULL e a derivação citar
   código existente (rede de segurança — localmente, 0 casos novos).
   Quem não cita código (ex.: "raiz primitiva") continua sem raiz.
3. **Derivação em português**: `dalet_derivation_pt` traduz os padrões
   frequentes ("from the same as H7218" → "da mesma raiz que H7218",
   "plural of" → "plural de", "a primitive root" → "raiz primitiva"),
   mantendo códigos e palavras originais.
4. **RPCs** (cópia da 006): nota da raiz em PT e sem "não mapeada"
   quando há `root_code`; derivadas com a categoria real da raiz.
   No fim, um SELECT de conferência (esperado: com_categoria 13748,
   sem_categoria 449, com_raiz 11231, categoria_h7225
   "Substantivo feminino").

## Validação

- `npx tsc --noEmit`: 0 erros. `npm run build`: OK.
- `validate_007.mjs` (PGlite): 20/20 PASS — categoria com gênero e
  nome próprio, sem token sem categoria, root_code da derivação,
  derivação PT, RPC com categoria real e nota em PT, idempotência.
- Sem escrita no Supabase, sem push, sem deploy.

## Pendente

1. Genildo rodar a 007 no SQL Editor → conferir o SELECT final e, via
   anon, H7225 com categoria "Substantivo feminino" e derivação PT.
2. Publicar o app (push + deploy) e conferir no celular: fontes,
   original gigante no topo, scroll completo até as referências.
3. NOTAS e REFERÊNCIAS CRUZADAS teológicas seguem sem base real
   (estado honesto) — conteúdo editorial/base futura, como no roteiro.
