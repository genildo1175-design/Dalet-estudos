# Leitor — abertura direta na ficha do Strong, seletor de livros por cima de tudo e livro inicial Gênesis 1

Data: 11 dez 2026. Código pronto e validado localmente. **Sem push no GitHub e sem deploy na Vercel** (a publicar pelo fluxo normal, com autorização do Genildo).

## O que Genildo pediu

1. **Painel da palavra clicada tem que abrir igual ao modelo do Strong:** palavra em português menorzinha acima, palavra no original (hebraico ou grego) GIGANTE logo abaixo, e depois, no scroll, informações e ocorrências. Ou seja: clicar numa palavra já abre DIRETO na ficha do Strong dela — a aba "A palavra" continua existindo, mas não é a abertura padrão. Em Rm 11:1, "Deus" tem que abrir G2316 (theos); em Gn 1:1, "princípio" abre H7225.
2. **Seletor de livros continua escondido:** ao clicar, ele fica por trás da tela que sobe (bottom sheet/painel aberto). Corrigir para abrir SEMPRE por cima de qualquer painel. E o livro inicial: primeira vez = **Gênesis 1**; depois = última posição salva (persistência local). Hoje abre em Romanos mesmo na primeira vez.
3. **Achado novo da verificação (Rm 7:2):** clicar em "lei" e abrir a aba "No original (Strong)" carregava G3588 (artigo "o", 19.761 ocorrências), não G3551 ("lei", 193). "marido" também caía em G3588. A aba ignorava a palavra clicada e usava o primeiro token do versículo — mesmo a entrada certa existindo na primeira aba ("lei" já aparecia mapeada como G3551).

## Causa de cada problema

### Problema 1 — o painel abria na aba "A palavra"
O estado inicial do sheet era `mode = 'word'`. A auto-abertura para a ficha do Strong só acontecia quando `suggestedStrongCode` chegava — e só quando o mapeamento por posição passava nas duas travas. Quando o mapeamento falhava (Rm 11:1 e Rm 7:2 falhavam), o painel ficava na aba da palavra, com o português grande e a lista de Strong do versículo. O cabeçalho grande com o português também era fixo, fora da alternância de modo.

### Problema 2a — seletor atrás da tela que sobe (causa raiz)
Duas causas juntas:
1. **Mesma camada de z-index.** O estudo da palavra e o seletor de livros usavam a mesma camada `layer="top"` (z-80). Dois sheets `top` simultâneos disputam a mesma camada e a ordem de montagem no DOM decide quem fica por cima — o seletor perdia.
2. **O estudo da palavra não era fechado ao abrir o seletor.** `openBookSelector()` fechava estudo, pesquisa, tipografia e configurações, mas NÃO fechava o sheet da palavra — então os dois ficavam abertos ao mesmo tempo, na mesma camada.

### Problema 2b — Leitor abria em Romanos
O padrão inicial era fixo em Romanos 8: `getDefaultReaderPosition()` usava o livro `'rom'`, capítulo 8, e `LeituraBiblicaModule.tsx` tinha o mesmo fallback `'rom'`. A persistência da última posição já existia e funcionava (`dalet_reader_position_v1`) — o problema era só o padrão inicial errado.

### Problema 3 (Rm 7:2) — "lei" e "marido" abriam G3588 (o artigo)
Três falhas encadeadas no mapeamento por posição:
1. **Trava de contagem rígida.** O mapeamento só funcionava quando o nº de palavras de conteúdo em PT era igual ao nº de tokens de conteúdo no grego. Em Rm 7:2 são 15 palavras de conteúdo em PT para 11 tokens (o grego tem artigos e repetições que o português não tem) — então o mapeamento devolvia `null`.
2. **Classificação errada de palavras.** `está` virava `esta` ao remover o acento e caía no conjunto de palavras funcionais (demonstrativo "esta"); `é` virava `e` (conjunção). E faltavam funcionais como `porque`, `enquanto`, `ele`, `eu`, `nenhum` — que não correspondem a nenhum token e desalinhavam a contagem.
3. **Fallback para o 1º token do versículo.** Com o mapeamento `null`, o botão da aba "No original" usava `verseTokens[0].code` — o primeiro token do versículo, que em Rm 7:2 é G3588, o artigo "o". O artigo nem é token de conteúdo, mas era ele que abria a ficha.

## O que foi alterado

