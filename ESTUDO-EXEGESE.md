# Estudo & Exegese — investigação e correção (12 dez 2026)

Pergunta de Genildo: "Na tela de texto bíblico, nas propriedades do
versículo, tem lá Estudo e Exegese. Tá funcionando esse estudo?"

Resposta curta: **o painel do versículo já funcionava com dados reais;
o Laboratório de Exegese, não** — só 3 versículos tinham conteúdo
(demonstrativo) e qualquer outro versículo caía num modelo vazio.
Corrigido ligando o laboratório nas bases reais que já existem.

## O que já funcionava (painel Estudo do Versículo)

- Marcação por cor, favorito, compartilhar, anotação: reais, salvos
  no aparelho (localStorage).
- "Ocorrências neste versículo": Strong reais do interlinear +
  contagens reais + amostras (ex.: Gn 1:1 → H0430 2.598, H0853
  10.978, H1254 54...).
- Referências cruzadas: reais desde a importação OpenBible
  (344.799; Gn 1:1 → 61, topo Jo 1:1–3).
- Grade de ferramentas: Strong e Léxico hebraico/grego reais;
  Ref. cruzadas real. Comentários, Mapas (Atlas) e História
  (Cronologia) chamam RPCs que não existem no Supabase
  (`dalet_commentary_library_search`, `dalet_atlas_slice`,
  `dalet_chronology_slice`) e caem para acervo demonstrativo —
  **não foram mexidos nesta tarefa** (são as bases restantes do
  roteiro). Resumo (Assistente) depende da IA desligada.

## O que era demo/quebrado (Laboratório de Exegese)

- O provider tentava a RPC `dalet_exegesis_dossier`, que **não
  existe** (404 confirmado via anon).
- Só Gn 1:1, Jo 1:1 e Ef 2:8 tinham dossiê — texto fixo no código,
  rotulado "Demonstração estrutural", com só 3–4 palavras e
  referências cruzadas escritas à mão.
- Qualquer outro versículo (ex.: Rm 8:28): modelo estrutural vazio —
  sem palavras no original, sem referências cruzadas, sem comparação
  de traduções; só o texto ARC e campos em branco para o pesquisador.
- Assistência Gemini: chama `/api/exegesis/gemini-assist`; no deploy
  estático da Vercel isso não existe e o erro saía genérico.

## O que foi corrigido

`src/dalet/exegesis/exegesisProvider.ts` — o dossiê agora é montado
das bases reais, em paralelo, cada seção falhando sozinha com estado
honesto:

1. **Texto**: ARC real do Supabase + **comparação ARC × CVC** real.
2. **Palavras no original**: todos os tokens do interlinear do
   versículo (Gn 1:1 = 7, Rm 8:28 = 16), com transliteração,
   morfologia, categoria real, significado em português (primeiro
   sentido da definição PT) e total de ocorrências. Botões
   Strong/Léxico/Morfologia só aparecem em token com Strong.
3. **Referências cruzadas**: reais, top 12 por votos com texto ARC
   (Gn 1:1: 61 no total, Jo 1:1–3 no topo; Rm 8:28: 43, topo
   1Pe 5:10, Tg 1:12, Gn 50:20), com atribuição OpenBible CC BY.
4. **Sintaxe**: sequência morfológica real token a token, dizendo
   honestamente que ainda não há treebank.
5. **Gênero/contextos**: nos 3 exemplos guiados, a análise editorial
   escrita à mão continua, rotulada como amostra guiada, com os
   dados reais por cima. Nos demais versículos, estado honesto:
   "ainda não há base editorial... nada foi inventado".
6. **Fontes bibliográficas**: reais (Strong PT · IA, MorphHB/
   MorphGNT, OpenBible) em vez de "espaço reservado".
7. **IA**: erro honesto explicando que falta o servidor com a chave
   (chave só no servidor, nunca no app) e que o estudo real
   funciona sem IA. `ExegesisLabView.tsx`: rótulo "Exemplos
   guiados", estados vazios honestos.

## Validação

- `npx tsc --noEmit`: 0 erros. `npm run build`: OK (5,87 s).
- Consultas reais via anon conferidas: interlinear Gn 1:1 (7
  tokens, H7225/H1254/H0430/H0853/H8064/H0853/H0776) e Rm 8:28
  (16 tokens, Οἴδαμεν G1492... κλητοῖς G2822); referências cruzadas
  Gn 1:1 (61, Jo 1:1–3 390 votos) e Rm 8:28 (43); Strong G1492 em
  PT ("...saber", Verbo, 296 ocorrências) e H7225 ("o primeiro...",
  Substantivo feminino, 51).
- Sem navegador local: conferência visual após publicar.

## O que continua pendente

- **IA do estudo**: para ligar, falta (1) o servidor Node do Dalet
  rodando em produção (hoje o deploy é só estático; adaptar para
  Vercel Functions é o trabalho de infraestrutura já conhecido) e
  (2) uma chave de IA configurada **só no servidor**
  (`GEMINI_API_KEY` ou provedor gratuito escolhido) — nunca no app
  nem no chat. Sem isso, a assistência responde o estado honesto.
- Base editorial de exegese/comentários (gênero, contexto,
  Matthew Henry etc.) — Fase 4 do roteiro.
- Comentários/Mapas/História da grade: RPCs inexistentes, seguem
  demonstrativos até as bases serem criadas.
- Sintaxe em árvore (treebank) e tradução PT por palavra (Fase 2b).
