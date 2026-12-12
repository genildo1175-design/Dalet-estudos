# Fase 1-PT — Tradução em português dos verbetes Strong

**Data:** 11 dez 2026 · **Status:** pesquisa concluída, piloto pronto (100 verbetes),
aguardando aprovação de Genildo para rodar o piloto e para escalar.
**Nada foi escrito no Supabase.** Todos os arquivos estão em
`supabase/phase1-pt/` (local).

---

## 1. O problema

- `strong_entries` tem **14.197 verbetes**; `definition_en` está em inglês e
  `definition_pt` está NULL em todos.
- Sem `definition_pt`: não há busca por significado em português, os cartões
  "Palavra do original" do modelo Strong não existem, e o painel da palavra
  mostra os significados em inglês.
- Medido no banco real em 11 dez 2026:
  - total de caracteres de `definition_en`: **606.514** (~607 mil);
  - 20 verbetes têm `definition_en` NULL na fonte (lista na §6);
  - top 100 por `occurrences_count`: **208.188 ocorrências = 47,0%** de todos
    os 443.061 tokens do interlinear; o 100º tem 662 ocorrências.

## 2. Pesquisa de método (o que foi investigado)

### 2.1 Léxico Strong em português já pronto — NÃO EXISTE em fonte livre

| Fonte | Veredito |
|---|---|
| **SBB, Dicionário Bíblico Strong (2002)** — tradução oficial para o português | **PROIBIDO USAR.** Obra protegida por direitos autorais. A tradução é obra nova (art. 14 da Lei 9.610/98): não pode ser copiada **nem consultada para conferir** — o risco é contaminação da nossa tradução. Não abrir nenhum PDF/módulo dela. |
| **Ouve a Palavra (vaialemdofisico.com.br)** — glosas em PT, obra própria, **CC BY 4.0** | Útil, mas parcial: ~1.099 verbetes **só do grego (NT)**, cobrindo 88% do NT; hebraico ainda não existe. Não foi encontrado repositório público com o dataset para baixar — os dados vivem no site deles. **Uso possível com atribuição, se o dataset for obtido (contato com os autores)**, e só como conferência dos verbetes gregos mais frequentes. Não resolve o hebraico nem os 14.197. |
| **Concordância.com.br** — glosas PT a partir do STEPBible + definições traduzidas automaticamente | Licença do léxico não verificada (o site declara CC BY 4.0 para o texto da Almeida Concordância, não para o léxico). **Não usar sem verificar a licença com eles.** |
| **STEPBible (Tyndale House), BDB, Thayer, Abbott-Smith** | Domínio público / CC BY 4.0, mas **em inglês**. Servem como fonte de definições completas para corrigir as truncadas (§6), não como tradução pronta. |
| **Glossário Bíblia Belém (GitHub)** | CC BY-NC (não comercial) e sem arquivo de licença — **não serve** para um app que pode ser comercializado. |

**Conclusão:** não há atalho legal. A tradução tem que ser **produzida pelo
projeto**, a partir do original em inglês de Strong (1890, domínio público).
Traduzir obra em domínio público gera obra derivada própria do projeto.

### 2.2 Tradução automática gratuita para 14.197 definições curtas

O corpus é pequeno: **~607 mil caracteres em inglês** (≈ 150 mil tokens).
Tradução para o português deve ficar em ~650 mil caracteres.

| Serviço | Cota gratuita (verificado em dez 2026) | Cobre o corpus? | Qualidade p/ texto curto teológico | Uso no app |
|---|---|---|---|---|
| **Google Gemini API (free tier)** | Gratuito, **sem cartão**; modelos Flash/Flash-Lite com rate limit por projeto (limites exatos no AI Studio, variam por modelo) | Sim, folgado: ~150 mil tokens de entrada cabem no free tier em 1 dia de lotes | **Melhor**: LLM preserva estrutura (sentidos numerados, parênteses, "i.e.", "fig."), entende termos teológicos e aceita glossário fixo no prompt | Saída é obra derivada do projeto; sem custo |
| **Azure Translator F0** | **2 milhões de caracteres/mês, permanente**; pede cartão só p/ verificação de identidade | Sim, 3x o corpus num mês | Boa p/ frases curtas; NMT não preserva tão bem a estrutura numerada | Tradução NMT padrão; sem custo dentro da cota |
| **Google Cloud Translation** | 500 mil caracteres/mês (crédito de US$ 10/mês); exige conta de faturamento | Não num mês só: 607 mil > 500 mil (2 meses) | Boa | Sem custo dentro da cota |
| **DeepL API Free** | 500 mil caracteres/mês | Não num mês só (2 meses) | Muito boa p/ PT | Sem custo dentro da cota |
| **MyMemory** | 5 mil caracteres/dia anônimo, 50 mil com e-mail | Não: 607 mil levariam 12 dias no melhor caso, com qualidade baixa e instabilidade | Fraca (55% em comparativos) | Não recomendado |
| **LibreTranslate (auto-hospedado)** | Ilimitado no próprio servidor | Sim | Média-baixa; exige servidor | Custo de servidor; desnecessário aqui |