| Arquivo | Mudança |
|---|---|
| `src/dalet/components/WordStudySheet.tsx` | Abertura padrão agora é SEMPRE a ficha do Strong (`mode='strong'` no reset). Quando os tokens chegam, abre o Strong da palavra clicada; se o mapeamento falhar, abre o 1º token de **conteúdo** (nunca o 1º token do versículo). Cabeçalho: na ficha do Strong o português fica menor (`text-xl`), na aba da palavra continua grande. Botão da aba "No original" usa o mesmo fallback. Estado novo sem Strong: "Consultando o original…" (enquanto carrega) ou mensagem honesta (versículo sem Strong no interlinear) — antes aparecia "Ficha não encontrada… para null". Botão "Trocar livro · ver os 66 livros" dentro do sheet, que abre o seletor por cima. |
| `src/dalet/services/wordStudyService.ts` | Mapeamento em 2 etapas: (1) posição, quando as contagens batem e o glossário confirma; (2) **busca por glossário** — procura tokens cujo significado em inglês contém a palavra; um único código → ele; vários → o mais próximo da posição clicada. Novo helper exportado `firstContentTokenCode()` (1º token de conteúdo, nunca artigo). Correção de `está`/`é` (checagem com acento, antes de normalizar) e novas palavras funcionais (`porque`, `enquanto`, `ele`, `ela`, `eu`, `tu`, `nenhum`, `nada`, `ninguém`, `nunca`…). Novas entradas no glossário PT→EN: `lei`, `marido`, `esposa`, `morrer`, `morto`, `viver`, `vivo`, `livre`, `ligado/ligada`, `esta/estao`, `sujeito/sujeita`, `fica/ficar`. |
| `src/dalet/ui/DaletBottomSheet.tsx` | Nova camada `'max'` (z-100), acima de `'top'` (z-80). |
| `src/dalet/components/ReaderBookSelector.tsx` | Seletor passa de `layer="top"` para `layer="max"` (z-100). |
| `src/dalet/modules/LeituraBiblicaModule.tsx` | `openBookSelector()` agora fecha também o sheet da palavra (`setWordStudy(null)`). WordStudySheet recebe `onOpenBookSelector`. Fallback do livro inicial: `'rom'` → `'gen'`. |
| `src/dalet/services/readerPersistenceService.ts` | `getDefaultReaderPosition()`: Gênesis 1 (antes: Romanos 8). |

Nenhuma correção anterior do Leitor foi desfeita (destaque/compartilhar, seletor por portal, clique na palavra, redesenho no modelo do Strong, topo limpo).

## Como ficou

- **Clicar numa palavra:** o painel já abre DIRETO na ficha do Strong da palavra, com o português pequeno no topo e o original gigante logo abaixo (hebraico 64 px em vinho / grego), seguido de SIGNIFICADOS, OCORRÊNCIAS e REFERÊNCIAS CRUZADAS — só rolagem vertical, sem rolagem horizontal. A aba "A palavra" continua lá, como segunda opção.
- **Seletor de livros:** abre SEMPRE por cima de qualquer painel — camada z-100, acima do estudo da palavra (z-80) e do Estudo do Versículo (z-50) — e fechar os outros painéis ao abrir. Também dá para trocar de livro de dentro do próprio painel da palavra, pelo botão "Trocar livro · ver os 66 livros".
- **Livro inicial:** primeira abertura = Gênesis 1; depois, abre no último livro/capítulo/versículo lido (persistência local que já existia).
- **Rm 7:2:** "lei" → G3551 (as duas ocorrências), "marido" → G0435, "mulher" → G1135, "morrer" → G0599, "livre" → G2673, "viver" → G2198. Nada mais cai no artigo G3588.

## Validação

- `npx tsc --noEmit`: **0 erros.**
- `npm run build`: **OK (5,50 s).**
- **Teste do mapeamento com dados reais do Supabase** (texto ARC da tabela `verses` + tokens da tabela `interlinear_words`, via anon): **19/19 PASS** — Gn 1:1 ("princípio"→H7225, "Deus"→H0430, "criou"→H1254, "céus"→H8064, "terra"→H0776), Jo 1:1 ("Verbo"→G3056, "Deus"→G2316, "princípio"→G0746), Rm 11:1 ("Deus"→G2316), Rm 7:2 ("lei"→G3551 ×2, "marido"→G0435 ×2, "mulher"→G1135, "morrer"→G0599, "livre"→G2673, "viver"→G2198), Rm 8:28 ("sabemos"→G1492, "chamados"→G2822 — esses dois falhavam antes e agora passam pela busca por glossário). O fallback de 1º token de conteúdo em Rm 7:2 é G5220, nunca G3588. Script do teste em `/tmp/test_map2.ts` (não entra no repo).

## O que ficou pendente

1. **Publicação:** push ao GitHub + deploy na Vercel (aguardando autorização do Genildo) e conferência visual no link de teste, no celular: clicar em "Deus" em Rm 11:1 (tem que abrir G2316 com o grego gigante), clicar em "lei" em Rm 7:2 (tem que abrir G3551), abrir o seletor de livros com o painel da palavra aberto (tem que ficar por cima), e abrir o Leitor pela primeira vez (tem que ser Gênesis 1).
2. **Posição já salva no celular do Genildo:** se o aparelho dele já guardou Romanos como última posição (salva a partir do padrão antigo), o Leitor vai continuar abrindo em Romanos — porque agora isso é a "última posição salva", não mais o padrão. Se ele quiser voltar a abrir em Gênesis 1 na primeira vez, basta navegar até Gênesis 1 uma vez (a posição salva passa a ser essa). Em aparelhos novos, abre Gênesis 1 direto.
3. **Mapeamento continua sendo aproximação honesta:** a busca por glossário cobre mais versículos, mas palavras fora do dicionário curto (ex.: "casada" em Rm 7:2) continuam sem mapeamento — nesses casos o painel abre no 1º token de conteúdo do versículo, com a lista de Strong disponível para tocar no certo. O alinhamento exato palavra PT → Strong só vem com a Fase 2b (tradução PT por palavra, hoje NULL em todos os tokens).
