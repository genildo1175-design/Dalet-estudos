# Plano da tela de leitura — funcionalidades do modelo no Dalet Estudos

**Data:** 13 dez 2026
**Origem:** levantamento observacional da página de João 3 do modelo de referência, feito a pedido de Genildo.
**Regra:** aproveitar funcionalidades e arranjo, nunca textos, marca, imagens ou conteúdo protegido do modelo. Tudo no Dalet usa identidade própria e bases reais; onde não há base, a tela mostra estado honesto ou item apagado com aviso.

## 1. Inventário levantado e estado no Dalet

Legenda: **Existe** = já funciona; **Parcial** = existe em outra tela/forma ou com cobertura limitada; **Falta** = ainda não existe; **Base necessária** = o que sustenta a função sem inventar conteúdo.

### 1.1 Cartões acima do texto

| Funcionalidade | Estado antes desta etapa | Base real necessária / limite honesto |
|---|---|---|
| Mini-mapa Atlas do lugar/época do capítulo | Parcial: Atlas em satélite existia como módulo separado | Tiles Sentinel-2 EOX CC BY 4.0; coordenadas OpenBible.info CC BY 4.0 e Pleiades CC BY 3.0. Enquadramento por região do livro é aproximação editorial, não prova de local exato de cada capítulo. |
| Resumo do livro — Essencial | João, Gênesis e Romanos completos; demais em lotes | Resumo curto de **todos** os subtítulos do livro (Almeida 1911), agrupados por partes, com barra de estrutura colorida e referências clicáveis. Livro sem lote: ficha dos 66 livros + lista real dos subtítulos, com selo “em preparação”. |
| Resumo do livro — Aprofundado | João, Gênesis e Romanos completos; demais em lotes | Contexto histórico/geográfico de cada parte, mapa do Atlas em satélite enquadrado, ilustração de domínio público com crédito quando houver. |
| Resumo do livro — Estudo | João, Gênesis e Romanos completos; demais em lotes | Autoria/data/debates, estrutura, teologia, palavras-chave no original com Strong, bloco a bloco, cobertura clássica real, perguntas de estudo e caminho para pregar/ensinar, com sumário clicável. |
| Cartões por capítulo dentro do resumo | Parcial: seletor e menu lateral web já navegam por capítulos | Catálogo real dos 66 livros e quantidade de capítulos. Não há resumo escrito capítulo a capítulo para a Bíblia inteira. |
| Linha do tempo no resumo | Parcial: módulos de cronologia existem, sem base completa ligada à leitura | Marcos históricos amplamente aceitos, sempre como “cerca de” quando debatidos; não transformar data tradicional em certeza. |
| Chave Exegética do capítulo | Capítulos-chave completos em lotes (ver Etapa 5); demais na Chave anterior honesta | Interlinear do capítulo inteiro, morfologia, Strong PT com selo, subtítulos e referências cruzadas; explicações geradas por IA em lotes, com selo de não revisado. Sem treebank, não há análise sintática completa; sem alinhamento PT por palavra (Fase 2b), correspondências são aproximadas. |
| Comentários do capítulo | Parcial: acordeão clássico no Descobrir, cobertura inicial | Originais em domínio público resumidos/traduzidos por nós, com crédito e selo de não revisado. Hoje são dezenas de seções, não a Bíblia inteira. |

### 1.2 Barra direita de ferramentas

| # | Funcionalidade | Estado antes desta etapa | Base real necessária / limite honesto |
|---|---|---|---|
| 1 | Palavra (Strong) | Existe: clique na palavra, painel no celular e página larga na web | Strong completo, 14.178 verbetes em PT por IA não revisada, ocorrências do interlinear. Mapeamento palavra→Strong por posição + glossário até a Fase 2b. |
| 2 | Chave Exegética — Léxico | Completo nos capítulos em lote; parcial nos demais | Versículo a versículo: original e transliteração dos tokens reais, tradução nossa, cartões de palavras-chave com Strong conferido nos tokens e observação estrutural gerada por IA com selo. |
| 2 | Chave Exegética — Hermenêutica | Completo nos capítulos em lote; parcial nos demais | Por seção dos subtítulos reais: como soa, o que está acontecendo, ligação com outros textos, contexto e limites da leitura — texto nosso gerado por IA com selo, debates com neutralidade. |
| 2 | Chave Exegética — Exegese | Completo nos capítulos em lote; parcial nos demais | Interpretação central e aplicação teológica geradas por IA com selo. Sem treebank, estrutura sintática detalhada continua honesta como indisponível na Chave anterior. |
| 2 | Chave Exegética — Glossário | Completo nos capítulos em lote; parcial nos demais | Termos-chave do capítulo comentados por IA com selo; contagens e versículos calculados dos tokens do interlinear em tempo de leitura, nunca escritos à mão. |
| 3 | Original (interlinear) | Existe como módulo e ligação com o Leitor | 443.061 tokens MorphHB/WLC e MorphGNT/SBLGNT. Ordem e tradução PT por palavra ainda nulas (Fase 2b). |
| 4 | Comparar versões | Existe: comparador ARC × CVC | Somente traduções que o Dalet tem direito/base para exibir. Não copiar versões protegidas do modelo. |
| 5 | Quando foi isso | Parcial: época/autoria na ficha do livro | Ficha dos 66 livros + marcos cronológicos aproximados e rotulados. Datas debatidas não viram certeza. |
| 6 | Comentários | Parcial: acordeão no Descobrir | Domínio público com crédito/selo; cobertura inicial por passagem. |
| 7 | Versículo Vivo | Falta na leitura; esboços/estudos clássicos existem no Descobrir | Só acende quando um esboço/estudo clássico já cadastrado tem aquele versículo como texto-base. Sem correspondência, apagado com aviso. |
| 8 | Até onde o texto vai | Parcial: piloto com selo em poucos versículos | Só nos versículos com dossiê piloto revisado/rotulado. Nos demais, apagado; ampliar exige trabalho editorial, não geração automática apresentada como pronta. |
| 9 | Decorar | Falta | Não precisa de base nova: usa o texto real do versículo selecionado — leitura, lacunas progressivas, primeiras letras e digitação conferida no aparelho. |
| 10 | Raio-X do livro | Falta na leitura | Panorama montado só do que existe: ficha, capítulos, subtítulos, palavras-chave do capítulo, cobertura de comentários/estudos e referências cruzadas do versículo em foco. Não é um raio-X editorial completo de todos os livros ainda. |

