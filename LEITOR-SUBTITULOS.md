# Subtítulos de seção no Leitor

**Pedido (Genildo, 12 dez 2026):** o texto bíblico não tinha subtítulos — ex.: o primeiro de Gênesis, "A criação dos céus e da terra e de tudo o que neles há" — e como colocar os subtítulos dos 66 livros.

## Fonte e licença

**Almeida Revista e Corrigida de 1911** (Depósito das Escrituras Sagradas, Lisboa; primeira edição 1900, reimpressão de 1911), na transcrição do **Project Gutenberg, eBook #62383**. O texto de 1911 está em **domínio público** e já traz os títulos de seção em português para os 66 livros — exatamente o modelo que Genildo citou ("A creação do ceu e da terra e de tudo o que n'elles se contém").

- A ortografia foi atualizada para a atual e os nomes bíblicos, para a forma usual (ex.: "A creação do ceu…" → "A criação do céu e da terra e de tudo o que neles se contém"; David → Davi; Jacob → Jacó). O conteúdo dos títulos é o da edição de 1911.
- **Nenhum subtítulo de tradução protegida (SBB, CPAD etc.) foi copiado ou consultado** — mesma regra do restante do projeto.
- Alternativa considerada e descartada: traduzir as perícopes da Berean Standard Bible (domínio público/CC0, 3.016 seções). Seria mais granular, mas exigiria traduzir 3 mil títulos do inglês; a Almeida 1911 já é português, é a tradição que o leitor brasileiro reconhece e resolve sem selo de tradução por IA.

## Cobertura

**1.921 subtítulos nos 66 livros**, cada um antes do versículo onde a seção começa:

| Livro | Subtítulos | Livro | Subtítulos |
|---|---:|---|---:|
| Gênesis | 104 | Isaías | 58 |
| Êxodo | 103 | Jeremias | 53 |
| Levítico | 55 | Lamentações | 5 |
| Números | 65 | Ezequiel | 57 |
| Deuteronômio | 67 | Daniel | 12 |
| Josué | 41 | Oseias | 9 |
| Juízes | 42 | Joel | 4 |
| Rute | 7 | Amós | 7 |
| 1 Samuel | 65 | Obadias | 1 |
| 2 Samuel | 38 | Jonas | 4 |
| 1 Reis | 52 | Miqueias | 5 |
| 2 Reis | 58 | Naum | 3 |
| 1 Crônicas | 36 | Habacuque | 3 |
| 2 Crônicas | 63 | Sofonias | 3 |
| Esdras | 12 | Ageu | 4 |
| Neemias | 17 | Zacarias | 17 |
| Ester | 14 | Malaquias | 4 |
| Jó | 39 | Mateus | 98 |
| Salmos | 149 | Marcos | 71 |
| Provérbios | 15 | Lucas | 121 |
| Eclesiastes | 15 | João | 43 |
| Cantares | 4 | Atos | 44 |
| Romanos | 31 | 1 Tessalonicenses | 7 |
| 1 Coríntios | 26 | 2 Tessalonicenses | 4 |
| 2 Coríntios | 17 | 1 Timóteo | 11 |
| Gálatas | 8 | 2 Timóteo | 6 |
| Efésios | 11 | Tito | 5 |
| Filipenses | 7 | Filemom | 3 |
| Colossenses | 8 | Hebreus | 12 |
| Tiago | 11 | 1 Pedro | 9 |
| 2 Pedro | 3 | 1 João | 10 |
| 2 João | 2 | 3 João | 2 |
| Judas | 3 | Apocalipse | 38 |

Salmos tem 149 (um por salmo, exceto o Salmo 137, que na edição de 1911 não traz título de seção).

Amostras conferidas:

- **Gn 1:1** — "A criação do céu e da terra e de tudo o que neles se contém"; **Gn 1:24** — "A criação dos seres viventes".
- **Sl 23:1** — "A felicidade de termos o Senhor como nosso pastor".
- **Jo 1:1** — "O Verbo se fez carne"; Jo 1:15 — "O testemunho de João Batista"; Jo 1:35 — "Os primeiros apóstolos de Jesus".
- **Rm 8:1** — "A nova vida debaixo da graça, segundo o espírito de santidade e adoção"; Rm 8:18 — "As primícias do Espírito: esperança, intercessão, eleição"; Rm 8:31 — "Cântico de vitória: Deus é por nós".

## Onde ficam os dados

**Arquivo no app, um JSON por livro** (`src/dalet/data/sectionHeadings/<livro>.json`, 66 arquivos, 368 KB no total), carregado sob demanda por livro via import dinâmico (`src/dalet/services/sectionHeadingsService.ts`) — o Vite gera um chunk por livro e só o livro aberto é baixado. Não foi para o Supabase porque: são dados estáticos e versionáveis junto com o código, não precisam de consulta, e assim funcionam offline e sem exigir que Genildo rode SQL. Gerador em `supabase/section-headings/generate_section_headings.py` (extrai do HTML do Gutenberg #62383 e moderniza a ortografia).

## Como ficou no Leitor

- Subtítulo em fonte serifada semibold, um ponto menor que o texto (acompanha o Aa, mínimo 15px), cor de destaque (verde-oliva no claro, dourado no escuro), alinhado com o texto dos versículos, com respiro acima.
- Vale para ARC e CVC (os subtítulos são da edição de 1911, não da tradução exibida — o rodapé do capítulo diz isso: "Subtítulos de seção: Almeida 1911 (domínio público), com a ortografia atualizada. Não fazem parte do texto bíblico.").
- Não interfere em palavra clicável, número do versículo, painel do versículo, áudio versículo a versículo (o subtítulo não é narrado), modo de anotações, seletor de livros nem fonte 18/Aa. Sem rolagem horizontal.

## Validação

- Extração conferida: 1.921 títulos mapeados para livro/capítulo/versículo, 66 livros, nenhum duplicado na mesma referência.
- `npx tsc --noEmit` 0 erros; `npm run build` OK (chunks por livro gerados).
- Sem navegador local nesta rodada: conferir no celular após publicar (Gn 1, Sl 23, Jo 1, Rm 8).

## O que Genildo precisa aprovar/rodar

Só aprovar a publicação. Nada para rodar no Supabase.
