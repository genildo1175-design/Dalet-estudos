/**
 * Adaptador de painel: DALET | NOMES existente (21 dez 2026),
 * o mesmo módulo da revista em História → Nomes bíblicos, sem
 * cópia nem base duplicada. Versículo tocado vai ao Leitor
 * principal e Strong/Povos/Atlas abrem pelos destinos do painel
 * (tradução em `panelTipos.ts`).
 *
 * Ligação com o módulo de Bíblia (21 dez 2026): o painel
 * acompanha a leitura — recebe o capítulo do contexto do painel
 * (livro, capítulo, versículo em foco e tradução) e a faixa de
 * nomes daquele capítulo aparece no topo, mudando com o
 * contexto; tocar no versículo de um nome leva o Leitor
 * principal até ele, sem sair do ambiente.
 */
import DicionarioNomesModule from '../../modules/DicionarioNomesModule';
import {
  panelContextBook,
  panelModuleProps,
  type PanelToolProps,
} from './panelTipos';
import { abrirPorId } from '../../core/destinos';

export default function NomesPanel(props: PanelToolProps) {
  const livro = panelContextBook(props.context);
  const nomeId = props.seed?.nomeId;
  return (
    <DicionarioNomesModule
      {...panelModuleProps(props, 'dicionario-nomes', {
        initialDestino: nomeId ? abrirPorId('nome', nomeId) : null,
        destinoRequestNonce: props.seed?.nonce ?? props.context.revision,
      })}
      palavraClicada={props.seed?.nomeId ? undefined : props.context.word}
      palavraClicadaRevisao={props.context.revision}
      capituloAtual={{
        bookId: livro.id,
        bookName: livro.name,
        chapter: props.context.chapter,
        verse: props.context.verse,
        translationId: props.context.translationId,
        onIrVersiculo: (verse) =>
          props.onJumpToReference(livro.id, props.context.chapter, verse),
      }}
    />
  );
}