### 1.3 Menu lateral

| Funcionalidade | Estado | Base / limite |
|---|---|---|
| Recolher menu deixando só ícones | Falta na web do Leitor | Só interface; lembrar preferência no aparelho. |
| Início, Bíblia, Estudos, Esboços | Existe/parcial | Estudos e Esboços levam às bases clássicas atuais; cobertura cresce em lotes. |
| Harpa Cristã | Em preparação | Exige hinário com direitos/licenças conferidos hino a hino; não copiar letras protegidas. |
| Curso de Teologia | Em preparação | Exige currículo, aulas e revisão próprias ou material livre licenciado. |
| Minha conta | Em preparação | Exige login/sincronização, política de privacidade e decisões de conta. |
| Buscar na Bíblia (Ctrl K) | Existe na web | Parser de referência + Pesquisa Avançada real. |
| Prancheta | Falta | Mesa de preparo local usando Caderno/notas/destaques existentes; sincronização exige login. |
| Telão | Falta | Projeção local do versículo/capítulo é viável sem base nova; link remoto exige servidor/sessão. |
| Torre de Oração | Falta | Comunidade exige conta, moderação, privacidade e regras próprias; não simular participação. |
| Ir para referência | Existe na web | Parser PT real. |
| Abas AT/NT, livros expansíveis e grade de capítulos | Existe na web | Catálogo real dos 66 livros. |
| Entrar/criar conta e alternar tema | Tema existe; conta não | Temas Claro/Linho/Escuro salvos no aparelho. |

### 1.4 Cabeçalho do capítulo

| Funcionalidade | Estado | Base / limite |
|---|---|---|
| Testamento e posição do livro | Existe na web | Catálogo dos 66 livros. |
| Título abre troca de livro/capítulo | Parcial: seletor em etapas/grade existe | Ordem cronológica exige tabela editorial conferida e rotulada como proposta, pois há debates. |
| Carrossel de capítulos e informações do livro | Falta nessa forma | Capítulos reais; tempo de leitura pode ser estimado da contagem de palavras e rotulado como estimativa. |
| Modo Estudo | Existe na web | Pinta só palavras com ligação confirmada ao original. Fichamento/notas de margem/cartão do versículo são etapa posterior. |
| Capítulo anterior/próximo | Existe | Navegação real entre capítulos/livros. |
| Tocador de áudio completo | Parcial: áudio por voz do aparelho, versículo a versículo | Play/pausa, anterior/seguinte, velocidade e voz existem; progresso fino, tela cheia e áudio gravado são etapas posteriores/licença. |
| Aa — menu LEITURA (tamanho, leitura limpa, letra, fundo, cor do original, espaço, marcadores) | **Feito localmente em 13 dez 2026, aguardando publicação** | Cartão flutuante na web, folha de baixo para cima no celular; escolhas salvas no aparelho (`readerDisplayPrefs.ts`). Fundo ganhou o tema **Preto** (app todo). Marcadores só onde há conteúdo real. |
| Interlinear embaixo de cada versículo | Falta nessa forma | Tokens reais por capítulo; “escolher o que aparece” controla pronúncia/significado/gramática/Strong. Tradução PT por palavra depende da Fase 2b. |
| Ferramentas (chave inglesa) | Parcial: atalhos no menu/barra | Modal reunindo ferramentas reais; item sem base entra apagado/“Em preparação”. |
| Seletor de versão | Existe ARC/CVC | Novas versões só com licença/base própria. |
| Buscar | Existe | Ctrl K na web e pesquisa no capítulo/Pesquisa Avançada. |
| Compartilhar capítulo | Existe | Compartilhamento nativo/cópia. Link direto exige rotas compartilháveis. |
| Avisos | Falta | Só com novidades reais do app; não inventar notificações. Push exige infraestrutura e permissão. |
| Recolher cabeçalho | Falta | Só interface; manter título, versão e navegação acessíveis. |
| Cabeçalho fixo ao rolar | Parcial conforme largura | Conferir sem cobrir texto no celular. |

### 1.5 Texto e interações

| Funcionalidade | Estado | Base / limite |
|---|---|---|
| Subtítulos editoriais | Existe: 1.921 da Almeida 1911 em bordô | Domínio público, ortografia atualizada; não copiar subtítulos protegidos. |
| Palavras ligadas ao original clicáveis | Existe; pintura confirmada na web/Modo Estudo | Correspondência exata depende da Fase 2b. |
| Número do versículo seleciona | Existe | Leitor abre limpo; propriedades só após toque. |
| Sinais nos números indicando conteúdo extra | Falta | Só sinalizar cobertura real: comentário, estudo clássico, piloto ou nota do usuário. |
| Barra flutuante ao selecionar versículo | Parcial: painel de estudo do versículo | Destaque, copiar, compartilhar, anotar e conexões já existem em painel; barra flutuante é reorganização de interface. |
| Enviar por WhatsApp/e-mail/link/imagem | Parcial: compartilhar nativo/cópia | Imagem do versículo pode ser gerada no aparelho; link exige rota compartilhável. |
| Conexões/referências cruzadas | Existe | 344.799 referências OpenBible.info CC BY 4.0; sem classificação inventada da relação. |
| Arrastar versículo para a Prancheta | Falta | Depende da Prancheta local. |
| Interlinear ligado no texto | Falta nessa forma | Ver cabeçalho; desempenho em capítulos longos precisa de carregamento por capítulo e virtualização se necessário. |
| Modo Estudo com fichamento | Falta | Fichas locais a partir de notas/Caderno; sincronização exige login. |
| Notas de margem | Falta | Só onde houver conteúdo editorial real ou nota do usuário. |
| Cartão do versículo com abas Chave/Comentário/Original/Quando/Comparar | Parcial: painéis separados | Reunir as bases reais da barra direita num cartão sob o versículo. |
| Botões Decorar e Imagem no cartão | Decorar entra nesta etapa na barra; Imagem falta | Imagem gerada no aparelho com texto real e assinatura Dalet. |

### 1.6 Rodapé

