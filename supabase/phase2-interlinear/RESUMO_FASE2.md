# RESUMO — Fase 2: interlinear completo

**Data:** 11 dez 2026 · **Status: pronto para rodar no Supabase do Genildo.**
**Trabalho 100% local — nada foi escrito no banco dele.**

## O que foi entregue

O interlinear de **toda a Bíblia** — 443.061 palavras do texto original
(hebraico + grego), cada uma com palavra original, transliteração, número
Strong, lema, morfologia e classe gramatical — pronto para importar.

| Entregável | Caminho |
|---|---|
| Gerador (Python, só stdlib) | `phase2-interlinear/import_interlinear.py` |
| Migration 003 | `phase2-interlinear/migrations/003_interlinear.sql` |
| 45 lotes SQL (Bíblia inteira) | `phase2-interlinear/data/interlinear_part_01.sql` … `part_45.sql` |
| Amostras Gn 1 e Jo 1 | `phase2-interlinear/data/sample_genesis_1.sql`, `sample_john_1.sql` |
| Relatório + hashes SHA-256 | `phase2-interlinear/data/interlinear_import_report.json` |
| Validador local (PGlite) | `phase2-interlinear/validate_phase2.mjs` |
| Documentação | `phase2-interlinear/README_FASE2.md` (este resumo é o executivo) |

## Fontes

- **MorphHB** (Open Scriptures Hebrew Bible) — WLC domínio público;
  lema+morfologia CC BY 4.0.
- **MorphGNT** (SBLGNT v6.12) — texto CC BY 4.0; morfologia CC BY-SA 3.0.
- **Open Scriptures Strong's** (mesma da Fase 1).

## Totais

- **443.061 tokens**: AT 305.507 · NT 137.554 · 31.069 versículos · 66 livros.
- **98,54% com Strong** (436.613 tokens); 6.448 sem Strong, com motivo
  registrado (`no_lexeme` 5.951 · `unresolved` 484 · `ambiguous` 13).
- 1.268 tokens ketiv (com leitura qere registrada); 67 versículos KJV
  fundidos (títulos de salmos); 7 versículos `partial` com numeração WLC.
- Depois do import: `occurrences_count` real no dicionário Strong
  (ex.: H1254 בָּרָא = 54; G3588 ὁ = 19.769; 13.748 verbetes com ocorrências).

## O que a 003 acrescenta

- Colunas `qere_word`, `is_ketiv`, `strong_status` em `interlinear_words`.
- Função `dalet_refresh_strong_occurrences()` (recalcula as ocorrências do
  Strong; sem grant para anon — só o dono roda).
- RPC **`dalet_morphology_search`** — a que o app já esperava; busca por
  palavra/transliteração/lema/Strong, com filtro de classe gramatical.
- `dalet_syntax_analyze` **não** foi criada de propósito: sintaxe exige
  treebank, que essas fontes não trazem. Criar sem os dados seria simular.

## Validação local — 47/47 PASS

PGlite (Postgres em memória): 001+002+003 aplicadas 2x, 15 lotes da Fase 1
+ 45 lotes da Fase 2 carregados, contagens exatas, Strong inválidos = 0,
refs fora do cânone = 0, `token_order` contínuo, Gn 1:1 (7 tokens) e
Jo 1:1 (17 tokens) conferidos token a token, Sl 3:1 fundido = 13 tokens,
refresh e RPCs testados. Detalhes no `README_FASE2.md`.

## O que ainda falta (honesto)

1. **Tradução em português por palavra: NULL em todos os tokens.**
   Nenhuma fonte aberta traz isso. É a **Fase 2b**: alinhar a ARC com o
   texto original ou traduzir os glosses do Strong.
2. Transliteração gerada por regra, **não revisada** (pode ter erros raros).
3. 6.448 tokens sem Strong (motivos documentados no README).
4. Breakdown morfológico estruturado e `verseReferences` dos léxicos
   pendentes (opcionais no contrato do app).
5. Teste final do app contra o Supabase real (pendente desde a Fase 1).

## Próximo passo concreto para o Genildo

1. No **SQL Editor do Supabase**, rodar nesta ordem:
   `003_interlinear.sql` → lotes `part_01` … `part_45` (um por vez) →
   `select dalet_refresh_strong_occurrences();`
2. Conferir com as queries de verificação do `README_FASE2.md`
   (totais 443.061, Gn 1:1 com 7 tokens, H1254 = 54).
3. Opcional: antes dos 45 lotes, aplicar as amostras `sample_genesis_1.sql`
   e `sample_john_1.sql` para ver o formato e testar o app.

Se preferir, o gerador também envia tudo via REST com a `service_role`
(`--direct`) — ver README. O caminho recomendado continua sendo o SQL
Editor, lote a lote, como na Fase 1.
