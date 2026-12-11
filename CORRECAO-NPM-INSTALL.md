# Correção do `npm install` — Dalet Estudos (11 dez 2026)

## Problema

`npm install` puro quebrava com `ERESOLVE`: o vite instalado (8.4.2) exige
esbuild `^0.27.0 || ^0.28.0` como peer dependency, mas o projeto fixava
esbuild `^0.25.0` em `devDependencies`. Só instalava com
`--legacy-peer-deps`. (TESTE-APP.md, teste 1.)

## Mudança (correção mínima — 1 linha)

`package.json`, `devDependencies`:

```diff
-    "esbuild": "^0.25.0",
+    "esbuild": "^0.28.0",
```

- Escolhido `^0.28.0` (a faixa mais recente aceita pelo vite 8.4.2), sem
  downgrade do vite e sem tocar em nenhuma outra dependência, script ou
  código.
- `package-lock.json` foi regenerado do zero (o anterior tinha sido gerado
  com `--legacy-peer-deps` e travava esbuild 0.25.x). `bun.lock` não foi
  alterado.

## Validação do zero

```text
rm -rf node_modules package-lock.json
npm install            # PURO, sem --legacy-peer-deps e sem --force
```

- Saída: `added 187 packages in 22s`, exit 0, **sem ERESOLVE**.
  (Apenas 1 aviso `deprecated node-domexception@1.0.0`, irrelevante.)
- Versões resolvidas: **vite 8.4.2**, **esbuild 0.28.2** — dentro da faixa
  `^0.27.0 || ^0.28.0` exigida pelo vite.
- `npx tsc --noEmit`: **0 erros** (exit 0).
- `npm run build` (`vite build`): **OK, ✓ built in 5.47s** (exit 0).

## Ressalvas

- Nenhuma: o install limpo, o `tsc` e o build passaram na primeira tentativa
  após o bump. Nenhum revert necessário.
- `node_modules/` e `dist/` continuam fora do versionamento, como antes.
- Não foi feito push/commit no GitHub. Nada foi alterado no Supabase, no
  interlinear, na Pesquisa Avançada, no Caderno ou na IA.