| Funcionalidade | Estado | Base / limite |
|---|---|---|
| Marcar capítulo como lido | Falta | Registro local por livro/capítulo; sincronização exige login. Não marcar automaticamente sem ação do usuário. |
| Anterior/Próximo | Existe | Navegação real. |
| Botão flutuante de anotação/Prancheta | Parcial: anotação na web | No celular, respeitar navegação inferior e não cobrir o texto. |

## 2. Etapas em ordem técnica

### Etapa 1 — Cartões acima do texto + barra direita completa (esta entrega)

- Cartões de mini-mapa, Resumo do livro, Chave Exegética do capítulo e Comentários do capítulo acima do texto.
- Barra de ferramentas com os 10 itens na ordem levantada: Palavra, Chave Exegética, Original, Comparar, Quando foi isso, Comentários, Versículo Vivo, Até onde o texto vai, Decorar e Raio-X do livro.
- Na web, barra vertical à direita e painel lateral; no celular, faixa de ferramentas sem rolagem horizontal da página e painéis subindo de baixo para cima.
- Cada painel usa as bases reais já existentes. Item sem cobertura naquele versículo apaga com aviso honesto.
- **Limites:** comentários e Versículo Vivo têm cobertura inicial; “Até onde o texto vai” continua piloto; Raio-X e Resumo aprofundado/estudo só mostram o que já existe; correspondência palavra→Strong continua aproximada até a Fase 2b.

### Etapa 2 — Texto interativo completo

- **Interlinear embaixo de cada versículo (13 dez 2026, local, aguardando publicação):** o botão do original (א no AT / α no NT), no topo do celular e da web, virou interruptor — ligado, cada versículo ganha embaixo a faixa com as palavras do original na ordem original (hebraico RTL, grego LTR), transliteração e significado em português do verbete Strong (primeiro sentido de `definition_pt`), tocar numa palavra abre a ficha; desligado, texto limpo. Desligado por padrão (Leitor abre limpo) e a escolha fica lembrada no aparelho (`interlinear` em `dalet_reader_display_prefs_v1`). “Escolher o que aparece” no topo do capítulo: transliteração, significado em português, morfologia e número Strong, salvos no aparelho (padrão: transliteração + significado + Strong ligados, morfologia desligada). Capítulo inteiro numa carga só com cache por capítulo (`readerInterlinearService.ts`); a consulta de tokens pagina de 1.000 em 1.000 porque o PostgREST corta nesse teto e o Salmo 119 tem 1.064 tokens — sem paginar truncaria em silêncio. Faixas memoizadas com `content-visibility` para capítulo longo não travar; quebra em linhas, sem rolagem horizontal; some no modo de anotações. Versículo sem tokens mostra aviso honesto; token sem Strong aparece sem significado e sem toque. **Limite:** o português é o significado do verbete (IA, não revisado), não a glosa exata no versículo — Fase 2b; aviso discreto nos controles. O módulo Interlinear continua acessível pelas ferramentas (Original). **Ajuste visual (13 dez 2026, local, aguardando publicação):** a pedido de Genildo (prints do modelo em Gênesis 1 com o א ligado), a faixa ganhou o arranjo do print com identidade do Dalet — por versículo, sem nome da língua na faixa, só dois botões pequenos à direita (recolher/expandir a faixa daquele versículo e ajustes, três tracinhos com pontinhos) e cartões pequenos, uniformes e alinhados em grade fixa (4 por linha no celular, 6 em telas médias e 8 na web), na ordem original (hebraico RTL, primeiro cartão à direita): original, transliteração em itálico, significado em português em cor e pontinho dourado quando há Strong (sem Strong = sem pontinho e sem toque); o conteúdo quebra/limita linhas dentro do cartão, nunca alarga a grade nem cria rolagem horizontal da página. O botão de ajustes abre as pílulas com os nomes de Genildo — **Pronúncia** (transliteração), **Significado**, **Gramática** (morfologia), **Strong** e **Sempre aberto** — salvas no aparelho e valendo para o capítulo todo; a caixa de controles do topo do capítulo saiu. "Sempre aberto" (novo `interlinearAlwaysOpen` em `dalet_reader_display_prefs_v1`, ligado por padrão) abre a faixa em todos os versículos ao ligar o original; desligado, cada versículo abre pela setinha, e recolher/expandir um versículo guarda exceção local limpa ao trocar de capítulo ou alternar o "Sempre aberto". Aviso honesto da Fase 2b agora dentro dos ajustes. Arquivos: `ReaderInterlinearStrip.tsx` (reescrito), `ReaderVerseList.tsx`, `readerDisplayPrefs.ts`, `DaletIcons.tsx` (ícones `chevrons-down/up`). **Correção de proporção após teste no celular:** grade fixa compacta, sem "HEBRAICO/GREGO" na faixa; "Chave Exegética" e "Esboços" sem corte e mini-mapa com rótulo curto legível (nome completo no título/aria). **Fileira única com rolagem lateral (13 dez 2026, local, aguardando publicação):** a pedido de Genildo ("coloca um do lado do outro; se não couber na tela, cria um scroll lateral; não coloca um abaixo do outro — tudo numa linha só, puxa na tela do celular e vai vendo as palavras"), os cartões da faixa deixaram a grade que quebrava em linhas e passaram a uma **única fileira** por versículo, com **rolagem lateral própria da faixa** (a página continua sem rolagem horizontal): no celular puxa com o dedo; na web, roda/trackpad e arrastar com o mouse também deslizam (clique continua abrindo a ficha; só é suprimido quando o gesto foi arrastar). Hebraico RTL começa pela direita e o deslize acompanha a leitura; grego LTR pela esquerda. Cartões compactos de largura proporcional (cerca de 4 visíveis no celular, 6 em telas médias e 8 na web, com beirinha do próximo indicando o deslize e barrinha discreta), sem nome da língua na faixa; ajustes pelos três tracinhos (Pronúncia, Significado, Gramática, Strong, Sempre aberto), recolher/expandir por versículo e toque na ficha inalterados. Arquivo: `ReaderInterlinearStrip.tsx`. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador — depois de publicar, conferir no celular (puxar a fileira em Gênesis 1 da direita para a esquerda e em João 1 da esquerda para a direita, tocar numa palavra após deslizar) e na web (roda e arrastar).
- Barra flutuante ao selecionar versículo, reunindo destaque, copiar, compartilhar, anotar e conexões.
- Sinais honestos nos números dos versículos com conteúdo extra real.
- Cartão do versículo no Modo Estudo com abas Chave/Comentário/Original/Quando/Comparar, Decorar e gerar imagem.
- **Base/limite:** tokens reais; tradução PT por palavra continua dependendo da Fase 2b.

