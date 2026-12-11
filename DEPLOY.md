# Dalet Estudos — Guia de deploy (link de teste)

Data: 11 dez 2026. Estado: app corrigido e validado localmente (morfologia 004 aplicada no Supabase, interlinear ligado ao banco, Pesquisa Avançada real, Caderno de Estudos com persistência local, `npm install` puro funcionando). **O link de teste ainda NÃO foi publicado** — falta conectar a conta Vercel (ver "O que falta para publicar" no fim).

## 1. Como o app funciona em produção (leia antes de publicar)

O app tem **duas partes** e elas não moram no mesmo lugar por padrão:

| Parte | O que é | Onde roda |
|---|---|---|
| Frontend (React + Vite) | Tudo que o usuário vê: Leitor, Strong, Interlinear, Morfologia, Pesquisa Avançada, Caderno | Qualquer hospedagem estática (Vercel, Netlify etc.) servindo `dist/` |
| Servidor Express (`server.ts`) | Só 2 coisas: o proxy `/api/bible/*` (capítulo e busca) e a IA Gemini (`/api/assistant/investigate`, `/api/exegesis/gemini-assist`, `/api/hermeneutics/gemini-assist`) | Precisa de um host Node (Vercel Functions, Render, Railway, Fly.io, VPS) |

**Ponto importante:** o frontend fala **direto com o Supabase via REST** na maioria dos módulos (leitura, Strong, interlinear, morfologia, concordância, Pesquisa Avançada). O `/api/bible/*` do servidor é só um **fallback**: o Leitor e a busca só o usam quando as variáveis `VITE_*` **não** foram embutidas no build. Ou seja:

- **Deploy só-estático (`dist/`) com `VITE_*` configuradas no build → funciona:** leitura ARC/CVC, Dicionário Strong, interlinear, morfologia, concordância, Pesquisa Avançada. O Caderno de Estudos funciona (localStorage no aparelho).
- **Deploy só-estático sem `VITE_*` no build → leitura quebra** (o app tenta o `/api`, que não existe no estático).
- **Sem o servidor Node → a IA responde 503 gracioso** ("Serviço de assistência Gemini não configurado neste ambiente") e nada quebra. A IA só funciona com o servidor Node + `GEMINI_API_KEY`.

## 2. Variáveis de ambiente

Nunca coloque `service_role`, senha do banco ou chave secreta no frontend, no repositório ou no chat. A chave anon abaixo é pública (só leitura) e já vai no app — é a mesma usada em todas as verificações.

### 2.1 No build (frontend) — obrigatórias para o link de teste

São lidas pelo Vite **na hora do build** e embutidas no JavaScript. Trocar o valor depois exige rebuild + redeploy.

| Variável | Valor | Para quê |
|---|---|---|
| `VITE_SUPABASE_URL` | `https://yfldmwwdhitdqfglkuaq.supabase.co` | Frontend falar direto com o Supabase |
| `VITE_SUPABASE_ANON_KEY` | chave anon pública do projeto (a mesma do `.env.example` do app) | Leitura pública no Supabase |

### 2.2 No runtime (servidor Node) — só se for rodar o `server.ts`

Lidas na hora em que o servidor sobe. Em produção vêm do ambiente do host, nunca de arquivo.

| Variável | Valor | Para quê |
|---|---|---|
| `SUPABASE_URL` | `https://yfldmwwdhitdqfglkuaq.supabase.co` | Proxy `/api/bible/*` |
| `SUPABASE_ANON_KEY` | chave anon pública | Proxy `/api/bible/*` |
| `GEMINI_API_KEY` | (opcional) chave da API Gemini | IA assistente. **Sem ela, a IA responde 503 gracioso** e o resto do app funciona. |
| `PORT` | porta do host (o host define; local: 3000) | Porta do Express |
| `NODE_ENV` | `production` | Serve `dist/` estático + SPA fallback |

### 2.3 Em desenvolvimento local

O `server.ts` agora carrega `.env.local` (prioridade) e depois `.env` — antes só carregava `.env`, e rodar com `.env.local` dava 503 "Credenciais do Supabase não configuradas". Variáveis já presentes no ambiente nunca são sobrescritas. Arquivo inexistente é ignorado.

```bash
# .env.local (nunca commitar — já está no .gitignore: .env*)
SUPABASE_URL=https://yfldmwwdhitdqfglkuaq.supabase.co
SUPABASE_ANON_KEY=<chave anon pública>
VITE_SUPABASE_URL=https://yfldmwwdhitdqfglkuaq.supabase.co
VITE_SUPABASE_ANON_KEY=<chave anon pública>
# GEMINI_API_KEY=<opcional; sem ela a IA responde 503>
```

```bash
npm install        # puro, sem --legacy-peer-deps (corrigido em CORRECAO-NPM-INSTALL.md)
npm run dev        # tsx server.ts — Vite em middleware + /api no mesmo processo
npm run build      # vite build → dist/
npm run lint       # tsc --noEmit
```

