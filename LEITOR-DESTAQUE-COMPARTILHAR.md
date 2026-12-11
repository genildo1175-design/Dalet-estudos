# Leitor: destaque e compartilhamento do versículo

Relato de Genildo (11 dez 2026, no link de teste): na tela do texto bíblico,
as cores de destaque e o compartilhamento pareciam inativos.

## Causa raiz (3 problemas, nenhum era falta de código de persistência)

1. **Tocar num versículo não abria nada útil.** `handleSelectVerse` só
   marcava o versículo e mostrava uma micro-barra discreta. O painel
   "Estudo do Versículo" (Marcação, compartilhar, favoritos, anotação) só
   abria pelo botãozinho "Estudo & Exegese" dentro dessa micro-barra. No
   celular, parecia que o toque não fazia nada. Pior: o primeiro versículo
   já vem pré-selecionado (posição salva), então tocar em Gn 1:1
   *desselecionava* e a micro-barra sumia.
2. **Compartilhar não compartilhava o versículo.** `handleShare` copiava só
   a referência (`"Gênesis 1:1 (ARC) — DALET ESTUDOS"`), sem o texto do
   versículo, nunca chamava `navigator.share` e o único retorno era um
   ícone que trocava por 1,8 s. Ao colar, só vinha a referência.
3. **A cor do destaque sumia na hora de ver.** O versículo selecionado
   ganhava fundo marfim (`bg-[var(--dalet-ivory)]/70`) que cobria a cor do
   destaque. E os botões de cor tinham só 20 px — alvo pequeno demais
   para o dedo.

A persistência em si já existia e funcionava
(`dalet_reader_highlights_v1`, `readerPersistenceService.ts`).

## Correção (só local, sem login, sem Supabase)

- `src/dalet/modules/LeituraBiblicaModule.tsx`
  - Toque simples num versículo agora **abre o painel "Estudo do
    Versículo"** (bottom sheet). Toque longo para selecionar texto não abre
    o painel, para não atrapalhar quem copia o texto.
  - `handleShare` reescrito: tenta primeiro o **compartilhamento nativo
    do celular** (`navigator.share`, com texto completo do versículo +
    referência); se não houver, copia o texto completo; mostra aviso
    visível na tela ("Versículo compartilhado." / "Versículo copiado —
    cole onde quiser." / "Não foi possível compartilhar neste aparelho.").
    Cancelar o painel nativo não mostra erro.
  - Novo helper exportado `buildVerseShareText(referência, texto)`.
  - Versículo selecionado agora só ganha o anel dourado — o fundo marfim
    só aparece quando não há destaque, então a cor escolhida continua
    visível.
  - Botões de cor da micro-barra: 20 px → 28 px; título do botão de
    compartilhar corrigido ("Copiar versículo" → "Compartilhar versículo").
- `src/dalet/components/VerseStudyPanel.tsx`
  - Botões de cor da Marcação: 24 px → 28 px; rótulo "Referência copiada"
    → "Versículo copiado".

Tudo continua salvo só neste aparelho (localStorage, chaves
`dalet_reader_*_v1`). Nada promete sincronização na nuvem; isso segue
pendente de login, que o app não tem.

## Validação

- `npx tsc --noEmit`: 0 erros.
- `npm run build`: OK em 5,64 s; `navigator.share` presente no chunk
  `LeituraBiblicaModule` do build.
- Teste funcional (`/tmp/test_reader_fix.mjs`, store real + shim de
  localStorage): **14/14 PASS** — marcar, trocar cor, marcar outro
  versículo sem apagar o primeiro, remover, recarregar e reler; texto de
  compartilhamento inclui versículo + referência; capítulo sem texto volta
  só a referência.

## Pendente

- Teste de toque no navegador/celular não feito (só build + teste do
  store). Confirmar no link após o deploy: tocar em Gn 1:1 abre o painel,
  escolher cor marca e persiste ao recarregar, compartilhar abre o painel
  nativo do celular.
- Sincronização de destaques/favoritos na nuvem: precisa de login + tabela
  no Supabase; fora do escopo desta correção.
