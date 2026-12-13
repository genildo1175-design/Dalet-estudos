# Fase 7 — IA ligada (preparado em 13 dez 2026, aguardando a chave)

A IA do Dalet roda **na nuvem do provedor** (Gemini, plano gratuito do
Google AI Studio) — nunca no PC nem no celular de Genildo. O app só
manda a pergunta e recebe a resposta. A chave fica **só no servidor**
(Vercel), nunca no app, nunca no chat, nunca em arquivo.

Desenho combinado: a IA só responde o que é perguntado — sem
notificação, sem feed, sem rolagem infinita, sem propaganda. Antes de
responder, o servidor consulta as bases reais do Dalet (texto ARC/CVC,
interlinear, Strong em português, referências cruzadas e comentários
clássicos em domínio público) e a resposta vem fundamentada nelas, com
referências clicáveis abrindo no Leitor e selo honesto:
"Resposta gerada por IA a partir das bases do Dalet · não revisada".
Quando a base não alcança a pergunta, a IA declara isso em vez de
inventar.

## O que já está preparado no código (sem publicar ainda)

- **Vercel Functions** em `api/` para as rotas que já existiam:
  `/api/assistant/investigate`, `/api/exegesis/gemini-assist`,
  `/api/hermeneutics/gemini-assist` (rotas internas; na tela o nome
  visível agora é só **IA**), mais `/api/bible/chapter` e
  `/api/bible/search`. O Express local (`server.ts`) usa o mesmo
  núcleo (`api/_lib/`), então desenvolvimento e nuvem se comportam
  igual. `vercel.json` com `maxDuration` de 60s e rewrite do SPA sem
  engolir `/api/`.
- **Provedor trocável** (`api/_lib/aiProvider.ts`): hoje Gemini via
  SDK oficial; Groq/OpenRouter/Cloudflare depois entram como outro
  provedor, sem mexer nas telas. Modelo padrão **`gemini-2.5-flash`**
  (plano gratuito) — o antigo `gemini-4-hydrogen` era do AI Studio e
  não é modelo público da API. Troca sem código: variável
  `GEMINI_MODEL` no servidor.
- **Fundamentação no servidor** (`api/_lib/grounding.ts`): pela
  referência/pergunta/código Strong, consulta Supabase (chave anon de
  leitura, a mesma do app) — ARC ±2 versículos, CVC do versículo,
  interlinear do versículo, verbetes Strong PT dos códigos do
  versículo/pergunta, referências cruzadas mais votadas e até 3
  comentários clássicos cobrindo o versículo, com crédito. Sem
  referência, concordância real pelos termos da pergunta. Contexto
  com teto de tamanho para proteger o limite gratuito. As fontes
  exibidas na tela são as que o servidor realmente consultou.
- **Parada honesta**: sem chave → 503 com mensagem clara e o resto do
  app normal; limite gratuito do provedor atingido (429) → mensagem
  de limite, sem cobrança automática (sem cartão cadastrado não há
  como cobrar); erro do provedor → 502 limpo, sem vazar detalhe.
- **Trava contra uso abusivo**: por IP, 8 perguntas/minuto e
  80/dia por padrão (variáveis `AI_RATE_LIMIT_PER_MINUTE` /
  `AI_RATE_LIMIT_PER_DAY`), só a origem do próprio app chama a IA,
  corpo limitado a 32 KB, saída limitada. Ressalva honesta: o
  contador é em memória por instância da Function — o teto real é o
  limite do provedor, tratado com a parada honesta acima.
- **Telas**: "Gemini" visível virou só "IA" (menu, Assistente,
  painéis de Exegese/Hermenêutica, erros e exportação); selo honesto
  na resposta do Assistente e nos painéis; referências da resposta
  já abriam no Leitor e continuam abrindo. Nomes internos e rotas
  não mudaram.
- Validado localmente sem chave: `npx tsc --noEmit` 0 erros,
  `npm run build` OK, núcleo testado (503 sem chave, 403 origem
  estranha, 400 validação, 429 após o limite, parser de referência
  com Jó × João). **Sem teste com chave real** — isso só depois que
  Genildo colar a chave e aprovar publicar.

## O passo que depende de Genildo (um de cada vez, sem pressa)

A chave **nunca** passa pelo chat. São dois lugares: gerar no Google
AI Studio e colar na Vercel.

1. Abra **aistudio.google.com** e entre com a sua conta Google.
2. No menu, toque em **Get API key** (ou "Chaves de API").
3. Toque em **Create API key** e escolha criar num projeto novo.
   Não pede cartão: é o plano gratuito.
4. A chave aparece na tela. **Copie** — e não cole em conversa
   nenhuma, nem aqui.
5. Abra a **Vercel**, projeto **dalet-estudos**, em
   **Settings → Environment Variables**.
6. Adicione a variável com nome exato **`GEMINI_API_KEY`**, cole a
   chave no valor, marque **Production** (e Preview, se quiser
   testar antes) e salve.
7. Avise no chat só "chave colada" — sem colar a chave. Aí Muse
   publica o código (com a aprovação de Genildo) e testa a IA no
   link.

Sobre o limite gratuito: é por minuto e por dia, por projeto; os
números exatos aparecem dentro do AI Studio (mudam com o tempo, por
isso não estão escritos aqui). Se acabar no dia, a IA para com
mensagem clara e volta no dia seguinte — o resto do Dalet continua.
Sem cartão cadastrado, não gera cobrança sozinho.

## Conferir depois de publicar

1. Assistente de Investigação: perguntar de Romanos 8:28 e conferir
   resposta com selo, fontes consultadas reais e referência clicável
   abrindo no Leitor.
2. Pergunta sem base (assunto fora das bases): a IA tem que declarar
   o limite, sem inventar versículo nem Strong.
3. Painéis de Exegese e Hermenêutica: título "Assistência de IA",
   selo na resposta.
4. Leitura, Strong, interlinear e comentários continuam iguais
   (a IA é acréscimo, não mexe no resto).
5. Se a chave estiver errada/ausente: mensagem limpa de IA não
   ligada, app normal — nunca tela quebrada.