### Etapa 3 — Cabeçalho e navegação refinados

- **Bloco superior fixo + recolher cabeçalho (13 dez 2026, local, aguardando publicação):** cabeçalho do capítulo + cartões (mini-mapa, Resumo, Chave Exegética, Comentários) ficam parados no topo da área de leitura, com a linha divisória embaixo dos cartões, enquanto o texto rola por baixo — fundo do tema (Claro/Linho/Escuro/Preto) para não misturar com o texto. Seta ∧ no topo direito da coluna recolhe o bloco e deixa só o texto + seta ∨ discreta para voltar; escolha salva no aparelho (`headerCollapsed` em `dalet_reader_display_prefs_v1`). Recolhido é só visual: Modo Estudo, Aa, áudio e ferramentas voltam ao expandir; a faixa/coluna de ferramentas some recolhida e a barra de anotações continua visível se o modo estiver aberto. Altura do bloco medida alimenta o `scroll-margin` dos versículos/subtítulos, e recolher/expandir compensa a rolagem para o texto não pular. Celular e web, sem rolagem horizontal, painéis de baixo para cima.
- **Título encostado no topo + menu lateral web recolhível + livro/capítulo na faixa recolhida (13 dez 2026, local, aguardando publicação):** respiros superiores do bloco fixo apertados (celular e web) para o nome do livro ficar encostado no topo e o texto ganhar altura, sem faixa transparente (fundo opaco mantido); seta << ao lado da marca recolhe o menu lateral web para faixa estreita só com símbolo do Dalet e ícones (nome no title/aria-label; buscar/ir para/Ctrl K expandem e focam; aviso honesto flutua ao lado com fechar), >> expande — escolha salva (`webSidebarCollapsed`); recolhida a barra fixa, faixa fina com fundo do tema mostra livro e capítulo fixos e tocáveis (seletor) enquanto o texto rola, sem a linha cortando, com a seta de expandir (no celular, a seta de recolher mora na fileira de ícones do cabeçalho). Altura medida/`scroll-margin` e compensação de rolagem intactos.
- Título abrindo troca de livro/capítulo com cartões, informações do livro e ordem tradicional/cronológica rotulada.
- Modal de Ferramentas reunindo atalhos reais.
- Tocador de áudio completo: progresso por versículo, recolher, tela cheia e controles refinados sobre a voz do aparelho.
- Avisos somente com novidades reais do Dalet.
- **Limite:** áudio gravado e novas versões da Bíblia dependem de licença/custo e aprovação.

### Etapa 4 — Prancheta, Telão e leitura acompanhada

- Prancheta local: novo esboço/estudo, arrastar ou enviar versículo/palavra, reaproveitando Caderno, notas e destaques.
- Fichamento do Modo Estudo e notas de margem do usuário.
- Telão local para projeção do versículo/capítulo; link remoto só com servidor e privacidade definidos.
- Marcar capítulo como lido e progresso de leitura local.
- **Limite:** sincronização entre aparelhos exige login.

### Etapa 5 — Crescimento editorial das bases