Validado em 11 dez 2026: com **só** o `.env.local` presente, `GET /` → 200 e `/api/bible/chapter?bookId=gen&chapter=1&version=ARC` → Gn 1:1 ARC correto; `/api/assistant/investigate` sem `GEMINI_API_KEY` → 503 gracioso.

## 3. Publicar na Vercel (link de teste) — passo a passo

### Opção A — pelo site da Vercel, com o GitHub (recomendado, ~5 minutos)

Pré-requisito: o código precisa estar no GitHub de Genildo (`genildo1175-design/Dalet-estudos`). O pacote pronto está em `~/workspace/dalet-estudos-github-ready.zip` — o envio ao GitHub ainda está pendente, por decisão de Genildo ("Depois a gente vê isso", 10 dez 2026).

1. Subir o código ao GitHub seguindo `~/workspace/dalet-estudos-github-ready/GITHUB-PUSH-GUIDE.md`.
2. Em https://vercel.com/new, importar o repositório `Dalet-estudos`.
3. Framework Preset: **Vite**. Build Command: `npm run build`. Output Directory: `dist`. Install Command: `npm install`.
4. Em **Environment Variables**, antes do primeiro deploy, adicionar:
   - `VITE_SUPABASE_URL` = `https://yfldmwwdhitdqfglkuaq.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = chave anon pública
   - (Opcional, só se for usar o servidor depois: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `GEMINI_API_KEY`.)
5. Deploy. O link sai no formato `https://dalet-estudos.vercel.app` (ou similar).
6. Testar no celular: abrir o link, conferir Gn 1:1 no Leitor, buscar H1254 no Dicionário Strong e abrir o Interlinear em Gn 1:1 (7 tokens).

### Opção B — pelo CLI (quando a Vercel estiver conectada ao Muse)

```bash
cd ~/workspace/dalet-estudos
vercel login            # uma vez, na conta de Genildo
vercel link             # liga a pasta ao projeto na Vercel
vercel env add VITE_SUPABASE_URL production
vercel env add VITE_SUPABASE_ANON_KEY production
vercel --prod           # build + deploy; imprime a URL
```

### O que o link de teste (só-estático) cobre e o que não cobre

| Funciona no link só-estático | Não funciona sem o servidor Node |
|---|---|
| Leitura ARC/CVC, busca no texto | IA Gemini (responde 503 gracioso) |
| Dicionário Strong (14.197 verbetes) | Proxy `/api/bible/*` (não é usado quando `VITE_*` está no build) |
| Interlinear completo (443.061 tokens) | |
| Morfologia (004 aplicada) | |
| Concordância e Pesquisa Avançada | |
| Caderno de Estudos (salvo no aparelho) | Sincronização de notas na nuvem (ainda não existe) |

### Para ter o servidor Node junto (IA + proxy) na Vercel

O `server.ts` é um Express tradicional, não uma função serverless. Para rodar na Vercel ele precisaria ser adaptado (ex.: `api/index.ts` exportando o app Express como função serverless + `vercel.json` com rewrites de `/api/*`). Isso **não** foi feito nesta etapa — o link de teste só-estático já cobre tudo, menos a IA. Se Genildo quiser a IA no link, esse é o próximo trabalho, depois do teste no celular.

## 4. O que falta para publicar (estado em 11 dez 2026)

**Bloqueio:** a conta Vercel **não está conectada** ao Muse neste ambiente. O comando `vercel status` retorna `not_connected` e pede conexão pela tela de consentimento (`https://agent.meta.ai/connectors/connect/vercel`). Sem essa conexão, o CLI não consegue publicar nada — e não há login/senha para usar no lugar.

**Para concluir (Genildo, ~5 minutos):**

1. Conectar a Vercel ao Muse pela tela de consentimento acima, **ou** seguir a Opção A (site da Vercel + GitHub), que não depende do Muse.
2. Se for pela Opção A, primeiro subir o código ao GitHub (guia em `~/workspace/dalet-estudos-github-ready/GITHUB-PUSH-GUIDE.md`).
3. Depois do deploy, me avisar a URL para eu testar ao vivo: página (200), Gn 1:1 e H1254 com dados reais.

## 5. Arquivos alterados nesta etapa

- `server.ts`: carrega `.env.local` antes de `.env` (dotenv, sem sobrescrever o ambiente). Validado: `tsc --noEmit` 0 erros, `vite build` OK (5,88 s), `/api/bible/chapter` com só `.env.local` → Gn 1:1 correto.
- `DEPLOY.md` (este arquivo).
- Nada foi alterado no Supabase, nenhum push/commit no GitHub, nenhuma chave guardada no projeto (o `.env.local` de teste foi apagado após a validação).
