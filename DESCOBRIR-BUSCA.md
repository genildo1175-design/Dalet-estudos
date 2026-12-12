# Descobrir / Busca — Fase 2 do roteiro Strong

Data: 11 dez 2026  
Estado: código pronto e validado localmente; **sem push e sem deploy**.

## O que foi construído

- Novo módulo **Descobrir**, acessível pelo ícone de pesquisa no cabeçalho, pelo menu **Pesquisa → Descobrir**, pela busca da página inicial e pelo botão “Abrir Descobrir” na seção Descobrir da home.
- Campo **“Buscar na Bíblia e no acervo”** com busca real:
  - palavra ou expressão em português na Bíblia, via concordância existente;
  - referência bíblica, como “Romanos 8:1”;
  - código Strong, como `H1254` ou `G3056`;
  - palavra no original, transliteração sem acento e significado em português, via RPCs hebraica e grega existentes.
- Resultados agrupados em **No original** e **Na Bíblia**. Cartão de verbete abre a ficha no Dicionário Strong; cartão de versículo abre o Leitor na referência.
- Abas em grade fixa de 4 colunas: **Para você / Esboços / Original / Estudos**. Grade de cartões com 2 colunas no celular, 3 em telas médias e 4 em telas grandes, sem rolagem horizontal.

## Cada aba

### Para você

- Cartão “Continue lendo” com a última posição real salva do Leitor.
- Cartões ORIGINAL de palavras importantes, com dados reais de `strong_entries`.
- Atalhos para módulos reais: Leitor, Interlinear, Dicionário Strong, Morfologia, Pesquisa Avançada e Caderno.
- Notas reais do Caderno, quando existirem neste aparelho.

### Original

- 29 palavras de vitrine hebraicas e gregas buscadas por código em `strong_entries`.
- Botão “Carregar palavras frequentes” busca mais verbetes por `occurrences_count`, excluindo códigos funcionais muito frequentes (artigo, conjunções, pronomes e preposições) e os já exibidos.
- Cada cartão mostra palavra original grande, transliteração, primeiro sentido literal de `definition_pt`, código Strong, ocorrências reais e selo discreto “PT · IA” quando a tradução ainda não foi revisada.
- Tocar num cartão abre a ficha correspondente no Dicionário Strong.

### Esboços

- Estado honesto: ainda não há biblioteca de esboços prontos.
- Mostra somente anotações do próprio usuário identificadas como esboço, sermão, pregação ou mensagem.
- Sem essas anotações, mostra “Esboços em preparação” e atalho para o Caderno. Nenhum esboço foi inventado.

### Estudos

- Estado honesto: estudos, aulas, perguntas e raio-X prontos ainda estão em preparação.
- Mostra anotações reais do Caderno, quando existirem, e ferramentas de estudo já funcionais.
- Nenhum estudo, aula, pergunta ou raio-X demonstrativo foi apresentado como conteúdo pronto.

## Arquivos criados

- `src/dalet/services/discoverService.ts`
- `src/dalet/modules/BuscaDescobrirModule.tsx`
- `DESCOBRIR-BUSCA.md`

## Arquivos alterados

- `src/dalet/types/navigation.ts` — novo `DaletModuleId` `descobrir`.
- `src/dalet/registry/modulesRegistry.ts` — registro lazy do módulo.
- `src/dalet/components/WorkspaceHeader.tsx` — ícone global de pesquisa.
- `src/dalet/components/DaletShell.tsx` — ligação do ícone ao Descobrir.
- `src/dalet/navigation/navigationMenuData.ts` — item Descobrir na categoria Pesquisa.
- `src/dalet/modules/InicioModule.tsx` — busca da home leva ao Descobrir com o termo; botão “Abrir Descobrir”.
- `src/dalet/modules/DicionarioStrongModule.tsx` — aceita código Strong direto vindo de outra tela e abre a ficha.

## Validação

- `npx tsc --noEmit`: **0 erros**.
- `npm run build`: **OK**; novo chunk `BuscaDescobrirModule` gerado.
- Serviço testado localmente com respostas no formato real: vitrine com 29 códigos na ordem definida, primeiro sentido extraído de `definition_pt`, filtro de palavras frequentes e buscas `logos`, `λόγος` e `G3056` retornando G3056.
- Os códigos da vitrine foram conferidos contra linhas reais de `strong_entries` durante a investigação da fase, incluindo H0430, G3056, H1254, G0026, H3068, G5485, H7225 e G4102, todos com `definition_pt`.
- A conferência visual e das consultas no ambiente publicado deve ser feita depois do push/deploy autorizado, porque o ambiente local desta tarefa não tinha `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` configuradas.

## Pendências

- Publicar somente após aprovação: push no GitHub e deploy na Vercel.
- Depois de publicar, verificar no celular: ícone de pesquisa, abas sem rolagem horizontal, cartões ORIGINAL com PT, busca “Deus”, “graça”, “logos”, `H1254`, `G3056` e “Romanos 8:1”, abertura da ficha e do versículo.
- Conteúdo editorial de Estudos/Esboços continua para a Fase 4 do roteiro.
- Tradução PT segue com selo de IA não revisada até haver revisão humana.