- Comentários clássicos em lotes por autor/livro até cobrir muito mais passagens, sempre domínio público, crédito e selo.
- **Fase 4 — método de lotes do comentário clássico (iniciado em 13 dez 2026, com aprovação de Genildo):** base única em `src/dalet/data/classicCommentary.ts` (autores, acordeão, consultas por versículo/capítulo) alimentando Descobrir, painel Comentários do Leitor (cartão do capítulo e ferramenta do versículo) e marcadores nos números. Cada lote é um arquivo novo `classicCommentary<Nome>.ts` (abaixo de ~90 KB) exportando seções `{authorId, bookId, chapter, verseStart, verseEnd, textPt}`, importado e somado em `SECTIONS`; autor novo entra também em `CLASSIC_COMMENTARY_AUTHORS` com crédito completo. Regras do lote: (1) só original em domínio público/licença aberta, com a página do capítulo ABERTA e conferida antes de escrever (fontes por autor em `COMENTARISTAS-DOMINIO-PUBLICO.md`; tradução protegida — CPAD, SBB, edições modernas — nunca copiar nem consultar); (2) texto é resumo/tradução nossa em PT-BR (~90–160 palavras por seção), fiel aos pontos característicos do autor, com selo "resumo/tradução nossa · não revisado" e crédito na tela; (3) recortes seguem as seções do próprio comentário quando existirem (ex.: Henry condensado Jo 3:1–21/22–36), sem repetir seção já existente; (4) conferência por script antes de publicar: total de seções, duplicatas e cobertura de versículos por autor/capítulo; (5) capítulo/versículo sem cobertura mostra estado honesto. **Lote 1 (13 dez 2026, local):** Adam Clarke entrou como autor novo (20 seções: Gn 1, Sl 23, Jo 1:1–18, Jo 3 e Rm 8 inteiros; fonte Sacred Texts, edição 1831) e Henry/JFB/Barnes/Wesley ganharam Jo 3 e Rm 8 inteiros (23 seções novas) — total 89 seções, 6 autores; painel Comentários ganhou linha de cobertura ("N autores cobrem este capítulo/versículo") e referência de cada seção clicável para o Leitor. **Lote 2 (13 dez 2026, local):** João 1:19–51 completado nos cinco autores presentes (20 seções, `classicCommentaryPhase4b.ts`; fontes conferidas: Henry condensado BibleStudyTools, Clarke/JFB/Barnes Sacred Texts, Wesley CCEL) e **João Calvino** entrou como autor novo (24 seções: Gn 1, Sl 23, Jo 1, Jo 3 e Rm 8 inteiros, `classicCommentaryCalvin.ts`), só pela tradução antiga da Calvin Translation Society (1843–1855) conferida na CCEL — tradução moderna nunca consultada. Total **133 seções, 7 autores** (Henry 32, Clarke 24, Calvino 24, JFB 20, Barnes 17, Wesley 15, Spurgeon 1), conferido por script sem duplicatas nem sobreposições; Jo 1, Jo 3 e Rm 8 com 6 autores capítulo inteiro, Gn 1 com 4 e Sl 23 com 6. **Lote 3 (13 dez 2026, local, aguardando publicação):** João 2 inteiro nos seis autores presentes (27 seções, `classicCommentaryPhase4c.ts`) e **John Gill** entrou como autor novo (30 seções: Gn 1, Sl 23, Jo 1, Jo 2, Jo 3 e Rm 8 inteiros, `classicCommentaryGill.ts`, fonte Sacred Texts edição 1746–1763, interpolações editoriais modernas das páginas excluídas). Total **190 seções, 8 autores** (Henry 35, Gill 30, Clarke 29, Calvino 29, JFB 24, Barnes 22, Wesley 20, Spurgeon 1), conferido por script sem duplicatas nem sobreposições; Jo 1, Jo 2, Jo 3 e Rm 8 com 7 autores capítulo inteiro, Gn 1 com 5 e Sl 23 com 7. **Ordem sugerida dos próximos lotes:** (a) João 4 nos sete autores (não entrou no lote 3) e capítulos com Chave Exegética/Resumo restantes (Wesley AT só com ressalva de ser condensação de Henry/Poole); (b) Evangelhos e Atos capítulo a capítulo (Henry + JFB + Clarke + Barnes + Wesley; Ryle como leitura dos Evangelhos); (c) Salmos por blocos (Henry, Clarke, Barnes, Spurgeon); (d) Pentateuco (Mackintosh como autor novo), cartas de Paulo (Haldane em Romanos), profetas, históricos, poéticos e cartas gerais; (e) quando o volume pedir, migrar a base para o Supabase (migration a partir da 009, um lote por vez, contagem conferida no servidor) mantendo o mesmo formato de seção. Revisão humana da amostra continua pendente de decisão.
- Versículo Vivo crescendo com esboços/estudos clássicos e, depois, estudos próprios revisados.
- “Até onde o texto vai” saindo do piloto versículo a versículo, com método e revisão.
- Resumo aprofundado/estudo e Raio-X ganhando conteúdo editorial próprio por livro.
- **Resumo do livro em lotes por livro (método iniciado em 13 dez 2026):** conteúdo gerado por IA agora, em lotes — não é IA em tempo real, pois o app não tem IA ligada — a partir dos 1.921 subtítulos da Almeida 1911 e das bases do Dalet, com selo “conteúdo gerado por IA · não revisado”. Um JSON por livro em `src/dalet/data/bookSummary/<bookId>.json` (abaixo de ~90 KB, carregado sob demanda via `bookSummaryService.ts`; tela em `ReaderBookSummary.tsx`): `oneLine` (livro em uma frase), `structure` (barra de blocos coloridos por parte), `essencial.parts[].sections[]` (um resumo por subtítulo, chapter/verse conferidos contra `sectionHeadings/<bookId>.json`), `aprofundado.blocks[]` e `estudo.blocks[]` (heading/paragraph/list/map/image/keywords/questions; referências `[[cap:vers]]` e `[[bookId cap:vers|Rótulo]]` clicáveis). Cobertura inicial completa: **João** (43 seções), **Gênesis** (104) e **Romanos** (31). Para completar os 66: repetir o lote livro a livro (sugestão de ordem: Evangelhos e Atos, Salmos por blocos, Pentateuco, cartas de Paulo, profetas, históricos, poéticos e cartas gerais), validando contagem/ordem das seções contra os subtítulos antes de publicar; livro sem lote mostra estado honesto por módulo e, no Essencial, os subtítulos reais clicáveis. Revisão humana da amostra continua pendente de decisão.
- **Chave Exegética em lotes por capítulo (método iniciado em 13 dez 2026):** a pedido de Genildo (prints do painel com abas Léxico/Hermenêutica/Exegese/Glossário), a Chave foi ampliada para o nível do modelo sem copiar conteúdo dele. O que a base já tem vem do Supabase em tempo de leitura — tokens do capítulo inteiro numa consulta (`getChapter` no `interlinearProvider`: original, transliteração, morfologia, Strong) — e o que a base não alcança (papel da palavra, observação estrutural, hermenêutica por seção, interpretação central, aplicação, glossário comentado) é conteúdo nosso gerado por IA agora, em lotes por capítulo, com selo “conteúdo gerado por IA a partir das bases do Dalet · não revisado” (não é IA em tempo real). Um JSON por capítulo em `src/dalet/data/exegeticalKey/<bookId>-<capítulo>.json` (abaixo de ~90 KB, sob demanda via `exegeticalKeyService.ts`; tela em `ReaderExegeticalKey.tsx`): `lexico.verses[]` (todos os versículos, tradução nossa, 2–4 palavras-chave e observação estrutural), `hermeneutica.sections[]` (seções dos subtítulos reais: sounds/happening/connections/context/limits), `exegese.central/application` e `glossario.terms[]`. Regras do lote: todo código Strong citado conferido nos tokens reais do capítulo (dados locais em `supabase/phase2-interlinear/data/*.sql` ou Supabase); contagens/versículos do Glossário calculados dos tokens na tela; referências `[[cap:vers]]`/`[[bookId cap:vers|Rótulo]]` clicáveis; debates com neutralidade. Capítulo sem lote cai para a Chave anterior (versículo em foco, dados reais, estado honesto). Para crescer: repetir o lote capítulo a capítulo, priorizando capítulos mais lidos/pregados e os livros já cobertos no Resumo; revisão humana da amostra continua pendente de decisão.
- Quando foi isso com cronologia mais completa e fontes conferidas.
- **Limite:** é trabalho editorial contínuo; nenhuma tela deve fingir cobertura total antes dela existir.

### Etapa 6 — Conta, comunidade e conteúdo maior

- Login e sincronização de notas, destaques, favoritos, progresso, Prancheta e fichamentos.
- Torre de Oração e comunidade com moderação e privacidade.
- Harpa com licenças conferidas, Curso de Teologia com currículo próprio/livre e Minha conta completa.
- Rotas compartilháveis de capítulo/palavra e, se aprovado, avisos/push.
- **Limite:** contas, custos, moderação e licenças são decisões explícitas de Genildo.

## 3. Regras que atravessam todas as etapas

