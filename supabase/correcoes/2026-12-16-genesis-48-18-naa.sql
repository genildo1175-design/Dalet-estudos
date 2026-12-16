-- ============================================================================
-- Dalet Estudos — correção de dado: Gênesis 48:18 (ARC)
-- "Nãa assim" -> "Não assim"
-- ----------------------------------------------------------------------------
-- COMO RODAR: cole este arquivo inteiro no SQL Editor do Supabase
-- (Dashboard > SQL Editor > New query) e clique em Run.
--
-- CONFERÊNCIA ANTES (16 dez 2026, pela busca pública do aplicativo):
--   ARC: "Nãa" aparece em 1 versículo só — Gênesis 48:18.
--   CVC: "Nãa" não aparece. Nada a corrigir na CVC.
--
-- RESULTADO ESPERADO:
--   Primeira vez: 1 linha alterada, devolvida abaixo já com "Não assim".
--   Se rodar de novo: 0 linhas (idempotente, não estraga nada).
--   Se devolver 0 linhas na primeira vez, NÃO insista: avise antes,
--   porque o texto na base estará diferente do conferido.
--
-- ESCOPO: toca só a linha de Gênesis 48:18 na versão ARC e só troca
-- "Nãa assim" por "Não assim" dentro do texto. Não apaga nada, não mexe
-- em outra tabela, não contém chaves nem senhas.
-- ============================================================================

update public.verses
set text = replace(text, 'Nãa assim', 'Não assim')
where version = 'ARC'
  and book = 'Gênesis'
  and chapter = 48
  and verse = 18
  and text like '%Nãa assim%'
returning book, chapter, verse, version, text;
