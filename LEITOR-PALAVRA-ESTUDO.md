# Estudo da palavra clicada + ocorrências do versículo — Leitor

Data: 11 dez 2026. Pedido de Genildo: clicar numa palavra do versículo abre
um sheet de baixo para cima com tudo que o app tem sobre ela; clicar no
número do versículo abre as ocorrências dos assuntos daquele versículo em
toda a Bíblia.

## Arquivos criados

- `src/dalet/services/wordStudyService.ts` — consultas reais, reutilizando o
  que já existe: `executeAdvancedSearch` (RPC `dalet_concordance_search`),
  `interlinearProvider` (`interlinear_words`) e `fetchStrongEntryFromSupabase`.
  - `searchWordOccurrences`: palavra em português, modo `exact_word`.
  - `searchStrongOccurrences`: código Strong via `numero-strong`.
  - `fetchStrongOccurrenceCounts`: lê `occurrences_count` direto de
    `strong_entries` (coluna é `strong_number`, não `code`).
  - `fetchVerseStrongOccurrences`: tokens do versículo + contagem + 3
    referências de amostra por Strong.
- `src/dalet/components/WordStudySheet.tsx` — conteúdo do sheet da palavra.

## Arquivos alterados

- `src/dalet/modules/LeituraBiblicaModule.tsx` — palavras do versículo
  clicáveis; número do versículo clicável (sempre abre o painel, nunca
  alterna); sheet da palavra (camada `top`, por portal); carregamento das
  ocorrências do versículo quando o painel de estudo abre.
- `src/dalet/components/VerseStudyPanel.tsx` — nova seção "Ocorrências neste
  versículo — em toda a Bíblia" na aba Estudo, com contagem e amostras
  clicáveis por Strong.

## Fluxo

1. **Clicar numa palavra** (ex.: "Deus", "princípio"): abre o bottom sheet
   com rolagem vertical interna. Mostra: o versículo de origem; as palavras
   do versículo no original (tokens do interlinear com Strong e contagem na
   Bíblia); as ocorrências da palavra em toda a Bíblia (total + lista com
   referência e texto, botão "Carregar mais"); botões para Pesquisa Avançada,
   Concordância e Dicionário Strong. Tocar num Strong abre a aba do Strong:
   ficha (palavra original, transliteração, definição) + ocorrências dele em
   toda a Bíblia + outros Strong do versículo. Tocar numa ocorrência pula
   para o versículo no Leitor.
2. **Clicar no número do versículo**: abre o painel "Estudo do Versículo"
   com a seção de ocorrências: cada Strong do versículo com palavra
   original, transliteração, total na Bíblia e até 3 referências clicáveis.
   Tocar num Strong abre o sheet da palavra já na aba dele.
3. Seleção de texto (toque longo) continua funcionando e não abre o sheet.

## Honestidade (o que NÃO foi inventado)

- A palavra clicada **não** é ligada a um Strong por adivinhação: no modo
  `exact_word` a RPC devolve `strong_codes: []` (verificado ao vivo), e a
  tradução por palavra em português ainda não existe (Fase 2b). O sheet
  mostra os tokens reais do versículo e o usuário toca no Strong que quer.
- Comentários, referências cruzadas e temas sobre a palavra ainda não têm
  base no Supabase: o sheet diz isso com todas as letras, sem inventar.

## Validação (11 dez 2026, Supabase real)

- `npx tsc --noEmit`: 0 erros; `npm run build`: OK em 5,45 s.
- "Deus" `exact_word` = **3.880** ocorrências; "princípio" = **91**.
- Gn 1:1: 7 tokens; contagens: H0430 = 2.598, H0776 = 2.504,
  H0853 = 10.978, H1254 = 54, H7225 = 51, H8064 = 421.
- H1254 via concordância = 54; amostras Gn 1:1, Gn 1:21, Gn 1:27.
- Correção encontrada no teste: a coluna de `strong_entries` é
  `strong_number` (não `code`) — o serviço já foi corrigido e revalidado.

## Pendente

- Teste de toque no navegador/celular (só build + chamadas reais): confirmar
  no link após o deploy — clicar em "Deus" em Gn 1:1, clicar no número do
  versículo, carregar mais ocorrências.
- Tradução PT por palavra (Fase 2b) permitiria ligar a palavra clicada ao
  Strong certo automaticamente; hoje isso é manual, pelo toque no token.
- Sem push/commit no GitHub nem deploy na Vercel (aguardando revisão).