- Português brasileiro primeiro; fonte de leitura padrão 18 ajustável.
- Celular: telas firmes, sem rolagem horizontal da página, painéis de baixo para cima, Leitor abrindo limpo.
- Temas Claro, Linho/Pergaminho e Escuro respeitados.
- Nada de bastidor na tela; selos de honestidade visíveis.
- Conteúdo clássico só de domínio público/licença verificada, com crédito; nunca copiar nem consultar tradução protegida para conferir.
- Arquivos de código abaixo de ~90 KB por causa do limite de envio ao GitHub.
- Cada etapa só publica com aprovação de Genildo e verificação antes do relatório.


### Menu Aa "LEITURA" (13 dez 2026, local, aguardando publicação)

Pedido de Genildo a partir de print do painel de leitura do modelo — só arranjo e funções, identidade do Dalet. Entregue localmente:

- **Tamanho da letra** A−/A+ de 1 em 1 (15–24px), porcentagem em relação ao padrão 18px = 100% e "Voltar ao padrão".
- **Leitura limpa** (interruptor): desliga a pintura das palavras ligadas ao original; o toque continua abrindo a ficha da palavra.
- **Letra**: Clássica (Georgia serifada), Moderna (Plus Jakarta Sans) e Confortável (Lora com respiro entre letras, carregada no `index.html`) aplicadas ao texto e aos subtítulos.
- **Fundo** Claro / Linho (pergaminho, o "sépia" do Dalet) / Escuro / **Preto** novo — tema global, vale para o app todo (tokens em `dalet-theme.css`, variante da tela inicial em `inicio-home.css`, ciclo dos botões de tema inclui o Preto), escolha salva.
- **Cor do original**: amostras Aa em verde-petróleo (padrão), azul, roxo, verde, vinho e marrom, com variantes claras para Escuro/Preto e contraste acima de 4,5:1 conferido; a pintura continua só na web (Modo Estudo), como já era — no celular o texto segue limpo e a cor vale quando a pintura existir.
- **Espaço entre linhas** Normal/Amplo.
- **Marcadores nos números** (interruptor): pontinho vinho sob o número só onde há conteúdo extra real — comentário clássico cobrindo o versículo, esboço/estudo clássico com ele como texto-base (Versículo Vivo) ou piloto "Até onde o texto vai"; pontinho da cor do número para marcação do usuário (favorito/nota/destaque). Nada de sinal inventado.
- Painel: cartão flutuante ancorado no cabeçalho na web (lg+), folha subindo de baixo para cima no celular, sem rolagem horizontal. As opções duplicadas saíram do popover de configurações (que ficou com ir para versículo e histórico). Preferências em `src/dalet/services/readerDisplayPrefs.ts` (`dalet_reader_display_prefs_v1`), painel em `ReaderReadingSettings.tsx`.

### Limpeza e alinhamento da tela de leitura (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (print da tela de João 3 do modelo: "a tela ficou com muita informação, quero tudo alinhado, tela mais limpa e organizada"), a superfície da leitura foi enxugada sem perder função — só arranjo, identidade do Dalet:

- **Cartões acima do texto em uma fileira alinhada**: mini-mapa à esquerda (rótulo da região + crédito discreto do satélite) e, à direita, **Resumo do livro** em faixa larga em cima e **Chave Exegética + Comentários** lado a lado embaixo — só ícone e nome, sem tema do livro, sem contadores de comentaristas, sem descrições. A contagem/cobertura continua dentro do painel de Comentários.
- **Coluna única de 800px** para cabeçalho, cartões, ferramentas e texto (antes 820/880/66ch desencontrados e cabeçalho esticado): mesma margem esquerda e direita em tudo, celular e web.
- **Barra de ferramentas sem pílula**: no celular/tablet, uma fileira fina de 10 ícones alinhada à coluna (sem caixa, borda ou sombra); na web (xl+), coluna fina de ícones à direita como no print, botão circular de anotação mantido.
- **Texto limpo**: sem cartão/fundo atrás do texto, sem anel/caixa no versículo selecionado (só o marcador circular dourado no número), sem fundo ao passar o mouse, sem ícones de favorito/nota repetidos no fim do versículo (o pontinho do marcador já sinaliza; ações na micro-barra ao selecionar), sem notas explicativas sob o capítulo (crédito dos subtítulos da Almeida 1911 foi para o `title` do subtítulo; explicação do Modo Estudo segue no título do interruptor) e rodapé só com Anterior/Próximo (sem contador repetido).
- **Cabeçalho enxuto**: celular sem caixa de fundo e sem "toque para escolher livro" (subtítulo virou "36 versículos · tradução", como na web); web com quebra graciosa em larguras médias.
- **Menu lateral web limpo**: sem selos "Em preparação" repetidos (o aviso honesto continua ao clicar), atalhos duplicados (Caderno/Descobrir/Pesquisa/Dicionário/Interlinear) substituídos por **Prancheta, Telão e Torre de Oração** como no print — ainda em preparação, com aviso honesto ao clicar (Etapas 4/6); rodapé só "Entrar ou criar conta" + tema. Caderno/Dicionário/Pesquisa continuam acessíveis pelo menu do app, Ctrl K e barra de ferramentas.
- Leitor abrindo limpo, fonte 18, temas Claro/Linho/Escuro/Preto e menu Aa intactos; painéis de baixo para cima no celular. Arquivos: `ReaderChapterCards.tsx`, `ReaderToolsRail.tsx`, `ReaderVerseList.tsx`, `ReaderChapterHeader.tsx`, `ReaderWebSidebar.tsx`, `LeituraBiblicaModule.tsx` — todos abaixo de ~90 KB.

### Linha fixa + seta de recolher o cabeçalho (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (prints do Dalet em Gênesis 1 e do modelo em João 3: a linha abaixo de Chave Exegética/Comentários fica parada enquanto o texto passa, e a seta no topo direito recolhe a parte fixa deixando só o texto):

