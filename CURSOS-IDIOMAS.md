# Cursos interativos de hebraico e grego

Publicado em 30 dez 2026, com autorização de Genildo para ir até o final.

- 48 aulas de hebraico e 48 de grego, do básico ao nível professor,
  em Modo Estudo → Laboratório de Idiomas → Cursos Interativos.
- Cada aula: 9 telas de apresentação (abertura, dois conceitos,
  exemplos tocáveis, leitura bíblica, Momento Conversação com diálogo
  Professor/Aluno, sua vez de responder, exercício e revisão),
  áudio de ensino pela voz do aparelho e progresso neste aparelho.
- Dados preguiçosos em `public/dados/cursos/` (4 arquivos, ~372 KB);
  só carregam ao abrir o idioma. Estilo lousa descartado por Genildo;
  vale a apresentação.
- Prova: `scripts/check-cursos-idiomas.ts`, 13 verificações verdes;
  `tsc --noEmit` limpo. Não testado nos aparelhos dele; áudio depende
  da voz em hebraico/grego instalada no aparelho.
