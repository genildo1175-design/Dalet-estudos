# Dalet Estudos — Análise de lacunas e roteiro para ficar tão completo quanto o Strong

**Data:** 11 dez 2026
**Referência:** prints do aplicativo Strong enviados por Genildo (tela do texto bíblico, área de pesquisa com abas "Para você / Esboços / Original / Estudos", cartões de ESTUDO, ORIGINAL, AULA, PERGUNTA e RAIO-X, navegação inferior Início / Bíblia / Curso / Esboços / Estudos / Ouvir)
**Código auditado:** `~/workspace/dalet-estudos/` (React 19 + Vite + TS + Express + Supabase), link https://dalet-estudos.vercel.app/

> Regra deste documento: nada aqui inventa conteúdo. Onde o Dalet ainda não tem base real, está escrito "falta" ou "demo/stub". Conteúdo editorial (estudos, aulas, esboços, comentários de autores vivos) não existe em fonte aberta pronta — a produção dele é trabalho editorial, não importação.

---

## 1. O que o Dalet JÁ TEM com dados reais

| Recurso | Estado | Base |
|---|---|---|
| Leitura bíblica ARC e CVC | ✅ Real | `verses` (31.107) e `verses_cvc` (32.661) no Supabase |
| Dicionário Strong | ✅ Real | `strong_entries` = 14.197 verbetes (H 8.674 + G 5.523) |
| Interlinear completo | ✅ Real | `interlinear_words` = 443.061 tokens, 31.069 versículos |
| Léxicos hebraico e grego | ✅ Real | RPCs `dalet_hebrew_lexicon_search` / `dalet_greek_lexicon_search` |
| Morfologia | ✅ Real | RPC `dalet_morphology_search` (migração 004, índices trigram) |
| Concordância | ✅ Real | RPC `dalet_concordance_search` (ex.: "Deus" = 3.880) |
| Pesquisa Avançada | ✅ Real | Mesma RPC + morfologia; tema e ref. cruzadas sem base (honesto) |
| Caderno de Estudos | ✅ Real (local) | `localStorage` — criar/editar/buscar/excluir; sem sync na nuvem |
| Painel da palavra clicada | ✅ Real | Ficha Strong gigante, significados, ocorrências, referências (modelo Strong) |
| Destaque por cor, favoritar, anotar, compartilhar versículo | ✅ Real (local) | `localStorage`; compartilhar com `navigator.share` |
| Seletor de livros (66) | ✅ Real | Fluxo livro → capítulo → versículo, por cima de tudo |
| Áudio de UMA palavra | ✅ Real | Síntese de voz do aparelho (TTS) no painel da palavra |

## 2. O que FALTA ou é só demo/stub — item por item, contra as telas do Strong

### 2.1 Tela do texto bíblico
| O que o Strong tem | No Dalet | Falta |
|---|---|---|
| Áudio da Bíblia (ouvir o capítulo inteiro, com narração) | ❌ Não existe | Áudio capítulo a capítulo. O único áudio hoje é TTS de uma palavra isolada no painel da palavra. |
| Botão "Ouvir" na navegação inferior | ❌ Não existe | A navegação inferior do Dalet (Início / Bíblia / Curso / Esboços / Estudos / Eu) não tem "Ouvir". |
| Pesquisa que abre área de busca completa | ⚠️ Parcial | Existe Pesquisa Avançada (módulo próprio, real), mas não há a "área de busca" do Strong: tela com abas e cartões de conteúdo misturado (estudos, palavras, aulas, perguntas). |