- **Bloco superior fixo (sticky)** no topo da área de leitura: seta, cabeçalho do capítulo e cartões (mini-mapa, Resumo do livro, Chave Exegética, Comentários), com **linha divisória embaixo dos cartões** e fundo do tema (`--dalet-ivory` + textura no Linho), para o texto rolar por baixo sem misturar. A linha duplicada que havia embaixo do cabeçalho saiu — fica só a linha abaixo dos cartões, como no print.
- **Seta ∧ no topo direito da coluna** recolhe cabeçalho, cartões e faixa/coluna de ferramentas, deixando só o texto e a seta ∨ discreta na faixa fina do topo; tocar de novo traz tudo de volta. Escolha salva no aparelho (`headerCollapsed` em `dalet_reader_display_prefs_v1`, serviço `readerDisplayPrefs.ts`). Recolhido é só visual: Modo Estudo, Aa, áudio, cartões e ferramentas voltam ao expandir, sem perder estado; se o modo de anotações estiver aberto, a barra escura continua visível mesmo recolhido.
- **Versículo em foco nunca atrás do bloco:** altura do bloco fixo medida com `ResizeObserver` alimenta `--dalet-reader-sticky-height`, usada no `scroll-margin-top` de versículos e subtítulos; recolher/expandir compensa a rolagem pela diferença de altura para o texto não pular da posição de leitura.
- Celular e web no mesmo espírito: bloco fixo enxuto, sem rolagem horizontal (a linha estende até as bordas da coluna no celular), painéis continuam de baixo para cima, Leitor abrindo limpo, fonte 18, temas Claro/Linho/Escuro/Preto pelos tokens. Arquivos: `LeituraBiblicaModule.tsx`, `ReaderChapterHeader.tsx`, `ReaderVerseList.tsx`, `readerDisplayPrefs.ts` — todos abaixo de ~90 KB.

### Versão mobile no visual do print + chave de boca (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (print da versão mobile do modelo em Gênesis 1: "deixe o aplicativo na versão mobile dessa forma; onde tem a chavezinha de boca lá em cima, deixe todas as funcionalidades que estão abaixo do módulo Chave Exegética e Comentários dentro daquela chavezinha — ao clicar, abrem-se todos aqueles menus"), só o celular mudou; a web continua como estava (barra fina à direita em xl+, fileira em lg):

- **Topo mobile**: "Gênesis 1" grande tocável à esquerda (seletor de livros), subtítulo "ARC · toque para escolher livro · 31 versículos"; à direita, pílula do original (א/α, abre o interlinear), pílula da versão (ARC/CVC) e a **chave de boca** com pontinho dourado quando há conteúdo extra para o versículo em foco (Versículo Vivo/Até onde o texto vai).
- **Chave de boca = todas as ferramentas**: tocar abre folha de baixo para cima (`ReaderToolsMenu.tsx`) com as 10 funcionalidades da antiga fileira — Palavra, Chave Exegética, Original, Comparar, Quando foi isso, Comentários, Versículo Vivo, Até onde o texto vai, Decorar, Raio-X — em cartões com ícone, nome e descrição curta, abrindo os mesmos painéis; item sem cobertura apagado com o motivo. Abaixo: ir para versículo, Descobrir, Favoritos e salvos, Histórico e Compartilhar capítulo (o antigo popover de configurações saiu; o conteúdo migrou para cá). **A fileira de 10 ícones abaixo dos cartões sumiu no celular** (`ReaderToolsRail` só lg+).
- **Fileira de ícones** no espírito do print, só ações reais: favoritos (estrela — sem sino fingido, não há avisos reais), anotar (lápis), busca, setas de capítulo, fones (áudio) e Aa.
- **Cartões** mini-mapa/Resumo/Chave/Comentários como já estavam, dentro do bloco fixo com linha e seta de recolher; logo abaixo (fora do bloco fixo, só celular) o cartão **"Ouça este capítulo · voz do aparelho"** com play/pausa do áudio real — título honesto, sem fingir podcast.
- **Palavras ligadas ao original pintadas também no celular**: a consulta das ligações confirmadas e a pintura deixaram de ser só web; cor escolhida no Aa, Leitura limpa desliga, toque abre a ficha. Só ligação confirmada é pintada (limite da Fase 2b continua).
- **Navegação inferior** no espírito do print: botão circular de Início + abas só com texto (Bíblia, Curso, Esboços, Estudos, Eu — destinos reais mantidos; "Ouvir" do print não entrou porque não há destino real de áudio fora do Leitor).
- Ícones novos no catálogo: `wrench`, `headphones`, `pencil`. Arquivos: `ReaderChapterHeader.tsx`, `ReaderToolsMenu.tsx` (novo), `ReaderToolsRail.tsx`, `ReaderChapterCards.tsx`, `ReaderVerseList.tsx`, `LeituraBiblicaModule.tsx`, `DaletBottomNav.tsx`, `DaletIcons.tsx` — todos abaixo de ~90 KB.

### Título no topo, menu lateral recolhível e livro/capítulo na faixa (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (print mobile do modelo): (1) **título encostado no topo** no celular e na web — respiro do bloco fixo de pt-9/lg:pt-7 para pt-2/lg:pt-3, margem negativa do módulo cancelando exatamente o respiro da área central (sm:-mt-8), respiros internos do cabeçalho/cartões apertados; fundo opaco do bloco mantido em toda a altura, nada vaza por cima ao rolar. No celular, a seta de recolher saiu da faixa acima do título e mora na fileira de ícones (∧ ao lado do Aa). (2) **Menu lateral web recolhível**: seta << ao lado da marca recolhe para faixa de 64px só com símbolo do Dalet e ícones dos menus (Início, Bíblia, Harpa, Estudos, Esboços, Curso, Minha conta, buscar, Prancheta, Telão, Torre de Oração, ir para, conta, tema), nome no title/aria-label; >> expande para os 300px completos (busca, ir para, AT/NT e grade de capítulos voltam). Buscar/ir para/Ctrl K e o botão de busca do cabeçalho expandem o menu e focam o campo; aviso "em preparação" recolhido flutua ao lado da faixa com botão de fechar. Escolha salva no aparelho (`webSidebarCollapsed` em `dalet_reader_display_prefs_v1`). (3) **Livro e capítulo fixos ao recolher a barra**: faixa fina de 44px com fundo opaco do tema (sem a linha divisória cortando o texto — só sombra suave), "Gênesis 1" tocável abrindo o seletor de livros e seta ∨ para expandir, celular e web; com anotações abertas, a faixa fica acima da barra escura. Altura do bloco continua medida (`ResizeObserver` → `scroll-margin`), recolher/expandir compensa a rolagem, painéis de baixo para cima, sem rolagem horizontal, temas Claro/Linho/Escuro/Preto, fonte 18. Arquivos: `LeituraBiblicaModule.tsx`, `ReaderChapterHeader.tsx`, `ReaderWebSidebar.tsx`, `readerDisplayPrefs.ts` — todos abaixo de ~90 KB.

