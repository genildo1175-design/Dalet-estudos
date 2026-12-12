# Correção — Estudo da palavra clicada (Strong sugerido + seção destravada)

Data: 11 dez 2026. Link: https://dalet-estudos.vercel.app/ (publicação pendente).

## Problema 1 — Strong pré-selecionado errado

Ao clicar em "Deus" em Gn 1:1 e abrir a aba "No original (Strong)", o
Strong pré-selecionado era H7225 ("princípio") e não H0430 (Elohim).
Causa: a aba abria sempre no 1º token do versículo (`verseTokens[0]`),
porque o banco não tem alinhamento palavra PT → Strong
(`portuguese_text` NULL em todos os tokens — Fase 2b; a RPC exact_word
não devolve `strong_codes`).

### Correção — mapeamento por posição com duas travas

Novo `mapClickedWordToStrong` em `src/dalet/services/wordStudyService.ts`
(puro, testado em `/tmp/test_word_mapping.mjs` — 18/18 PASS com dados
reais do Supabase):

- O Leitor marca o índice da palavra clicada entre as palavras de
  conteúdo do versículo (`splitVerseWords`, mesma divisão de antes;
  artigos, preposições, conjunções e pronomes não contam).
- Tokens de conteúdo do interlinear, em `token_order`, pulando tokens
  sem Strong, o marcador H0853 ('ēt) e classes puramente funcionais
  (artigo, conjunção, preposição, partícula).
- **Trava 1 — contagens iguais:** nº de palavras de conteúdo em PT tem
  que ser igual ao nº de tokens de conteúdo.
- **Trava 2 — glossário:** o `lexical_meaning` em inglês do token
  mapeado tem que conter a tradução em inglês da palavra clicada
  (dicionário curto `PT_TO_EN_GLOSS`, ~50 palavras frequentes).
- Se qualquer trava falhar, devolve `null` e o painel cai para o
  comportamento atual (1º Strong). Nada é inventado.
- O sheet mostra o aviso: "Strong sugerido pela posição da palavra —
  aproximação; o alinhamento palavra por palavra ainda não foi revisado
  (Fase 2b)".

### Validado ao vivo (dados reais do Supabase, 11 dez 2026)

| Caso | Resultado |
|---|---|
| Gn 1:1 "Deus" → H0430 | ✓ |
| Gn 1:1 "princípio" → H7225, "criou" → H1254, "céus" → H8064, "terra" → H0776 | ✓ |
| Jo 1:1 "Deus" (1ª) → G2316, "Verbo" (1º) → G3056, "princípio" → G0746, "era" → G1510 | ✓ |
| Jo 1:1 2º "Deus" e 3º "Verbo" → null | ✓ (ordem grega invertida: "theos ēn ho logos") |
| Rm 8:28 "sabemos" → G1492, "chamados" → G2822 | ✓ |
| Rm 8:28 "Deus", "coisas", "propósito" → null | ✓ (glossário rejeita; "todas" é palavra funcional) |

## Problema 2 — seção "Palavras deste versículo no original" travada

Ficava presa em "Consultando o interlinear…" e nunca carregava.
Causa raiz: `fetchVerseStrongOccurrences` fazia UM `Promise.all` com
uma busca de concordância por Strong e só devolvia quando TODAS
terminassem — a mais lenta (H0853, 10.978 ocorrências, ~3,5 s) travava
a seção inteira, sem timeout e sem botão de tentar de novo. Em conexão
lenta de celular, parecia travada para sempre.

### Correção — carregamento em duas etapas

- Novo `fetchVerseStrongTokens`: interlinear + contagens de
  `strong_entries` (caminho rápido, ~1 s medido ao vivo para Gn 1:1).
  A seção renderiza assim que isso volta.
- Novo `enrichOccurrencesWithSamples`: amostras em segundo plano, cada
  código com teto de 8 s (`fetchStrongSamples`); quem estourar fica sem
  amostras, sem bloquear os demais nem a tela.
- Erro honesto com botão "Tentar de novo" se o interlinear falhar.
- Aplicado nos dois lugares que usavam a função antiga: `WordStudySheet`
  e o efeito do painel de estudo em `LeituraBiblicaModule` (a função
  antiga foi removida).

## Arquivos alterados

- `src/dalet/services/wordStudyService.ts` — `fetchVerseStrongTokens`,
  `fetchStrongSamples`, `enrichOccurrencesWithSamples`,
  `splitVerseWords`, `isPortugueseFunctionWord`,
  `mapClickedWordToStrong`, `PT_TO_EN_GLOSS`.
- `src/dalet/components/WordStudySheet.tsx` — `wordContentIndex` no
  contexto, carregamento em duas etapas, erro + retry, aba "No original"
  abre no Strong sugerido, aviso de aproximação.
- `src/dalet/modules/LeituraBiblicaModule.tsx` — palavras renderizadas
  via `splitVerseWords` (mesma divisão de antes), `openWordStudy` passa
  `wordContentIndex`, efeito do painel em duas etapas.

## Validação

- `npx tsc --noEmit`: 0 erros. `npm run build`: OK em 5,89 s.
- Mapeamento: 18/18 PASS (`/tmp/test_word_mapping.mjs`, dados reais).
- Caminho rápido Gn 1:1 ao vivo: interlinear 0,57 s + contagens 0,46 s
  ≈ 1 s (antes, ~3,5 s travado na amostra mais lenta).
- Sem push/commit no GitHub, sem deploy na Vercel, sem escrita no
  Supabase. Correções anteriores do Leitor intactas.

## Pendente

- Teste de toque no navegador/celular (só build + chamadas reais):
  clicar em "Deus" em Gn 1:1 → aba "No original" já abre em H0430;
  seção "Palavras deste versículo" carrega em ~1 s.
- A ligação automática exata palavra PT → Strong só será possível com
  a tradução PT por palavra (Fase 2b).