### 2.2 Área de busca / Descobrir (abas "Para você / Esboços / Original / Estudos")
| Cartão do Strong | No Dalet | Falta |
|---|---|---|
| ESTUDO — "Tomé", "Filipe", "Por que Deus permite o sofrimento?", "Do Éden à Nova Jerusalém", "A Arca e o Ararate" | ❌ Só casca | O Dalet tem uma seção "Descobrir" na tela inicial com cartões estáticos que levam a módulos, e módulos de Biblioteca/Estudos — mas **não existe nenhum estudo pronto com conteúdo real**. Os módulos de conteúdo (Exegese, Hermenêutica, Laboratórios) são telas demonstrativas (`StudyModuleDemoShell`) ou caem para dados embutidos. Estudos prontos são conteúdo editorial a produzir (ver §3.4). |
| ORIGINAL — palavra hebraica/grega grande + transliteração + tradução em PT (עָכַר 'âkar "perturbar", גַּן gan "jardim", נָחָשׁ nâchâsh "serpente", καταβολή katabolḗ "fundação", ἀγαπητός agapētós "amado", πρόθεσις G4286 "propósito") | ⚠️ Bloqueado pela tradução | O Dalet TEM a palavra original, a transliteração e o Strong — mas a **tradução em português da palavra está ausente**: `definition_pt` é NULL nos 14.197 verbetes e `portuguese_text` é NULL nos 443.061 tokens. Sem isso, o cartão "Palavra do original" não pode mostrar "perturbar", "jardim", "serpente" em PT. **Pré-requisito: Fase 2b + tradução dos verbetes (Fase 1 do roteiro).** |
| AULA — "Hebraico: Elohim", "Hebraico: Ruach", "Hebraico: Certamente morrerás", "Grego: Poder não é dinamite (Rm 1:16)" | ❌ Não existe | Não há curso de hebraico/grego com aulas. Os módulos "Hebraico Bíblico" e "Grego Bíblico" existem como estrutura, mas sem conteúdo de aula real. Aulas são conteúdo editorial a produzir (texto; vídeo aumenta muito o custo). |
| PERGUNTA — "Qual a idade da Terra?", "Onde ficam os dinossauros?" | ❌ Não existe | Não há base de perguntas e respostas. É conteúdo editorial a produzir (cada pergunta precisa de resposta revisada, com referências). |
| RAIO-X — "Raio-X de 1 Coríntios 15:3-4" | ❌ Não existe | Não há "raio-X" de passagem (resumo estruturado: contexto, estrutura, pontos-chave). É conteúdo editorial a produzir, com um formato fixo reutilizável. |
| Esboços (aba "Esboços") | ❌ Não existe | Não há base de esboços de sermão/estudo. Conteúdo editorial a produzir. |
| "Para você" (recomendação personalizada) | ❌ Não existe | Requer histórico de leitura/estudo do usuário + regra de recomendação. O Dalet já guarda histórico e favoritos localmente — a base para recomendar existe, o motor não. |

### 2.3 Comentários bíblicos
| O que o Strong tem | No Dalet | Falta |
|---|---|---|
| Comentário por versículo/passagem | ❌ Sem base real | O módulo existe (`BibliotecaComentariosModule` + `commentaryProvider`), mas a RPC `dalet_commentary_library_search` **não existe** no Supabase e o acervo é declarado no próprio código como "demonstrativo contendo exclusivamente sínteses em Domínio Público". Ou seja: interface pronta, conteúdo zero. Ver §3.4 para as fontes de domínio público que podem ser importadas e o que precisa de licença. |

### 2.4 Referências cruzadas, Atlas, Arqueologia, Personagens, Cronologia, Calendário, Genealogias, Tabernáculo, Simbolismo, Sintaxe, Comparação de traduções
| Recurso | No Dalet | Falta |
|---|---|---|
| Referências cruzadas | ❌ Sem base | RPC `dalet_cross_references_search` não existe; tabela `cross_references` existe com 0 linhas. O painel da palavra mostra as passagens do próprio Strong como paliativo honesto. |
| Atlas bíblico / mapas | ❌ Sem base | RPC `dalet_atlas_slice` não existe. Não há coordenadas de lugares nem mapas. |
| Arqueologia, Personagens, Calendário, Cronologia, Civilizações, Genealogias, Tabernáculo, Simbolismo | ❌ Sem base | RPCs não existem; módulos caem para dados demonstrativos embutidos (ex.: `characterData.ts` com descrições fixas). |
| Sintaxe | ❌ Sem base | RPC `dalet_syntax_analyze` não foi criada de propósito: sintaxe exige treebank, que MorphHB/MorphGNT não trazem. |
| Comparação de traduções | ⚠️ Parcial | Só ARC e CVC têm texto completo. A tabela `verses` também traz NVI no mesmo versículo (não usada pelo app), mas outras traduções (ARA, ACF, NTLH etc.) não estão no banco — e cada tradução tem licença própria. |

### 2.5 Tradução para o português (o gargalo de tudo)
| Item | Estado |
|---|---|
| Definição PT dos 14.197 verbetes Strong (`definition_pt`) | ❌ NULL em todos. Definições hoje só em inglês. |
| Tradução PT por palavra no interlinear (`portuguese_text`, `portuguese_order`) | ❌ NULL em todos os 443.061 tokens. Sem ela, não há alinhamento exato palavra PT → Strong nem "Ordem em português" no interlinear. |
| Busca por significado em português | ❌ Retorna 0 enquanto `definition_pt` for NULL. |
| Classe gramatical dos verbetes | ❌ "Não classificado" — não foi importada da fonte. |

### 2.6 Áudio
| Item | Estado |
|---|---|
| Áudio da Bíblia (capítulo narrado) | ❌ Não existe. |
| TTS de palavra isolada | ✅ Existe (painel da palavra). |
| TTS do capítulo inteiro | ❌ Não existe, mas é tecnicamente trivial a partir do TTS do aparelho (ver Fase 3). |

### 2.7 Offline
| Item | Estado |
|---|---|
| Service worker / manifest / PWA | ❌ Não existe (`package.json` e `vite.config` não têm PWA). |
| Banco local no app | ❌ Não existe. Tudo vem do Supabase via rede; favoritos/notas só em `localStorage`. |
| Download das bases para uso offline | ❌ Não existe. Volumes: Strong ~14 mil verbetes (pequeno); interlinear 443 mil tokens (~160 MB em SQL, menos em SQLite compactado); Bíblia ARC+CVC ~63 mil versículos (pequeno). |
| Sincronização (notas/favoritos na nuvem) | ❌ Não existe. Hoje o app não tem login. |

### 2.8 Mobile / Play Store
| Item | Estado |
|---|---|
| App nativo / empacotado | ❌ Não existe. Hoje é só site (Vercel). |
| Conta de desenvolvedor Google Play | ❌ Não confirmada — Genildo precisa criar (US$ 25, pagamento único). |
| Ícone, telas, política de privacidade, classificação etária | ❌ Não existem. |

### 2.9 IA dentro do app
| Item | Estado |
|---|---|
| Assistente de IA | ⚠️ Só servidor. Rotas `/api/*` no `server.ts` (Gemini), mas o deploy na Vercel é só-estático — a IA fica desligada (503 gracioso). Sem chave configurada e sem provedor gratuito escolhido. |

---

## 3. Para cada falta: o que construir, de onde vêm os dados, dependências

### 3.1 Tradução PT dos verbetes Strong e por palavra (Fase 2b)
- **O que construir:** tradução revisada dos 14.197 verbetes + tradução/alinhamento PT palavra por palavra nos 443.061 tokens.
- **De onde vêm os dados:** **não existe fonte aberta pronta em português.** As opções honestas são: (a) tradução automática (ex.: API de tradução) como rascunho + revisão humana por amostragem — rápido e barato, mas com risco de erro teológico e precisa de aviso de "tradução automática não revisada"; (b) tradução humana contratada/revisada — cara e lenta, mas é o padrão de qualidade do Strong; (c) aproveitar léxicos de domínio público em português, se existirem com licença compatível — até hoje não foi encontrada fonte aberta confiável com os 14.197 verbetes em PT.
- **Dependência:** é pré-requisito dos cartões "Palavra do original", da busca por significado em PT, do alinhamento exato palavra → Strong e da "Ordem em português" no interlinear. Sem ela, o Dalet compete em inglês por dentro.

### 3.2 Tela de busca / Descobrir com abas e cartões
- **O que construir:** tela de busca com abas (Para você / Esboços / Original / Estudos) e cartões, reaproveitando o que já é real: cartões ORIGINAL a partir de `strong_entries` (palavra + transliteração + tradução PT, depois da Fase 1); cartões de ESTUDO/AULA/PERGUNTA/RAIO-X só entram quando houver conteúdo editorial (abaixo); "Para você" a partir do histórico local.
- **De onde vêm os dados:** ORIGINAL = base própria (real). Todo o resto = conteúdo editorial.
- **Dependência:** tradução PT (Fase 1) para os cartões ORIGINAL; conteúdo editorial (Fase 4) para os demais cartões. A tela pode ser lançada só com ORIGINAL + busca real, sem inventar estudos.

### 3.3 Áudio da Bíblia
- **Opção A — TTS do aparelho (grátis, imediata):** usar a síntese de voz do celular para ler o capítulo. Custo zero, sem licença, funciona offline (depende da voz instalada no aparelho). Qualidade: voz robótica, sem entonação de narração. Já existe o padrão no código (painel da palavra). Esforço: pequeno — player com play/pause, velocidade e destaque do versículo lido.
- **Opção B — Áudio gravado por voz humana (qualidade Strong):** precisa de gravação profissional da Bíblia inteira em PT (ARC ou outra tradução). Não existe gravação aberta gratuita da ARC completa para redistribuir. Fontes possíveis: licenciar áudio de terceiros (ex.: Faith Comes By Hearing / YouVersion — licenças pagas ou com termos restritivos, precisam de negociação) ou gravar (estúdio + narradores — custo alto, meses de trabalho). Arquivos de áudio da Bíblia inteira pesam gigabytes — o download offline teria que ser por livro/capítulo, sob demanda.
- **Dependência:** nenhuma para a Opção A; licença + hospedagem de arquivos para a Opção B.

### 3.4 Comentários bíblicos, estudos, aulas, esboços, perguntas e raio-X
- **O que é dado aberto (domínio público, pode importar):**
  - **Matthew Henry — Comentário Bíblico Completo** (falecido em 1714, domínio público). Existe em inglês; há traduções em português circulando, mas é preciso verificar a licença da tradução específica antes de usar — a obra original é livre, a tradução pode não ser.
  - **Comentário de John Gill, Adam Clarke, Albert Barnes** — domínio público em inglês, mesmo cuidado com traduções.
  - **Strong 1890/1894** (já usado), **BDB / Thayer / Abbott-Smith** (léxicos, domínio público) — enriquecem o léxico, não são comentários por versículo.
  - **Bíblia de Estudo de Genebra / notas de rodapé antigas** — verificar licença caso a caso.
- **O que NÃO é dado aberto e precisa de licença ou produção própria:** comentários modernos (ex.: Comentário Bíblico Beacon, Wiersbe, MacArthur, Hernandes Dias Lopes), estudos prontos, cursos de hebraico/grego, esboços de sermão, respostas de perguntas teológicas e "raio-X" de passagens. Nada disso existe em fonte aberta pronta. As vias são: (a) licenciar de editoras/autores; (b) produzir conteúdo próprio (Genildo + colaboradores/teólogos), com revisão; (c) começar com o que é domínio público (Matthew Henry) e crescer o acervo próprio aos poucos.
- **O que construir:** tabela `commentaries` (obra, autor, licença, texto por referência) + RPC de busca + importar Matthew Henry (em PT, se a tradução permitir, ou em inglês com aviso). Depois, um formato editorial fixo para ESTUDO / AULA / PERGUNTA / RAIO-X / ESBOÇO, com autor, revisão e referências — e um fluxo para Genildo cadastrar conteúdo sem programar (planilha → SQL, mesmo padrão das importações).
- **Dependência:** decisão de Genildo sobre qual comentário importar primeiro e quem escreve/revisa o conteúdo próprio.

### 3.5 Offline completo
- **O que construir:** (a) banco local no app (SQLite via `capacitor-community/sqlite` ou `sql.js`/`wa-sqlite` no PWA) com as bases: Bíblia ARC/CVC, Strong (14.197), interlinear (443.061 tokens — a maior base, exige download sob demanda ou em partes); (b) empacotamento das bases em arquivos para download (por testamento ou por livro); (c) service worker + manifest para o modo web offline; (d) lógica "online primeiro, offline como fallback" — hoje o app só funciona com rede.
- **De onde vêm os dados:** das próprias bases do Supabase (já existem — é exportar e compactar, não criar nada novo).
- **Dependência:** empacotamento mobile (Fase 6) — o SQLite local pleno só faz sentido dentro do app instalado; na web, o limite de armazenamento do navegador complica o interlinear completo. Decisão: offline total no app instalado; na web, offline parcial (Bíblia + Strong, sem interlinear completo, ou com download sob demanda).

### 3.6 Empacotamento mobile e Play Store
- **O que construir:** empacotar o app web com **Capacitor** (recomendado: o código já é Vite/React, o Capacitor embrulha o site num app Android com acesso a SQLite, arquivos e TTS nativo) — alternativa: TWA (Trusted Web Activity, só abre o site, sem banco local pleno). Telas de ícone/splash, `AndroidManifest`, permissões, política de privacidade, classificação etária (questionário do Google), conta de desenvolvedor (US$ 25 únicos), build assinado (AAB), listagem na loja (descrição, capturas, categoria).
- **De onde vêm os dados:** nada de dados — é engenharia + burocracia da loja.
- **Dependência:** offline (Fase 5) deve andar junto — não vale publicar na Play Store um app que só funciona com internet se a promessa é "todo offline". E a IA do servidor precisa de decisão (fica fora do app offline ou vira função online opcional).

---

## 4. Roteiro em fases (ordem de dependência)

### Fase 1 — Português completo (pré-requisito de quase tudo)
**Entrega:** `definition_pt` preenchida nos 14.197 verbetes + `portuguese_text`/`portuguese_order` nos 443.061 tokens (Fase 2b), com marcação de revisado vs. automático.
**Passos:** (1) escolher o método (tradução automática como rascunho + revisão humana por amostragem, ou tradução humana); (2) gerar os lotes SQL no mesmo padrão das Fases 1 e 2 (arquivos divididos, verificação por contagem); (3) Genildo roda no SQL Editor; (4) ligar busca por significado em PT, cartões ORIGINAL, alinhamento exato palavra → Strong e "Ordem em português".
**Decisão de Genildo:** método de tradução e quem revisa; aceitar ou não o selo "tradução automática não revisada" nos verbetes.

### Fase 2 — Tela de busca / Descobrir (o que o Strong mostra nos prints)
**Entrega:** área de busca com abas Para você / Esboços / Original / Estudos e cartões — começando com o que é real (ORIGINAL com tradução PT + busca real + histórico) e com estados honestos ("ainda não há estudos cadastrados") onde não houver conteúdo.
**Passos:** (1) tela de busca com abas; (2) cartões ORIGINAL a partir de `strong_entries`; (3) "Para você" a partir de histórico/favoritos locais; (4) abas de Esboços/Estudos ligadas à base editorial quando ela existir (Fase 4).
**Decisão de Genildo:** nenhuma de conteúdo — só aprovar o desenho da tela.
**Dependência:** Fase 1 (tradução PT) para os cartões ORIGINAL mostrarem o português.

### Fase 3 — Áudio da Bíblia
**Entrega (3A, rápida):** player TTS do capítulo — ouvir ARC/CVC com play/pause, velocidade e versículo destacado; funciona offline.
**Entrega (3B, longa):** áudio gravado por voz humana, por livro, com download sob demanda.
**Decisão de Genildo:** começar com TTS grátis agora e buscar licença/gravação depois, ou investir direto em áudio gravado. Para 3B: qual tradução narrar e qual fonte/licença.

### Fase 4 — Conteúdo editorial: comentários, estudos, aulas, esboços, perguntas, raio-X
**Entrega:** (4A) comentários de domínio público importados (Matthew Henry primeiro, com licença da tradução verificada) + RPC de busca por referência; (4B) formato editorial fixo + primeiros conteúdos próprios (ex.: 10 estudos, 5 aulas de hebraico, 10 perguntas, 5 raio-X) com autor e revisão; (4C) fluxo para Genildo cadastrar conteúdo (planilha → SQL).
**Passos:** importar comentário → criar tabelas/RPCs → publicar primeiros conteúdos → abrir a aba Estudos/Esboços na tela de busca com conteúdo real.
**Decisão de Genildo:** qual comentário importar primeiro; quem escreve e quem revisa o conteúdo próprio; ritmo de produção (quantos estudos/aulas por mês). **Esta é a fase mais longa e a que mais depende de pessoas, não de código.**

### Fase 5 — Offline completo
**Entrega:** app com banco local (SQLite): Bíblia + Strong + interlinear baixáveis por livro/testamento, notas/favoritos/destaques sincronizáveis quando houver login; modo web com service worker (offline parcial).
**Passos:** (1) exportar bases do Supabase em arquivos compactados; (2) SQLite no app + download por partes com progresso; (3) consultas locais com os mesmos providers (trocar a fonte, não a tela); (4) sincronização de notas/favoritos (precisa de login — decidir provedor: Supabase Auth).
**Decisão de Genildo:** login por e-mail/senha ou social; offline total no app instalado vs. parcial na web.
**Dependência:** Fases 1 e 4 (o que vai offline é o que já existe traduzido e com conteúdo).

### Fase 6 — Play Store (e App Store, se quiser)
**Entrega:** app Android empacotado (Capacitor), publicado na Play Store, com ícone, listagem, política de privacidade e classificação etária.
**Passos:** (1) criar conta de desenvolvedor Google Play (US$ 25); (2) Capacitor + build assinado (AAB); (3) testes em aparelhos reais; (4) listagem + publicação; (5) atualizações pelo mesmo fluxo GitHub → build → loja.
**Decisão de Genildo:** criar a conta de desenvolvedor; nome/descrição do app na loja; publicar só Android ou também iOS (iOS exige Mac/conta Apple US$ 99/ano e mais trabalho — sugerido: Android primeiro).
**Dependência:** Fase 5 (offline) para o app valer a pena instalado; Fases 1–4 para o conteúdo estar competitivo.

### Fase 7 (depois) — IA e bases restantes
**Entrega:** IA ligada (projeto do servidor Express adaptado para produção ou função serverless, com provedor gratuito escolhido e chave só no servidor); bases de referências cruzadas, atlas/mapas, arqueologia, personagens, cronologia e comparação de traduções — cada uma com sua fonte e importação, na mesma disciplina das Fases 1 e 2.
**Decisão de Genildo:** provedor gratuito de IA; quais bases priorizar.

---

## 5. Resumo do caminho crítico

```
Fase 1 (PT) ──> Fase 2 (Busca/Descobrir) ──> Fase 4 (Conteúdo editorial)
     │                 │                            │
     └────> Fase 3A (TTS grátis)                   v
     └────> Fase 5 (Offline) ──> Fase 6 (Play Store)
Fase 3B (áudio gravado) e Fase 7 (IA + bases restantes) em paralelo, sem bloquear a loja.
```

**O que já está pronto para competir hoje:** leitura, Strong, interlinear, morfologia, concordância, pesquisa, painel da palavra e caderno — o núcleo de exegese do Dalet já é real e completo em dados. **O que falta para parecer o Strong dos prints:** português nas definições e por palavra (Fase 1), a tela de busca com cartões (Fase 2), áudio (Fase 3) e, acima de tudo, conteúdo editorial — estudos, aulas, comentários e perguntas (Fase 4) — que é trabalho de pessoas, não de importação. Offline e Play Store (Fases 5–6) fecham a promessa de "todo offline no celular".

## 6. Decisões que cabem a Genildo (em ordem)

1. **Tradução PT:** automática como rascunho + revisão, ou humana? Aceita o selo "não revisada"?
2. **Áudio:** TTS grátis agora, ou buscar áudio gravado licenciado?
3. **Comentários:** importar Matthew Henry (domínio público) primeiro? Quem escreve/revisa o conteúdo próprio?
4. **Conteúdo editorial:** quantos estudos/aulas/esboços por mês, e quem produz?
5. **Login:** e-mail/senha ou social, para sincronizar notas e favoritos?
6. **Play Store:** criar a conta de desenvolvedor (US$ 25) e publicar só Android primeiro?