**Regra de uso comercial:** as cotas gratuitas acima permitem uso do
resultado num app; o que os termos pedem é conta própria e respeito ao
limite. Nenhuma delas exige abrir o código do app.

### 2.3 Tradução por glossário

As definições de Strong são curtas, formulaicas e repetitivas
("propriamente", "por implicação", "daí", "frequentemente", "literalmente ou
figuradamente"). Um **glossário fixo de ~40 expressões + termos teológicos
fixos** (God=Deus, Lord=Senhor, Jehovah=Jeová, etc.) resolve a consistência
entre verbetes — mas **não substitui a tradução**: cada definição tem
sentidos próprios. O glossário entra como parte do prompt do método
escolhido, não como método sozinho.

## 3. Método escolhido (recomendação do arquiteto)

**Tradução por LLM (Gemini API, free tier) com prompt fixo + glossário,
em lotes, com validação automática e revisão humana por amostragem.**

Por quê:
1. **Custo zero real** — corpus de ~150 mil tokens; sem cartão; sem servidor.
2. **Qualidade** — LLM é o único método gratuito que preserva a estrutura das
   definições (sentidos, parênteses, referências a outros códigos Strong) e
   traduz termos teológicos com contexto.
3. **Honestidade embutida** — cada tradução entra com
   `definition_pt_status = 'ia'` e a ficha do app passa a dizer "traduzida
   por IA a partir do original em inglês; ainda não revisada por
   especialista" (migration 005, já pronta). Nada é apresentado como revisado.
4. **Reversível e auditável** — o inglês original continua no banco; qualquer
   tradução pode ser corrigida com um UPDATE; o CSV de cada lote é a trilha
   de auditoria.
5. **Legalmente limpo** — fonte é Strong 1890 (domínio público); a tradução
   da SBB não é consultada em nenhuma etapa.

Método descartado como principal (mas útil como 2ª opinião): Azure Translator
F0 — cobre o corpus num mês e é gratuito, mas NMT quebra a estrutura numerada
das definições e não aceita glossário contextual. Fica como **plano B** se o
Gemini free tier ficar indisponível: traduzir por NMT e depois passar uma
revisão de estrutura por LLM só nos verbetes em que a estrutura quebrou.

**Plano C (se nenhum serviço gratuito for viável):** traduzir em sessão, como
o piloto, os ~1.000 verbetes mais frequentes (que cobrem ~80% das ocorrências
— a verificar) + glossário fixo; o restante fica em inglês com aviso. O app
já funciona assim hoje; o plano C só acelera o que mais aparece.

## 4. O piloto (pronto, aguardando aprovação)

- **100 verbetes** mais frequentes por `occurrences_count` (G3588 … G2443,
  corte em 662 ocorrências), somando **208.188 ocorrências (47,0%)**.
- Traduções feitas por IA (Muse) em 11 dez 2026, fiéis à `definition_en`,
  com acentuação e termos da Almeida (Jeová, Senhor, etc.). Regras no
  cabeçalho de `generate_pilot.py`.
- Arquivos em `supabase/phase1-pt/`:
  - `migrations/005_pt_status.sql` — **rodar primeiro**: coluna
    `definition_pt_status`, helper do aviso, RPCs de léxico recriadas
    (cópia exata da 002, só o aviso muda — diff conferido linha a linha).
  - `data/pt_pilot_top100.sql` — 100 UPDATEs + verificações.
  - `data/pt_pilot_top100.csv` — EN/PT lado a lado + notas, para revisar.
  - `generate_pilot.py`, `generate_005.py`, `validate_pilot.mjs`, `README_FASE1_PT.md`.
- **Validação local (PGlite): 13/13 PASS** — 002 aplica, 005 aplica, helper
  nos 3 casos, RPCs devolvem o aviso certo e a `definition_pt`, piloto com
  100 `status='ia'`, round-trip banco == CSV, nenhum PT igual ao EN,
  constraint rejeita status inválido, piloto idempotente.
- **Como validar depois de rodar** (no SQL Editor): ver `README_FASE1_PT.md`
  — esperado `count(*) ... where definition_pt_status='ia'` = **100**, e a
  ficha de H0430/G3056 no app mostrando a definição em português com o
  aviso de IA não revisada.

## 5. Plano para escalar aos 14.197

1. **Script de tradução** (`translate_strong_pt.py`, a criar): lê
   `definition_en` do banco (ou do JSON local da Fase 1), envia em lotes de
   **50–100 verbetes por requisição** ao Gemini (modelo Flash, temperatura 0,
   prompt fixo com o glossário e as regras do piloto), recebe JSON
   `{strong_number, definition_pt}`, valida (código existe, PT não vazio,
   PT ≠ EN, razão de tamanho 0,3–3x) e grava CSV por lote.
   - A chave da API do Gemini é criada por Genildo no Google AI Studio
     (gratuita, sem cartão) e usada **só na execução local do script** (variável
     de ambiente) — **nunca no chat, no repo ou no app**.
   - Estimativa: 14.197 verbetes ÷ 75 por lote ≈ **190 requisições**;
     ~150 mil tokens de entrada + saída. Dentro do free tier; o script lê os
     limites do AI Studio e pausa entre lotes.
2. **Revisão por amostragem**: 5% aleatório + todos os 500 mais frequentes
   revisados por humano (Genildo ou revisor indicado por ele); correções
   entram como `definition_pt_status='revisada'`.
3. **Geração dos SQLs**: 1 UPDATE por verbete, em lotes de **~1.000 por
   arquivo (~200 KB cada)** → **15 arquivos** (`pt_part_01.sql` …
   `pt_part_15.sql`), mesmo padrão da Fase 2: um por vez, Genildo roda no
   SQL Editor, Muse verifica a contagem no servidor antes do próximo.
   - Verificação por lote: `select count(*) where definition_pt_status='ia'`
     tem que subir exatamente 1.000 (ou o tamanho do lote); fronteira =
     último código do lote com `definition_pt` preenchida.
4. **Efeito automático no app**: a RPC já prefere `definition_pt` quando
   existe; `search_vector_pt` é coluna gerada — a busca por significado em
   português passa a funcionar para os verbetes traduzidos sem mudar código.
5. **Depois da escala**: corrigir as definições truncadas (§6) e gerar
   `short_definition_pt` (glosa curta = primeiro sentido) para os cartões.

## 6. Problemas da fonte encontrados (não inventar — corrigir a fonte)

- **20 verbetes com `definition_en` NULL** na fonte Open Scriptures
  (precisam de glosa a partir do próprio termo, marcada): G0302, G0687,
  G0814, G0976, G1065, G1122, **G1473** (`egṓ`, 2.572 ocorrências — está no
  piloto com glosa "eu"), G1682, G1848, G2022, G2048, G2063, G2073, G2289,
  G2366, G2537, G2570, G3718, G5184, G5333. Correção: buscar a definição
  completa no JSON original do Open Scriptures ou no STEPBible (inglês,
  domínio público/CC BY).
- **Definições truncadas na fonte** (frase cortada no meio): no piloto, 4 —
  G2316 (falta o início), G1537 (falta o início), H3027 (termina em vírgula),
  H3318 (termina em "proxim."). Traduzidas como estão e marcadas no CSV.
  Na escala, o script deve **detectar e sinalizar** truncadas (terminam em
  "," ou palavra cortada, ou começam no meio da frase) em vez de traduzi-las
  caladas; a correção é reimportar a definição completa da fonte.
- **Notas sobre o inglês** em algumas definições ("no idioma inglês", "não
  representado em inglês"): parte do texto de Strong, mantidas fiéis no
  piloto; uma passada de revisão futura pode adaptá-las.

## 7. O que precisa da decisão de Genildo antes de escalar

1. **Aprovar o piloto**: revisar o CSV (ou confiar na amostra) e rodar a 005
   + o piloto no SQL Editor, ou pedir ajustes em alguma tradução.
2. **Aceitar o selo "traduzida por IA — não revisada"** nas fichas até haver
   revisão humana (o app mostra o aviso; nada é apresentado como revisado).
3. **Criar a chave gratuita do Gemini** no Google AI Studio para o script de
   escala (sem cartão; a chave não vai para o chat nem para o repo) — ou
   escolher o plano B (Azure Translator, que pede cartão só para verificação
   de identidade).
4. **Quem revisa**: Genildo revisa a amostra dos 500 mais frequentes, ou
   indica um revisor; sem revisor, tudo fica com o selo "ia" (honesto, mas
   sem revisão).
5. **Ordem**: escalar os 14.197 de uma vez (15 lotes) ou parar nos ~1.000
   mais frequentes primeiro (plano C) e avaliar o resultado antes de
   continuar.
