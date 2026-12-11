# Caderno de Estudos — 11 dez 2026

**Status: implementado e validado (persistência local).** O módulo
`notas-estudo` deixou de ser placeholder e agora é um caderno funcional:
criar, listar, buscar, editar e excluir anotações, salvas no aparelho.

## Arquivos criados / alterados

| Arquivo | O que faz |
|---|---|
| `src/dalet/notes/studyNotesStore.ts` (novo) | Store de notas em `localStorage`, chave `dalet_study_notes_v1`. Funções `loadStudyNotes`, `persistStudyNotes` (retorna `false` se gravar falhar), `createStudyNote`, `updateStudyNote`, `searchStudyNotes` (título, referência, corpo e tags) e `parseTagsInput`. Sanitiza tudo o que lê (nota inválida é descartada, JSON inválido retorna `[]` sem quebrar). Limite de 500 notas e 20 etiquetas por nota. Segue o estilo de `savedStudiesStore.ts` (chave versionada, `try/catch`, falha silenciosa na leitura). |
| `src/dalet/modules/NotasEstudoModule.tsx` (reescrito) | Lista (título, referência, trecho, data de atualização, etiquetas), busca por texto, criar/editar em formulário (título, referência, corpo, etiquetas), excluir com confirmação em dois cliques, estado vazio honesto ("Você ainda não tem anotações" + botão criar). Aviso na tela: as notas ficam salvas neste aparelho; a sincronização na nuvem ainda não está disponível. |

## Comportamento

- **Começa vazio.** Nenhuma nota de exemplo é criada ou inventada.
- **Referência bíblica:** o campo é texto livre e é interpretado com o
  `parseBibleReference` já existente (o mesmo da Pesquisa Avançada:
  "Romanos 8:28", "Gn 1:1", "Jo 3:16" → João, "Jó 3:16" → Jó). Quando a
  referência é reconhecida (livro + capítulo), a nota ganha o botão
  "Abrir no Leitor", que usa `onSelectTool` + `onNavigateModule('leitura-biblica')`
  no mesmo padrão do módulo Interlinear.
- **Busca:** casa título, referência, corpo e etiquetas (sem diferenciar
  maiúsculas/minúsculas).
- **Erros honestos:** título ou corpo vazio bloqueia o salvamento com
  mensagem; falha de gravação no storage mostra alerta e não perde o
  formulário.
- **Sem Supabase nesta etapa:** nada foi criado no banco, nenhuma tabela
  ou RPC nova. A sincronização é um passo posterior, sobre este mesmo
  formato de nota.

## Validação

- `tsc --noEmit`: **0 erros**.
- `vite build`: **OK**. O chunk `NotasEstudoModule` contém a chave
  `dalet_study_notes_v1` e os textos do módulo.
- App servido (`vite preview`): `GET /` → **200**; o chunk do módulo
  servido contém a chave de storage. Servidor parado depois do teste.
- Teste funcional do store (15 asserções, com shim de `localStorage`):
  começa vazio → criar → persistir → listar após "recarregar" →
  buscar por título/corpo/tag → editar (preserva `id`/`createdAt`,
  atualiza `updatedAt`) → edição persiste → excluir remove só a nota
  certa → JSON inválido e nota inválida não quebram → etiquetas
  deduplicadas. **15/15 PASS.**

## Ressalvas

- **Sem teste de clique em navegador:** o fluxo de tela (formulário,
  botões, abrir no Leitor) foi validado via build + store; vale conferir
  visualmente no celular no link de teste.
- O botão "Abrir no Leitor" segue o padrão dos outros módulos
  (`onSelectTool` + navegação); o quanto o Leitor reage à ferramenta
  selecionada depende do `App.tsx`, como já acontece com o Interlinear.

## Pendente

- Sincronização das notas no Supabase (tabela + RLS por usuário, com
  autenticação — hoje o app não tem login).
- Importar/exportar notas (ex.: Markdown) e anexar nota a um versículo
  direto do Leitor (hoje a referência é digitada no caderno).
