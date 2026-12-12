# Estudo da palavra clicada — novo modelo (estilo Strong)

Data: 11 dez 2026. Pedido de Genildo, com prints do aplicativo Strong como
modelo. Arquivos: `src/dalet/components/WordStudySheet.tsx`,
`src/dalet/services/wordStudyService.ts`.

## Ordem do painel (modo Strong, rolagem vertical do sheet)

1. Palavra em português em título grande + referência (ex.: "princípio" —
   Gênesis 1:1 · ARC).
2. Palavra original ENORME (64 px, serif, cor vinho #8c2f2e; RTL para
   hebraico, LTR para grego), com botão de áudio (síntese de voz do
   aparelho, he-IL / el-GR; some se o aparelho não tiver síntese).
3. Transliteração em itálico.
4. Dados da ficha: `H7225 · Hebraico`, `Pronúncia: ray-sheeth'`,
   `Categoria: Não classificado` (com aviso de que a classe ainda não
   foi mapeada — a base não tem POS; o "Substantivo feminino" do print
   NÃO foi copiado, porque não existe na nossa base), `Raiz: ...`,
   total de ocorrências.
5. Chips "Neste versículo" para trocar de Strong.
6. Cartão "Palavra Viva": abre a ficha completa no Dicionário Strong.
7. SIGNIFICADOS: lista numerada com os sentidos extraídos da definição
   original em inglês de Strong (ver abaixo), com o aviso de que a
   tradução PT ainda não foi revisada.
8. NOTAS: estado honesto — "Ainda não há notas de estudo revisadas para
   esta palavra na base do Dalet." Nenhum texto teológico foi criado.
9. OCORRÊNCIAS (total): referência + trecho, "Carregar mais".
10. REFERÊNCIAS CRUZADAS (final): pílulas clicáveis com as passagens
    onde este mesmo Strong ocorre (até 24, crescem com "Carregar mais"),
    com o aviso explícito de que a base de referências cruzadas ainda
    não existe no Supabase.

## O que mudou no comportamento

- O painel agora abre DIRETO na ficha do Strong da palavra clicada
  (quando o mapeamento por posição passa nas travas); antes era preciso
  tocar na aba "No original". Sem Strong sugerido, abre na aba da
  palavra, como antes. A alternância palavra/Strong continua existindo.

## SIGNIFICADOS — segmentação honesta

`splitDefinitionIntoSenses` (wordStudyService.ts) segmenta a MESMA
definição em inglês, sem traduzir: primeiro por ";" fora de parênteses;
se houver um só trecho, por ", " fora de parênteses (só com 2–5 trechos
curtos). Validado com dados reais:
- H7225 → 4 sentidos ("the first", "in place", "time",
  "order or rank (specifically, a firstfruit)")
- H0430 → 4 sentidos por ";"
- H1254 → 2 sentidos por ";"
- "father" → 1 sentido; "" → [].

## O que foi deixado de fora por não ter base real

- Categoria gramatical do print ("Substantivo feminino; Substantivo
  masculino"): nossa base retorna "Não classificado" para H7225/H0430
  (POS não importada). Mostrado honestamente, sem copiar do outro app.
- NOTAS / estudo curto "Palavra Viva": não existe conteúdo de notas por
  palavra no app. O cartão virou porta de entrada para a ficha completa
  no Dicionário. Os dossiês de exegese embutidos são amostras
  demonstrativas de poucos versículos e NÃO foram usados como notas.
- REFERÊNCIAS CRUZADAS teológicas: tabela `cross_references` com 0
  linhas e RPC `dalet_cross_references_search` inexistente. A seção
  final mostra passagens com o mesmo Strong, com aviso explícito — nunca
  apresentadas como relação teológica de referência cruzada.

## Mantido

- Strong pré-selecionado é o da palavra clicada (mapeamento por
  posição); seção "Palavras deste versículo no original" em duas etapas;
  sem rolagem horizontal; rolagem vertical interna do sheet; destaque,
  compartilhar e seletor de livros intactos.

## Validação

- `npx tsc --noEmit`: 0 erros. `npm run build`: OK em 5,71 s, com
  "SIGNIFICADOS", "Palavra Viva" e "REFERÊNCIAS CRUZADAS" no chunk do
  Leitor.
- Sentidos testados com as definições reais de H7225, H0430 e H1254
  (via RPC ao vivo).
- Pendente: teste de toque no navegador/celular após o deploy
  (o subagente não tem navegador ao vivo).