### Áudio sem duplicidade + barra fixa mais fina (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (funcionalidade duplicada no celular e barra fixa larga de cima para baixo, com os cartões distantes um do outro):

- **Cartão "Ouça este capítulo" removido** do texto (componente `ReaderListenCard` apagado) — fica só o **fone de ouvido na fileira de ícones do topo**; tocar nele abre a narração (`ChapterAudioBar` inferior com play/pausa, parar/fechar, versículo anterior/próximo, velocidade, voz e versículo atual — nenhuma função de áudio perdida).
- **Barra fixa mais fina e junta**: nome do livro menor (celular 28px → 22px, subtítulo encurtado para "ARC · N versículos"; web 48px → 36px), pílulas/chave/fileira de ícones mais baixas (44px → 40px no celular), cartões Resumo/Chave/Comentários mais baixos e juntos (altura mínima 44px → 38px no celular/40px na web, vãos 8px → 6px, mini-mapa mais estreito), respiros do bloco apertados (pt-2/lg:pt-3 → pt-1.5/lg:pt-2, pb-2.5 → pb-1.5/lg:pb-2, margem dos cartões mt-2 → mt-1.5). Sem letra por cima de outra (nomes dos cartões com truncate), mini-mapa/cartões tocáveis/linha divisória/fundo opaco/seta de recolher mantidos; recolhido, a faixa com livro/capítulo continua. Altura medida/`scroll-margin`, compensação de rolagem, painéis de baixo para cima, temas Claro/Linho/Escuro/Preto e fonte do texto 18 intactos. Arquivos: `ReaderChapterHeader.tsx`, `ReaderChapterCards.tsx`, `LeituraBiblicaModule.tsx` — todos abaixo de ~90 KB.

### Toque no versículo abre as propriedades, não o estudo (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (áudio: tocar numa parte limpa do versículo, sem ser numa palavra, estava abrindo direto o Estudo & Exegese; tem que abrir as propriedades do versículo, com a paleta de cores para a pessoa escolher, e o estudo como opção): o painel do versículo (`VerseStudyPanel`) foi reorganizado para **propriedades primeiro** — aba renomeada de "Estudo" para **"Propriedades"**, texto do versículo, **"Destaque · escolha a cor"** com a paleta de cores grandes (tocar na cor ativa ou em "Sem marcação" remove; cor aplicada e salva como já era, em `dalet_reader_highlights_v1`) e ações **Favoritar, Anotar, Copiar e Compartilhar** logo no topo. Abaixo, **"Estudar este versículo"** como opção escolhida pela pessoa: grade de ferramentas (Strong, Hebraico/Grego, Exegese, Ref. cruzadas, Comentários, Mapas, História, Resumo) e cartão "Até onde o texto vai"; só depois o editor de anotação, as ocorrências no original e as referências cruzadas. O rodapé fixo duplicado (paleta/ações/Até onde) foi removido — sem duplicidade. Tocar numa **palavra** continua abrindo a ficha da palavra (original/Strong); tocar na parte limpa, no número ou na área do versículo abre as propriedades; a tela continua abrindo limpa, sem propriedades. A micro-barra do versículo selecionado ganhou o botão **Copiar** (antes só compartilhar) e mantém paleta, favoritar, anotar e "Estudo & Exegese" como opção. Celular: painel de baixo para cima; web: mesmo painel; sem rolagem horizontal; temas Claro/Linho/Escuro/Preto pelos tokens; modo de anotações intacto. Arquivos: `src/dalet/components/VerseStudyPanel.tsx`, `src/dalet/components/reader/ReaderVerseList.tsx`, `ReaderSheets.tsx`, `src/dalet/modules/LeituraBiblicaModule.tsx` — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador nesta rodada.

### Correção: toque no versículo abre só a barrinha horizontal (13 dez 2026, local, aguardando publicação)

Genildo corrigiu a etapa anterior: tocar fora da palavra (parte limpa ou número do versículo) **não** abre aba/cartão subindo de baixo para cima. Abre só a **barrinha horizontal logo abaixo do versículo**, compacta, alinhada à coluna do texto, numa linha só (deslize lateral dentro da barrinha quando não couber; a página segue sem rolagem horizontal), com **cores de destaque, compartilhar, copiar, favoritar, anotar e o ícone de Estudo & Exegese**. Conforme a pessoa toca nessas propriedades, aí sim abrem as páginas correspondentes: o ícone de estudo (e o anotar, focando o editor) abre a **tela de estudo do versículo** — no celular como cartão de baixo para cima, na web como **página inteira** por cima do Leitor (cabeçalho com "Voltar ao Leitor", Esc fecha), nunca cartão subindo na web. Tocar numa **palavra** continua abrindo a ficha da palavra. Desfeito o que a correção anterior criou a mais: o painel "Propriedades" subindo ao tocar no versículo não existe mais nesse toque; a aba voltou a se chamar **"Estudo"** e a tela de estudo não repete paleta/ações rápidas (moram na barrinha) — texto do versículo, ferramentas de estudo, anotar, ocorrências no original e referências cruzadas. Tela abre limpa; seleção de texto (toque longo) não mostra a barrinha; modo de anotações intacto; temas Claro/Linho/Escuro/Preto pelos tokens. Arquivos: `src/dalet/modules/LeituraBiblicaModule.tsx`, `src/dalet/components/reader/ReaderVerseList.tsx`, `ReaderSheets.tsx`, `src/dalet/components/VerseStudyPanel.tsx` — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador nesta rodada — depois de publicar, conferir no celular e no computador: tocar na parte limpa e no número (só a barrinha abaixo do versículo, sem cartão subindo), tocar numa palavra (ficha), escolher cor na barrinha (aplicada/salva), compartilhar/copiar/favoritar, anotar e ícone de estudo abrindo a tela de estudo (cartão no celular, página inteira na web, voltar ao Leitor na mesma posição).
