import { EnciclopediaIdiomasSection } from './EnciclopediaIdiomasSection';
import {
  BIBLIOGRAFIA_LATIM,
  EXERCICIOS_LATIM,
  LEITURA_JOAO_1_LATIM,
  SECOES_LATIM,
} from '../data/latimCruz';

/**
 * Enciclopédia de Idiomas — Lote 5: Latim e a inscrição da cruz.
 * Liga para o Dicionário Strong e o interlinear sem duplicar.
 * Pronúncia pela voz italiana do aparelho, aproximação declarada
 * da pronúncia eclesiástica. Nenhuma imagem neste lote.
 */
export function LatimCruzSection({
  onAbrirStrong,
}: {
  onAbrirStrong: () => void;
}) {
  return (
    <EnciclopediaIdiomasSection
      prefixo="lat"
      titulo="Latim e a inscrição da cruz"
      introducao="Esta área é o latim essencial para ler o título da cruz nas três línguas, a Vulgata de Jerônimo e o latim da igreja: alfabeto e pronúncias declaradas, declinações, o verbo esse, sintaxe mínima, leitura guiada de João 1.1 na Vulgata e exercícios. O significado e as ocorrências das palavras gregas por trás do latim ficam no"
      secoes={SECOES_LATIM}
      leituraTitulo="Leitura guiada: João 1.1 na Vulgata"
      leituraChamada="Palavra por palavra, com análise e o número Strong da palavra grega correspondente, para conferir no Dicionário Strong — sem duplicar o verbete aqui. Para o grego de João 1.1 palavra por palavra, abra a Bíblia Interlinear no Centro de Estudos; para o capítulo inteiro, abra João 1 no Leitor. A pronúncia usa a voz italiana do aparelho, aproximação declarada da eclesiástica."
      leitura={LEITURA_JOAO_1_LATIM}
      exercicios={EXERCICIOS_LATIM}
      bibliografia={BIBLIOGRAFIA_LATIM}
      idiomaVoz="it-IT"
      langTexto="la"
      onAbrirStrong={onAbrirStrong}
    />
  );
}
