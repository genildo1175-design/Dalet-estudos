# Livros em grade + fonte padrão 18 ajustável

Pedido de Genildo (12 dez 2026): livros em forma de grade, como capítulos e
versículos (não um abaixo do outro); letras um pouco menores, padrão 18,
ficando a critério do usuário aumentar ou diminuir — "só diminuir um ponto".

## Livros em grade (`src/dalet/components/ReaderBookSelector.tsx`)

- Etapa Livros: grade de cartões no mesmo estilo visual da grade de
  capítulos/versículos (cartão com borda, fundo surface, livro ativo em
  verde-oliva escuro com texto marfim).
- Celular: **2 colunas**. Cartão com altura mínima de 68px, nome centrado
  em 16px quebrando em duas linhas se precisar (sem corte — saiu o
  `truncate`) e "X cap." pequeno embaixo. "1 Tessalonicenses" e
  "Deuteronômio" cabem inteiros.
- Desktop: grade também — 2 colunas, 3 em telas largas (lg+), onde a
  coluna de livros tem espaço. Busca e abas Todos/Antigo/Novo no topo,
  tocar no livro avança para capítulos, como já funcionava.

## Fonte padrão 18, ajustável pelo usuário

Conferência do que já existia: o texto dos versículos já abria em **18px**
por padrão (`getDefaultReaderPosition`), o controle **Aa** já aumentava e
diminuía de 1 em 1px (faixa 15–24) e a escolha já ficava salva no aparelho
junto da posição de leitura (`persistReaderPosition`, localStorage). Os
textos principais do painel da palavra/fichas (SIGNIFICADOS, definição)
estão em 18px (`text-lg` / `text-[18px]`) e ocorrências em 17px — não
foram encolhidos; títulos, botões e a palavra original gigante intactos.

O que mudou para o ajuste ficar claro e fácil no celular
(`src/dalet/modules/LeituraBiblicaModule.tsx` +
`src/dalet/services/readerPersistenceService.ts`):

- Padrão 18 virou constante única exportada
  (`READER_DEFAULT_FONT_SIZE_PX = 18`), usada no padrão de abertura e no
  controle Aa — sem número solto duplicado.
- Popover do Aa: botões A−/A+ com área de toque de 44px e fonte maior;
  botão **"Voltar ao padrão (18px)"** (desabilitado, mostrando
  "Padrão (18px)", quando já está no padrão); aviso de que vale para o
  texto dos versículos e fica salvo no aparelho; largura travada em
  `max-w-[calc(100vw-2rem)]` para nunca estourar a tela do celular.

Ressalva honesta: se o aparelho de Genildo já tiver um tamanho maior
salvo de um ajuste anterior, o Leitor continua abrindo nesse tamanho —
basta tocar em Aa → "Voltar ao padrão (18px)" uma vez.

## Validação

- `npx tsc --noEmit`: 0 erros.
- `npm run build`: OK (5,90 s).
- Sem navegador local neste ambiente: não deu para conferir visualmente
  em 360–400px. Após publicar, conferir no celular: grade de livros em
  2 colunas sem corte e sem rolagem horizontal; Aa diminuindo/aumentando
  o texto e "Voltar ao padrão (18px)" funcionando.
- Sem push/deploy — código pronto para publicar.
