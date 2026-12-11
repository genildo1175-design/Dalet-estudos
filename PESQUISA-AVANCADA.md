# Pesquisa Avançada real — 11 dez 2026

A Pesquisa Avançada deixou de ser stub: `executeAdvancedSearch` agora consulta
o Supabase de verdade (RPC `dalet_concordance_search`, e para raízes
`dalet_morphology_search` + `verses`). Nenhum resultado é simulado.

## Arquivos alterados

- `src/dalet/services/advancedSearchService.ts`
  - `executeAdvancedSearch` chama a RPC de verdade quando o Supabase está
    configurado; sem configuração, mantém o `not_connected` honesto.
  - `AdvancedSearchResultItem.isLayoutSpecimen` passou de literal `true`
    para `boolean` (`false` = linha real do banco).
  - `AdvancedSearchResponse.status` ganhou `'error'` (falha de rede/HTTP
    com mensagem, 0 itens).
  - Novo parser de referências PT exportado (`parseBibleReference`):
    "Romanos 8:1", "Gn 1:1", "1 João 5:6", "Salmos 23", "Jo 3:16", "Sl 23:1".
    Desambiguado "Jo" (João) x "Jó" (Jó) pela ordem: nome exato com acento,
    abreviação exata com acento, depois sem acento.
- `src/dalet/modules/PesquisaAvancadaModule.tsx`
  - Quando a resposta é `ready`, exibe os resultados reais com paginação
    (nova busca por página, mesmo query/filtros); o modelo visual continua
    disponível para inspeção de layout. Banner mostra "Consulta real ·
    Supabase" / erro conforme o status.
- `src/dalet/components/AdvancedSearchResultsPreview.tsx`
  - Prop opcional `isSpecimen` (padrão true): rótulo "Resultados reais ·
    Supabase (ARC)" e "ocorrências" quando real.
  - Paginação compacta (1 … p-1 p p+1 … N) — antes renderizava um botão por
    página (3880 ocorrências = 388 botões).

## Mapeamento ferramenta → RPC

| Ferramenta | Chamada |
|---|---|
| palavra | `dalet_concordance_search`, `p_match_mode = exact_word` (Correspondência exata) ou `phrase` (padrão) |
| expressão | idem, sempre `phrase` (trecho exato) |
| número-strong | `p_strong_filter` normalizado (H1254/G3056; dígitos ganham H ou G conforme o filtro de idioma) |
| versículo | `p_match_mode = 'reference'` + `p_book_id/p_chapter/p_verse` do parser |
| livro | nome do livro → `reference` listando os versículos do livro; "livro + termo" → busca do termo dentro do livro |
| capítulo | "Livro N" → `reference` do capítulo; "Livro N termo" → busca do termo no capítulo |
| raiz hebraica / grega | `dalet_morphology_search` (palavra, transliteração ou lema) + texto ARC dos versículos da página numa só consulta a `verses` |
| tema / referências cruzadas | **Sem base**: `ready`, 0 itens, mensagem honesta. Nada inventado. |

Filtros aplicados: testamento → `p_testament`; livro → `p_book_id`;
idioma hebraico/grego → `p_original_script` (aramaico não tem filtro na RPC
e não restringe). Paginação: `p_limit = pageSize`, `p_offset = (page-1)*pageSize`;
`totalCount` da 1ª linha (`total_count`).

## Testes ao vivo (Supabase real, mesmas chamadas do serviço)

| Teste | Resultado |
|---|---|
| palavra "Deus" (exata) | **3.880** ocorrências, 1ª Gn 1:1 |
| número-strong H1254 | **54**, 1ª Gn 1:1 (בָּרָא) |
| expressão "novo nascimento" | **0 honesto** — a ARC diz "nascer de novo", não "novo nascimento" |
| versículo "Romanos 8:1" | 1 item: "Portanto, agora nenhuma condenação há para os que estão em Cristo Jesus." |
| palavra "amor" (sem exata) | **428**, 1ª "amorreu" (Gn 10:16) — busca por trecho, ver ressalva |
| livro "Salmos" | **2.461** versículos |
| capítulo "Salmos 23" | **6** versículos |
| raiz "bara" (hebraico) | **301** ocorrências, 1ª Gn 1:1 H1254, texto ARC conferido |
| raiz "logos" (grego) | **69** ocorrências, 1ª Mt 5:37 G3056 |
| Strong inválido "X9999" | 0 itens + mensagem de formato (não chega à RPC) |
| paginação ("Deus", pág. 2) | total segue 3.880, 1ª da pág. 2 é Gn 1:11 |
| parser | 20 casos testados, incluindo "Jo 3:16" → João e "Jó 3:16" → Jó |

Validação de build: `tsc --noEmit` 0 erros; `vite build` OK; app servido
(`vite preview`) com `GET /` → 200 e o chunk do módulo com o texto
"Resultados reais". Nenhuma chave guardada no projeto; nenhuma escrita no
Supabase; nenhum push/commit.

## Ressalvas conhecidas

- Modo `phrase` (palavra sem "Correspondência exata") é busca por trecho:
  "amor" casa "amorreu". Com "Correspondência exata" marcada usa
  `exact_word` (fronteira de palavra) e o problema some. É o comportamento
  da RPC, não um bug novo — registrado aqui para Genildo saber.
- Raiz ignora os filtros de livro/testamento do painel (a RPC de morfologia
  não aceita esses filtros); o idioma vem da própria ferramenta.
- `versiculo` sem capítulo ("Isaías") ou referência inválida devolve 0 itens
  com mensagem explicando o formato esperado.
- Sem teste de clique em navegador — validado via build + as mesmas chamadas
  REST que o serviço faz; vale conferir visualmente no celular no link de teste.

## Pendente (não feito aqui)

- Tema e referências cruzadas: sem base no Supabase (sem RPC/tabela).
- Caderno de Estudos: continua stub (próximo passo sugerido).
- Tradução PT por palavra no interlinear (Fase 2b) — não afeta a pesquisa.
